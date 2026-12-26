import type { Budget } from "../../shared/budget.ts";
import { getLocalToday } from "../lib/dates.ts";

export async function fetchCurrentDemo(): Promise<Budget | null> {
	const response = await fetch("/api/demo");
	return response.status === 404 ? null : parseBudget(response);
}

export async function createDemo(): Promise<Budget> {
	const response = await fetch("/api/demo", {
		method: "POST",
		body: JSON.stringify({ today: getLocalToday() }),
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
