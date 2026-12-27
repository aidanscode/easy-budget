import type { Budget, IsoDate } from "../../shared/budget.ts";
import type { Action } from "../storage/actions.ts";
import type { Message } from "./ask-model.ts";
import { askModel } from "./ask-model.ts";
import { writeInstructions } from "./instructions.ts";
import { runLookups } from "./lookups.ts";
import type { PromptLog } from "./prompt-log.ts";

const MAX_TURNS = 4;

export type AgentRequest = {
	prompt: string;
	today: IsoDate;
	budget: Budget;
	log: PromptLog;
};

/** Lets the model look things up until it settles on its actions. Returns none if it never does. */
export async function decideActions({
	prompt,
	today,
	budget,
	log,
}: AgentRequest): Promise<Array<Action>> {
	const messages: Array<Message> = [
		{ role: "system", content: writeInstructions(today) },
		{ role: "user", content: prompt },
	];

	for (let turn = 0; turn < MAX_TURNS; turn++) {
		const reply = await askModel(messages, log);
		if (reply.actions.length > 0 || reply.lookups.length === 0) {
			return reply.actions;
		}
		messages.push(
			{ role: "assistant", content: JSON.stringify(reply) },
			{ role: "user", content: runLookups(reply.lookups, budget) },
		);
	}

	return [];
}
