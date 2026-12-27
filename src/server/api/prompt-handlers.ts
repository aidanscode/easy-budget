import { z } from "zod";
import type { Failure, PromptResult } from "../../shared/prompt.ts";
import { isDailyLimitError } from "../agent/ask-model.ts";
import type { AgentRequest } from "../agent/decide-actions.ts";
import { decideActions } from "../agent/decide-actions.ts";
import { PromptLog } from "../agent/prompt-log.ts";
import type { Action } from "../storage/actions.ts";
import { findCurrentDemo } from "./session.ts";

const PromptBody = z.object({
	prompt: z.string().trim().min(1).max(500),
	today: z.iso.date(),
});

export async function respondToPrompt(request: Request): Promise<Response> {
	const body = PromptBody.safeParse(await request.json().catch(() => null));
	if (!body.success) {
		return new Response("Expected { prompt, today: YYYY-MM-DD }", { status: 400 });
	}

	const demo = findCurrentDemo(request);
	const budget = await demo?.readBudget();
	if (!demo || !budget) {
		return new Response("No active demo", { status: 404 });
	}

	const { prompt, today } = body.data;
	const log = new PromptLog(prompt);
	let result: PromptResult | null = null;
	try {
		const decision = await tryDecidingActions({ prompt, today, budget, log });
		result = "status" in decision ? decision : await demo.applyActions(decision.actions);
	} finally {
		log.write(result);
	}

	return result ? Response.json(result) : new Response("No active demo", { status: 404 });
}

export async function undoLastPrompt(request: Request): Promise<Response> {
	const budget = await findCurrentDemo(request)?.undo();
	return budget ? Response.json(budget) : new Response("Nothing to undo", { status: 404 });
}

async function tryDecidingActions(
	request: AgentRequest,
): Promise<{ actions: Array<Action> } | Failure> {
	try {
		const actions = await decideActions(request);
		return actions.length > 0 ? { actions } : { status: "failed", reason: "unclear" };
	} catch (error) {
		if (isDailyLimitError(error)) {
			return { status: "failed", reason: "aiLimitReached" };
		}
		console.error(error);
		return { status: "failed", reason: "aiUnavailable" };
	}
}
