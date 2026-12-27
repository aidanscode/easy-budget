import { env, exports } from "cloudflare:workers";
import { beforeEach, expect, it, vi } from "vite-plus/test";
import type { Budget } from "../src/shared/budget.ts";
import type { AiStatus, PromptResult } from "../src/shared/prompt.ts";

const TODAY = "2026-12-25";

// Stands in for Workers AI, so tests are free, offline and repeatable.
const runModel = vi.fn<() => Promise<object>>();
let requests: Array<string> = [];

beforeEach(() => {
	runModel.mockReset();
	requests = [];
	const run = async (_model: string, input: object) => {
		requests.push(JSON.stringify(input));
		return await runModel();
	};
	Object.defineProperty(env, "AI", { value: { run }, configurable: true });
});

async function post(path: string, body: object, cookie = ""): Promise<Response> {
	return await exports.default.fetch(`https://example.com${path}`, {
		method: "POST",
		headers: { Cookie: cookie },
		body: JSON.stringify(body),
	});
}

async function startDemo() {
	const response = await post("/api/demo", { today: TODAY });
	const cookie = response.headers.get("Set-Cookie")?.split(";")[0] ?? "";
	return { cookie, budget: await response.json<Budget>() };
}

function replyWith(
	reply: { lookups?: Array<string>; actions?: Array<object> },
	usage?: { neurons: number },
): void {
	const content = JSON.stringify({ lookups: [], actions: [], ...reply });
	runModel.mockResolvedValueOnce({ choices: [{ message: { content } }], usage });
}

async function sendPrompt(cookie: string, prompt = "Do something"): Promise<PromptResult> {
	const response = await post("/api/prompt", { prompt, today: TODAY }, cookie);
	return await response.json<PromptResult>();
}

async function runActions(cookie: string, ...actions: Array<object>) {
	replyWith({ actions });
	const result = await sendPrompt(cookie);
	if (result.status === "failed") {
		throw new Error(`Failed: ${result.reason}`);
	}
	return result;
}

async function getFailureReason(cookie: string, ...actions: Array<object>) {
	replyWith({ actions });
	const result = await sendPrompt(cookie);
	return result.status === "failed" ? result.reason : null;
}

async function fetchBudget(cookie: string): Promise<Budget> {
	const response = await exports.default.fetch("https://example.com/api/demo", {
		headers: { Cookie: cookie },
	});
	return await response.json<Budget>();
}

async function isAiAvailable(): Promise<boolean> {
	const response = await exports.default.fetch("https://example.com/api/ai-status");
	return (await response.json<AiStatus>()).isAvailable;
}

function getContents({ income, categories, transactions }: Budget): object {
	return { income, categories, transactions };
}

const SPEND_ON_LUNCH = {
	type: "add_transaction",
	description: "Lunch",
	amount: 18.4,
	lineItem: "item_5",
	date: TODAY,
};

it("gives the model only the data it looks up, then applies its actions", async () => {
	const { cookie } = await startDemo();
	replyWith({ lookups: ["get_budget"] });
	replyWith({ actions: [SPEND_ON_LUNCH] });

	const result = await sendPrompt(cookie, "Lunch was $18.40");

	const [firstRequest, secondRequest] = requests;
	expect(firstRequest).toContain("Lunch was $18.40");
	expect(firstRequest).toContain("Today is Friday, 2026-12-25");
	expect(firstRequest).not.toContain("Dining Out");
	expect(secondRequest).toContain("Dining Out");
	expect(secondRequest).not.toContain("Movie tickets");
	expect(result).toMatchObject({
		status: "done",
		changes: [
			{
				type: "added",
				after: { name: "Lunch", parentName: "Dining Out", amountCents: 1840, date: TODAY },
			},
		],
	});
});

it("lets later actions use a line item added in the same reply", async () => {
	const { cookie } = await startDemo();
	const { changes } = await runActions(
		cookie,
		{ type: "add_line_item", label: "new_1", name: "Pets", category: "cat_4", amount: 60 },
		{ ...SPEND_ON_LUNCH, description: "Dog food", lineItem: "new_1" },
	);
	expect(changes).toMatchObject([
		{ type: "added", after: { name: "Pets", parentName: "Personal", amountCents: 6000 } },
		{ type: "added", after: { name: "Dog food", parentName: "Pets" } },
	]);
});

