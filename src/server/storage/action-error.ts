import type { FailureReason } from "../../shared/prompt.ts";

export class ActionError extends Error {
	readonly reason: FailureReason;

	constructor(reason: FailureReason, message: string) {
		super(message);
		this.name = "ActionError";
		this.reason = reason;
	}
}
