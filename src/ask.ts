import { env } from "cloudflare:workers";
import { z } from "zod";

const MODEL = "@cf/meta/llama-3.3-70b-instruct-fp8-fast";

const SYSTEM_PROMPT = `You match a user's question to one of their budget categories.
Use the get_categories tool to look up their categories and balances.
Pick the category that kind of spending would come out of. Match on meaning, not exact names.
Answer with JSON: {"category": {"id": "<id copied from the tool result>"}}.
Answer {"category": null} only if none of the categories could cover it.`;

interface Category {
	id: string;
	name: string;
	balance: number;
}

// The parts we need from the model's reply (OpenAI's chat completion format).
const Completion = z.object({
	choices: z.tuple([
		z.object({
			message: z.object({
				content: z.string().nullable(),
				tool_calls: z.array(z.looseObject({ id: z.string() })).optional(),
			}),
		}),
	]),
});

// Stand-in for a DB query scoped to the signed-in user.
export function getCategories(): Array<Category> {
	return [
		{ id: "cat_1", name: "Groceries", balance: 212.4 },
		{ id: "cat_2", name: "Dining Out", balance: 64.15 },
		{ id: "cat_3", name: "Gas & Transit", balance: 98 },
		{ id: "cat_4", name: "Fun Money", balance: 85 },
		{ id: "cat_5", name: "Gifts", balance: 40.5 },
	];
}

const TOOLS = [
	{
		type: "function",
		function: {
			name: "get_categories",
			description: "List all of the user's budget categories and their current balances",
			parameters: { type: "object", properties: {} },
		},
	},
];

export async function ask(question: string): Promise<Category | null> {
	const messages = [
		{ role: "system", content: SYSTEM_PROMPT },
		{ role: "user", content: question },
	];

	// 1. The model asks for the tool. It can't run it, only request it.
	const first = Completion.parse(
		await env.AI.run(MODEL, { messages, tools: TOOLS, temperature: 0 }),
	);
	const toolCall = first.choices[0].message.tool_calls?.[0];
	if (!toolCall) {
		return null; // It didn't consider this a budget question.
	}

	// 2. We run the tool and send back the result, requiring a JSON answer.
	const categories = getCategories();
	const toolMessages = [
		{ role: "assistant", content: "", tool_calls: [toolCall] },
		{ role: "tool", tool_call_id: toolCall.id, content: JSON.stringify(categories) },
	];
	// Used twice: to tell the model what JSON to return, and to check that it did.
	// Listing the real ids stops the model from making one up.
	const Answer = z.object({
		// Nested on purpose: with a bare `id | null`, Llama 3.3 always answered null.
		category: z.object({ id: z.enum(categories.map(({ id }) => id)) }).nullable(),
	});
	const second = Completion.parse(
		await env.AI.run(MODEL, {
			messages: [...messages, ...toolMessages],
			response_format: { type: "json_schema", json_schema: z.toJSONSchema(Answer) },
			temperature: 0,
		}),
	);

	const { category } = Answer.parse(JSON.parse(second.choices[0].message.content ?? ""));
	return categories.find(({ id }) => id === category?.id) ?? null;
}
