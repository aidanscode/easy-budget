import { exports } from "cloudflare:workers";
import { runDurableObjectAlarm, runInDurableObject } from "cloudflare:test";
import { expect, it } from "vite-plus/test";
import type { Budget } from "../src/shared/budget.ts";
import { SEED_CATEGORIES, SEED_INCOME } from "../src/server/storage/seed.ts";

const DEMO_URL = "https://example.com/api/demo";
const MINUTE_MS = 60 * 1000;

async function createDemo(currentCookie = "") {
	const response = await postDemo(JSON.stringify({ today: "2026-12-25" }), currentCookie);
	const setCookie = response.headers.get("Set-Cookie") ?? "";
	return {
		status: response.status,
		setCookie,
		cookie: setCookie.split(";")[0] ?? "",
		budget: await response.json<Budget>(),
	};
}

async function postDemo(body: string, cookie = ""): Promise<Response> {
	return await exports.default.fetch(DEMO_URL, {
		method: "POST",
		headers: { Cookie: cookie },
		body,
	});
}

async function fetchDemo(cookie: string): Promise<Response> {
	return await exports.default.fetch(DEMO_URL, { headers: { Cookie: cookie } });
}

async function fetchBudget(cookie: string): Promise<Budget> {
	const response = await fetchDemo(cookie);
	return await response.json<Budget>();
}

function getDemoStub(cookie: string) {
	const id = cookie.replace("ezbudget-session=", "");
	return exports.BudgetDemo.get(exports.BudgetDemo.idFromString(id));
}

it("seeds a demo with calculated spending", async () => {
	const { status, budget } = await createDemo();

	expect(status).toBe(201);
	expect(budget.month).toBe("2026-12");
	expect(budget.income).toHaveLength(SEED_INCOME.length);
	expect(budget.categories.map(({ name }) => name)).toEqual(
		SEED_CATEGORIES.map(({ name }) => name),
	);
	expect(budget.categories[1]).toMatchObject({
		name: "Food",
		lineItems: [
			{ name: "Groceries", plannedCents: 60_000, spentCents: 6427 + 8813 },
			{ name: "Dining Out", plannedCents: 20_000, spentCents: 1840 },
		],
	});
	expect(budget.transactions[0]).toMatchObject({
		date: "2026-12-25",
		lineItemName: "Groceries",
		categoryId: budget.categories[1]?.id,
	});
});

it("keeps the session cookie away from scripts and expires it with the demo", async () => {
	const { setCookie } = await createDemo();
	for (const attribute of ["HttpOnly", "Secure", "SameSite=Lax", "Max-Age=3600"]) {
		expect(setCookie).toContain(attribute);
	}
});

it("returns the same demo after a refresh", async () => {
	const { cookie, budget } = await createDemo();
	const refreshed = await fetchBudget(cookie);

	expect(refreshed).toEqual({ ...budget, expiresInMs: refreshed.expiresInMs });
	expect(refreshed.expiresInMs).toBeLessThanOrEqual(60 * MINUTE_MS);
});

it("keeps visitors' demos separate", async () => {
	const alice = await createDemo();
	const bob = await createDemo();
	await runInDurableObject(getDemoStub(alice.cookie), (_, state) => {
		state.storage.sql.exec("DELETE FROM transactions");
	});

	const aliceBudget = await fetchBudget(alice.cookie);
	const bobBudget = await fetchBudget(bob.cookie);
	expect(aliceBudget.transactions).toEqual([]);
	expect(bobBudget.transactions).toEqual(bob.budget.transactions);
});

it("replaces the old demo on reset", async () => {
	const first = await createDemo();
	const second = await createDemo(first.cookie);
	expect(second.cookie).not.toBe(first.cookie);
	expect((await fetchDemo(first.cookie)).status).toBe(404);
	expect((await fetchDemo(second.cookie)).status).toBe(200);
});

it("wipes all of its storage when the alarm fires", async () => {
	const { cookie } = await createDemo();
	const stub = getDemoStub(cookie);

	const alarm = await runInDurableObject(stub, (_, state) => state.storage.getAlarm());
	expect((alarm ?? 0) - Date.now()).toBeGreaterThan(59 * MINUTE_MS);
	expect(await runDurableObjectAlarm(stub)).toBe(true);

	const tables = await runInDurableObject(stub, (_, state) =>
		state.storage.sql
			.exec("SELECT name FROM sqlite_master WHERE name IN ('income', 'transactions')")
			.toArray(),
	);
	expect(tables).toEqual([]);
	expect((await fetchDemo(cookie)).status).toBe(404);
});

it("treats a demo past its hour as gone even if the alarm is late", async () => {
	const { cookie } = await createDemo();
	await runInDurableObject(getDemoStub(cookie), (_, state) => {
		state.storage.kv.put("expiresAt", Date.now() - 1);
	});
	expect((await fetchDemo(cookie)).status).toBe(404);
});

it("finds its cookie among others", async () => {
	const { cookie } = await createDemo();
	expect((await fetchDemo(`theme=dark; ${cookie}; other=1`)).status).toBe(200);
});

it("has no demo without a valid cookie", async () => {
	for (const cookie of [
		"",
		"ezbudget-session=",
		"ezbudget-session=nonsense",
		`ezbudget-session=${"a".repeat(64)}`,
	]) {
		expect((await fetchDemo(cookie)).status).toBe(404);
	}
});

it("rejects a missing or invalid date", async () => {
	for (const body of ["", "{}", '{"today":"2026-02-31"}']) {
		const response = await postDemo(body);
		expect(response.status).toBe(400);
	}
});