it("splits a total without losing a cent", async () => {
	const { cookie } = await startDemo();
	const { changes } = await runActions(cookie, {
		type: "split_total",
		ids: ["item_6", "item_9", "item_11"],
		change: "increase",
		amount: 100,
	});
	expect(changes).toMatchObject([
		{ before: { name: "Gas", amountCents: 14_000 }, after: { amountCents: 17_334 } },
		{ before: { name: "Clothing", amountCents: 7500 }, after: { amountCents: 10_833 } },
		{ before: { name: "Gifts", amountCents: 6000 }, after: { amountCents: 9333 } },
	]);
});

it("splits across every line item in a category, counting each once", async () => {
	const { cookie } = await startDemo();
	const { changes } = await runActions(cookie, {
		type: "split_total",
		ids: ["cat_5", "item_11", "item_12"],
		change: "increase",
		amount: 300,
	});
	expect(changes).toMatchObject([
		{ before: { name: "Gifts", amountCents: 6000 }, after: { amountCents: 16_000 } },
		{ before: { name: "Emergency Fund", amountCents: 60_000 }, after: { amountCents: 70_000 } },
		{ before: { name: "Vacation", amountCents: 40_000 }, after: { amountCents: 50_000 } },
	]);
});

it("changes each ID by the full amount, and shares a category's change", async () => {
	const { cookie } = await startDemo();
	const { changes } = await runActions(cookie, {
		type: "change_each",
		ids: ["cat_1", "item_11"],
		change: "decrease",
		amount: 30,
	});
	expect(changes).toMatchObject([
		{ before: { name: "Rent", amountCents: 185_000 }, after: { amountCents: 184_000 } },
		{ before: { name: "Utilities", amountCents: 14_000 }, after: { amountCents: 13_000 } },
		{ before: { name: "Internet", amountCents: 6000 }, after: { amountCents: 5000 } },
		{ before: { name: "Gifts", amountCents: 6000 }, after: { amountCents: 3000 } },
	]);
});

it("edits every detail", async () => {
	const { cookie } = await startDemo();
	const { budget } = await runActions(
		cookie,
		{ type: "edit_details", id: "txn_1", name: "Big shop", date: "2026-12-24", lineItem: "item_5" },
		{ type: "edit_details", id: "income_3", name: "Freelancing" },
		{ type: "edit_details", id: "item_8", name: "Phone plan", category: "cat_1" },
		{ type: "change_each", ids: ["income_1"], change: "set", amount: 2500 },
	);
	expect(budget.transactions).toContainEqual(
		expect.objectContaining({
			description: "Big shop",
			date: "2026-12-24",
			lineItemName: "Dining Out",
		}),
	);
	expect(budget.income).toMatchObject([{ amountCents: 250_000 }, {}, { name: "Freelancing" }]);
	expect(budget.categories[0]?.lineItems.at(-1)).toMatchObject({ name: "Phone plan" });
});

it("skips details that don't apply to what's being edited", async () => {
	const { cookie } = await startDemo();
	const { changes } = await runActions(cookie, {
		type: "edit_details",
		id: "txn_1",
		name: "Big shop",
		category: "cat_1",
	});
	expect(changes).toMatchObject([
		{ before: { name: "Grocery shopping" }, after: { name: "Big shop", parentName: "Groceries" } },
	]);
});

it("returns what to show without changing anything", async () => {
	const { cookie, budget } = await startDemo();
	const result = await runActions(cookie, {
		type: "show",
		ids: ["summary", "all_income", "cat_2", "item_5"],
	});
	expect(result.changes).toEqual([]);
	expect(result.answers).toEqual([
		{ kind: "summary" },
		{ kind: "allIncome" },
		{ kind: "category", id: 2 },
		{ kind: "lineItem", id: 5 },
	]);
	expect(getContents(result.budget)).toEqual(getContents(budget));
});

it("changes nothing if any action is invalid", async () => {
	const { cookie, budget } = await startDemo();
	const invalidActions = {
		invalid: { type: "remove", id: "txn_99" },
		belowZero: { type: "change_each", ids: ["item_5"], change: "decrease", amount: 5000 },
		lineItemInUse: { type: "remove", id: "item_4" },
		unsupported: { type: "cannot_do", reason: "unsupported" },
	};
	for (const [reason, action] of Object.entries(invalidActions)) {
		expect(await getFailureReason(cookie, SPEND_ON_LUNCH, action)).toBe(reason);
	}
	expect(getContents(await fetchBudget(cookie))).toEqual(getContents(budget));
	expect((await post("/api/undo", {}, cookie)).status).toBe(404);
});

