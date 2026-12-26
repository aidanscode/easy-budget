import { exports } from "cloudflare:workers";
import { runDurableObjectAlarm, runInDurableObject } from "cloudflare:test";
import { expect, it } from "vite-plus/test";
import type { Budget } from "../src/shared/budget.ts";
import { CATEGORIES, INCOME, seedTransactions } from "../src/server/seed.ts";

const DEMO_URL = "https://example.com/api/demo";

const createDemo = async (cookie = "", today = "2026-12-25") => {
	const response = await exports.default.fetch(DEMO_URL, {
		method: "POST",
		headers: { Cookie: cookie },
		body: JSON.stringify({ today }),
	});
	const setCookie = response.headers.get("Set-Cookie") ?? "";
	return {
		response,
		setCookie,
		cookie: setCookie.split(";")[0] ?? "",
		budget: await response.json<Budget>(),
	};
};

const readDemo = (cookie: string) =>
	exports.default.fetch(DEMO_URL, { headers: { Cookie: cookie } });

const stubFor = (cookie: string) =>
	exports.BudgetDemo.get(exports.BudgetDemo.idFromString(cookie.replace("demo=", "")));

it("seeds a demo with calculated spending", async () => {
	const { response, budget } = await createDemo();

	expect(response.status).toBe(201);
	expect(budget.month).toBe("2026-12");
	expect(budget.income).toHaveLength(INCOME.length);
	expect(budget.categories.map(({ name }) => name)).toEqual(CATEGORIES.map(({ name }) => name));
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
	const response = await readDemo(cookie);
	expect(response.status).toBe(200);
	const refreshed = await response.json<Budget>();
	expect(refreshed).toEqual({ ...budget, expiresInMs: refreshed.expiresInMs });
	expect(refreshed.expiresInMs).toBeLessThanOrEqual(60 * 60 * 1000);
});

it("keeps visitors' demos separate", async () => {
	const alice = await createDemo();
	const bob = await createDemo();
	await runInDurableObject(stubFor(alice.cookie), (_, state) => {
		state.storage.sql.exec("DELETE FROM transactions");
	});

	expect((await (await readDemo(alice.cookie)).json<Budget>()).transactions).toEqual([]);
	expect((await (await readDemo(bob.cookie)).json<Budget>()).transactions).toHaveLength(7);
});

it("replaces the old demo on reset", async () => {
	const first = await createDemo();
	const second = await createDemo(first.cookie);
	expect(second.cookie).not.toBe(first.cookie);
	expect((await readDemo(first.cookie)).status).toBe(404);
	expect((await readDemo(second.cookie)).status).toBe(200);
});

it("wipes all of its storage when the alarm fires", async () => {
	const { cookie } = await createDemo();
	const stub = stubFor(cookie);

	const alarm = await runInDurableObject(stub, (_, state) => state.storage.getAlarm());
	expect((alarm ?? 0) - Date.now()).toBeGreaterThan(59 * 60 * 1000);
	expect(await runDurableObjectAlarm(stub)).toBe(true);

	const tables = await runInDurableObject(stub, (_, state) =>
		state.storage.sql
			.exec("SELECT name FROM sqlite_master WHERE name IN ('income', 'transactions')")
			.toArray(),
	);
	expect(tables).toEqual([]);
	expect((await readDemo(cookie)).status).toBe(404);
});

it("treats a demo past its hour as gone even if the alarm is late", async () => {
	const { cookie } = await createDemo();
	await runInDurableObject(stubFor(cookie), (_, state) => {
		state.storage.kv.put("expiresAt", Date.now() - 1);
	});
	expect((await readDemo(cookie)).status).toBe(404);
});

it("has no demo without a valid cookie", async () => {
	for (const cookie of ["", "demo=nonsense", `demo=${"a".repeat(64)}`]) {
		expect((await readDemo(cookie)).status).toBe(404);
	}
});

it("rejects a missing or invalid date", async () => {
	for (const body of ["", "{}", '{"today":"2026-02-31"}']) {
		const response = await exports.default.fetch(DEMO_URL, { method: "POST", body });
		expect(response.status).toBe(400);
	}
});

it("only seeds transactions from this month, at most one a day", () => {
	expect(seedTransactions("2026-12-01").map(({ date }) => date)).toEqual(["2026-12-01"]);
	expect(seedTransactions("2026-12-04").map(({ date }) => date)).toEqual([
		"2026-12-04",
		"2026-12-03",
		"2026-12-01",
	]);

	const dates = seedTransactions("2026-12-31").map(({ date }) => date);
	expect(dates).toHaveLength(7);
	expect(new Set(dates).size).toBe(7);
});
