import { useState } from "react";
import type { Budget } from "../../shared/budget.ts";
import type { Answer, Change, FailureReason } from "../../shared/prompt.ts";
import { sendPrompt, undoLastPrompt } from "./api.ts";

export type PromptStatus =
	| { name: "idle" | "working" | "undone" | "undoFailed" }
	| { name: "failed"; reason: Exclude<FailureReason, "aiLimitReached"> }
	| { name: "done"; changes: Array<Change>; answers: Array<Answer> };

type PromptCallbacks = {
	onBudgetChange: (budget: Budget) => void;
	onAiLimitReached: () => void;
	onExpire: () => void;
};

export function usePrompt({ onBudgetChange, onAiLimitReached, onExpire }: PromptCallbacks) {
	const [status, setStatus] = useState<PromptStatus>({ name: "idle" });

	async function submitPrompt(prompt: string): Promise<boolean> {
		setStatus({ name: "working" });
		try {
			const result = await sendPrompt(prompt);
			if (!result) {
				onExpire();
				return false;
			}
			if (result.status === "failed") {
				showFailure(result.reason);
				return false;
			}
			onBudgetChange(result.budget);
			setStatus({ name: "done", changes: result.changes, answers: result.answers });
			return true;
		} catch (error) {
			console.error(error);
			setStatus({ name: "failed", reason: "aiUnavailable" });
			return false;
		}
	}

	function showFailure(reason: FailureReason) {
		if (reason === "aiLimitReached") {
			onAiLimitReached();
			setStatus({ name: "idle" });
		} else {
			setStatus({ name: "failed", reason });
		}
	}

	async function undo(): Promise<void> {
		setStatus({ name: "working" });
		try {
			onBudgetChange(await undoLastPrompt());
			setStatus({ name: "undone" });
		} catch (error) {
			console.error(error);
			setStatus({ name: "undoFailed" });
		}
	}

	function dismiss() {
		setStatus({ name: "idle" });
	}

	return { status, submitPrompt, undo, dismiss };
}
