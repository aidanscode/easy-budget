import type { PromptStatus } from "../../demo/use-prompt.ts";

type FailedStatus = Extract<PromptStatus, { name: "failed" }>;

const FAILURE_MESSAGES: Record<FailedStatus["reason"], string> = {
	unclear: "That wasn’t clear enough to act on. Try adding an amount or a name.",
	unsupported: "That’s not something this budget can do.",
	invalid: "That didn’t work. Try wording it differently.",
	belowZero: "That would take an amount below zero, so nothing was changed.",
	lineItemInUse: "That has transactions this month. Move or remove them first.",
	aiUnavailable: "Something went wrong. Please try again.",
};

type PromptMessageProps = {
	status: Exclude<PromptStatus, { name: "done" }>;
};

export function PromptMessage({ status }: PromptMessageProps) {
	return <p className="px-3 text-sm text-emerald-50 not-empty:mt-3">{getMessage(status)}</p>;
}

function getMessage(status: PromptMessageProps["status"]): string | null {
	switch (status.name) {
		case "idle":
			return null;
		case "working":
			return "Working on it…";
		case "undone":
			return "Undone.";
		case "undoFailed":
			return "That couldn’t be undone. Please refresh and check your budget.";
		case "failed":
			return FAILURE_MESSAGES[status.reason];
	}
}
