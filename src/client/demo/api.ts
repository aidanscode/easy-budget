import type { Budget } from "../../shared/budget.ts";
import type { AiStatus, PromptResult } from "../../shared/prompt.ts";
import { getLocalToday } from "../lib/dates.ts";

const AI_CHECK_TIMEOUT_MS = 3000;

export async function fetchCurrentDemo(): Promise<Budget | null> {
	const response = await fetch("/api/demo");
	return response.status === 404 ? null : parseResponse<Budget>(response);
}

export async function createDemo(): Promise<Budget> {
	const response = await fetch("/api/demo", {
		method: "POST",
		body: JSON.stringify({ today: getLocalToday() }),
	});
	return parseResponse<Budget>(response);
}

/** Assumes the AI is available if the check itself fails, so a hiccup doesn't block anyone. */
export async function checkAiAvailability(): Promise<boolean> {
	try {
		const signal = AbortSignal.timeout(AI_CHECK_TIMEOUT_MS);
		const status = await parseResponse<AiStatus>(await fetch("/api/ai-status", { signal }));
		return status.isAvailable;
	} catch (error) {
		console.error(error);
		return true;
	}
}

export async function sendPrompt(prompt: string): Promise<PromptResult | null> {
	const response = await fetch("/api/prompt", {
		method: "POST",
		body: JSON.stringify({ prompt, today: getLocalToday() }),
	});
	return response.status === 404 ? null : parseResponse<PromptResult>(response);
}

export async function undoLastPrompt(): Promise<Budget> {
	return parseResponse<Budget>(await fetch("/api/undo", { method: "POST" }));
}

async function parseResponse<Body>(response: Response): Promise<Body> {
	if (!response.ok) {
		throw new Error(`Request failed: HTTP ${response.status}`);
	}
	// oxlint-disable-next-line typescript/no-unsafe-return -- Our own Worker sends this type.
	return response.json();
}
