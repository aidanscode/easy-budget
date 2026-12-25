import { env, exports } from "cloudflare:workers";
import { beforeEach, expect, it, vi } from "vite-plus/test";

const ask = (question: string) =>
	exports.default.fetch("https://example.com/api/ask", { method: "POST", body: question });

const reply = (message: object) => ({ choices: [{ message }] });

// Stand in for Workers AI, so tests are free, offline and repeatable.
const run = vi.fn<(model: string, input: object) => Promise<object>>();
beforeEach(() => {
	run.mockReset();
	Object.defineProperty(env, "AI", { value: { run }, configurable: true });
});

it("runs the requested tool and returns the chosen category", async () => {
	const category = { id: "cat_1", name: "Groceries", balance: 212.4 };
	run
		.mockResolvedValueOnce(reply({ content: null, tool_calls: [{ id: "call_1" }] }))
		.mockResolvedValueOnce(reply({ content: JSON.stringify({ category: { id: "cat_1" } }) }));

	const response = await ask("How much is in my grocery budget?");

	expect(await response.json()).toEqual({ category });
	expect(JSON.stringify(run.mock.calls[1])).toContain("Groceries");
});

it("returns no category when the model doesn't use the tool", async () => {
	run.mockResolvedValueOnce(reply({ content: "Hello!" }));
	expect(await (await ask("hi")).json()).toEqual({ category: null });
});

it("rejects an empty question", async () => {
	expect((await ask(" ")).status).toBe(400);
});

it("lists the categories without calling the model", async () => {
	const response = await exports.default.fetch("https://example.com/api/categories");
	expect(await response.json()).toMatchObject({
		categories: [{ name: "Groceries" }, {}, {}, {}, {}],
	});
	expect(run).not.toHaveBeenCalled();
});

it("returns 404 for unknown paths", async () => {
	const response = await exports.default.fetch("https://example.com/nope");
	expect(response.status).toBe(404);
});