it("undoes everything the last prompt changed, once", async () => {
	const { cookie, budget } = await startDemo();
	await runActions(
		cookie,
		{ type: "remove", id: "txn_1" },
		{ type: "remove", id: "income_3" },
		{ type: "change_each", ids: ["item_1"], change: "set", amount: 5 },
		{ type: "add_line_item", label: "new_1", name: "Pets", category: "cat_4", amount: 60 },
		{ ...SPEND_ON_LUNCH, lineItem: "new_1" },
	);

	const undone = await post("/api/undo", {}, cookie);

	expect(getContents(await undone.json<Budget>())).toEqual(getContents(budget));
	expect((await post("/api/undo", {}, cookie)).status).toBe(404);
});

it("gives up when the model does nothing or never stops looking things up", async () => {
	const { cookie } = await startDemo();
	replyWith({});
	expect(await sendPrompt(cookie)).toEqual({ status: "failed", reason: "unclear" });

	runModel.mockReset();
	for (let turn = 0; turn < 10; turn++) {
		replyWith({ lookups: ["get_budget"] });
	}
	expect(await sendPrompt(cookie)).toEqual({ status: "failed", reason: "unclear" });
	expect(runModel).toHaveBeenCalledTimes(4);
});

it("explains when the AI is unavailable", async () => {
	const { cookie } = await startDemo();
	for (const code of [3036, 4006]) {
		const message = `${code}: you have used up your daily free allocation of 10,000 neurons`;
		runModel.mockRejectedValueOnce(new Error(message));
		expect(await sendPrompt(cookie)).toEqual({ status: "failed", reason: "aiLimitReached" });
	}
	runModel.mockResolvedValueOnce({ choices: [{ message: { content: "Sure! I can help" } }] });
	expect(await sendPrompt(cookie)).toEqual({ status: "failed", reason: "aiUnavailable" });
});

it("logs what each prompt did and cost, without its text", async () => {
	const { cookie } = await startDemo();
	const log = vi.spyOn(console, "log");
	replyWith({ lookups: ["get_budget"] }, { neurons: 40 });
	replyWith({ actions: [SPEND_ON_LUNCH] }, { neurons: 60 });
	await sendPrompt(cookie, "Lunch was $18.40");

	expect(log).toHaveBeenCalledExactlyOnceWith(
		expect.objectContaining({
			promptLength: 16,
			agentResult: "actions",
			failureReason: null,
			changeCount: 1,
			turnCount: 2,
			totalNeurons: 100,
			turns: [
				expect.objectContaining({ neurons: 40, lookups: ["get_budget"], actions: [] }),
				expect.objectContaining({ neurons: 60, lookups: [], actions: ["add_transaction"] }),
			],
		}),
	);
	expect(JSON.stringify(log.mock.calls)).not.toContain("Lunch");
	log.mockRestore();
});

it("logs why a prompt failed", async () => {
	const { cookie } = await startDemo();
	const log = vi.spyOn(console, "log");
	const showBudget = { type: "show", ids: ["summary"] };
	const cannotDo = { type: "cannot_do", reason: "unsupported" };

	await getFailureReason(cookie, showBudget);
	await getFailureReason(cookie, showBudget, SPEND_ON_LUNCH);
	await getFailureReason(cookie, cannotDo);
	await getFailureReason(cookie, { type: "remove", id: "txn_99" });
	runModel.mockResolvedValueOnce({
		choices: [{ message: { content: "Not JSON" } }],
		usage: { neurons: 30 },
	});
	await sendPrompt(cookie);

	const expectedEntries = [
		{ agentResult: "show", failureReason: null },
		{ agentResult: "show_and_actions", failureReason: null },
		{ agentResult: "cannot_do", failureReason: "unsupported" },
		{ agentResult: "actions", failureReason: "invalid" },
		{ agentResult: "none", failureReason: "aiUnavailable", totalNeurons: 30 },
	];
	expect(log.mock.calls.flat()).toMatchObject(expectedEntries);
	log.mockRestore();
});

it("reports whether the AI limit has been reached", async () => {
	runModel.mockResolvedValueOnce({});
	expect(await isAiAvailable()).toBe(true);
	runModel.mockRejectedValueOnce(new Error("4006: you have used up your daily free allocation"));
	expect(await isAiAvailable()).toBe(false);
	runModel.mockRejectedValueOnce(new Error("3040: Capacity temporarily exceeded"));
	expect(await isAiAvailable()).toBe(true);
});

it("only calls the model for a valid prompt in an active demo", async () => {
	const { cookie } = await startDemo();
	expect((await post("/api/prompt", { prompt: " ", today: TODAY }, cookie)).status).toBe(400);
	expect((await post("/api/prompt", { prompt: "Hi", today: TODAY })).status).toBe(404);
	expect(runModel).not.toHaveBeenCalled();
});
