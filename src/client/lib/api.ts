import type { Budget } from "../../shared/budget.ts";

/** The visitor's current demo, or null if they don't have one (or it expired). */
export async function fetchDemo(): Promise<Budget | null> {
	const response = await fetch("/api/demo");
	return response.status === 404 ? null : parseBudget(response);
}

/** Starts a new demo, replacing the current one. */
export async function createDemo(): Promise<Budget> {
	const response = await fetch("/api/demo", {
		method: "POST",
		body: JSON.stringify({ today: localToday() }),
	});
	return parseBudget(response);
}

async function parseBudget(response: Response): Promise<Budget> {
	if (!response.ok) {
		throw new Error(`Request failed: HTTP ${response.status}`);
	}
	// oxlint-disable-next-line typescript/no-unsafe-return -- Our own Worker sends a Budget.
	return response.json();
}

const pad = (part: number) => String(part).padStart(2, "0");

/** Today in the visitor's time zone, as YYYY-MM-DD. */
function localToday(): string {
	const now = new Date();
	return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
}
