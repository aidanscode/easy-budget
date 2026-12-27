import { env } from "cloudflare:workers";
import { z } from "zod";
import { Action } from "../storage/actions.ts";
import { LOOKUP_NAMES } from "./lookups.ts";
import type { PromptLog } from "./prompt-log.ts";

const MODEL = "@cf/meta/llama-3.3-70b-instruct-fp8-fast";
const MAX_REPLY_TOKENS = 1000;
// Matched by wording, because Cloudflare documents code 3036 but also sends 4006.
const DAILY_LIMIT_MESSAGE = /daily free allocation/i;

const Reply = z.object({
	lookups: z.array(z.enum(LOOKUP_NAMES)),
	actions: z.array(Action),
});

type Reply = z.infer<typeof Reply>;

const Completion = z.object({
	choices: z.tuple([z.object({ message: z.object({ content: z.string() }) })]).rest(z.unknown()),
});

const Usage = z.object({ usage: z.object({ neurons: z.number() }) });

export type Message = { role: "system" | "user" | "assistant"; content: string };

export async function askModel(messages: Array<Message>, log: PromptLog): Promise<Reply> {
	const startedAt = Date.now();
	let neurons: number | null = null;
	let reply: Reply = { lookups: [], actions: [] };

	try {
		const completion = await env.AI.run(MODEL, {
			messages,
			response_format: { type: "json_schema", json_schema: z.toJSONSchema(Reply) },
			max_tokens: MAX_REPLY_TOKENS,
			temperature: 0,
		});
		neurons = readNeurons(completion);
		reply = parseReply(completion);
		return reply;
	} finally {
		log.addTurn({
			durationMs: Date.now() - startedAt,
			neurons,
			lookups: reply.lookups,
			actions: reply.actions.map(({ type }) => type),
		});
	}
}

function readNeurons(completion: unknown): number | null {
	return Usage.safeParse(completion).data?.usage.neurons ?? null;
}

function parseReply(completion: unknown): Reply {
	const { choices } = Completion.parse(completion);
	return Reply.parse(JSON.parse(choices[0].message.content));
}

export function isDailyLimitError(error: unknown): boolean {
	return error instanceof Error && DAILY_LIMIT_MESSAGE.test(error.message);
}
