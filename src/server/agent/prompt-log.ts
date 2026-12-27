import type { PromptResult } from "../../shared/prompt.ts";
import type { Action } from "../storage/actions.ts";

type Turn = {
	durationMs: number;
	neurons: number | null;
	lookups: Array<string>;
	actions: Array<Action["type"]>;
};

/** Collects one log entry per prompt. Leaves out anything the visitor typed. */
export class PromptLog {
	readonly #startedAt = Date.now();
	readonly #promptLength: number;
	readonly #turns: Array<Turn> = [];

	constructor(prompt: string) {
		this.#promptLength = prompt.length;
	}

	addTurn(turn: Turn): void {
		this.#turns.push(turn);
	}

	write(result: PromptResult | null): void {
		const actions = this.#turns.at(-1)?.actions ?? [];
		console.log({
			message: "Prompt handled",
			promptLength: this.#promptLength,
			agentResult: summarizeActions(actions),
			failureReason: getFailureReason(result),
			changeCount: result?.status === "done" ? result.changes.length : 0,
			actions,
			turnCount: this.#turns.length,
			totalNeurons: this.#turns.reduce((total, { neurons }) => total + (neurons ?? 0), 0),
			durationMs: Date.now() - this.#startedAt,
			turns: this.#turns,
		});
	}
}

function summarizeActions(actions: Array<Action["type"]>): string {
	if (actions.length === 0) {
		return "none";
	}
	if (actions.includes("cannot_do")) {
		return "cannot_do";
	}
	if (!actions.includes("show")) {
		return "actions";
	}
	return actions.every((action) => action === "show") ? "show" : "show_and_actions";
}

function getFailureReason(result: PromptResult | null): string | null {
	if (!result) {
		return "notCompleted";
	}
	return result.status === "failed" ? result.reason : null;
}
