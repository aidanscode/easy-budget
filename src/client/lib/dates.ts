import type { IsoDate, IsoMonth } from "../../shared/budget.ts";

export function getLocalToday(): IsoDate {
	const now = new Date();
	const month = padToTwoDigits(now.getMonth() + 1);
	const day = padToTwoDigits(now.getDate());
	return `${now.getFullYear()}-${month}-${day}`;
}

export function formatMonth(month: IsoMonth): string {
	return formatDate(`${month}-01`, { month: "long", year: "numeric" });
}

export function formatDay(date: IsoDate): string {
	return formatDate(date, { weekday: "short", month: "short", day: "numeric" });
}

function formatDate(date: IsoDate, options: Intl.DateTimeFormatOptions): string {
	const utcMidnight = new Date(`${date}T00:00:00Z`);
	return utcMidnight.toLocaleDateString("en-US", { ...options, timeZone: "UTC" });
}

function padToTwoDigits(value: number): string {
	return String(value).padStart(2, "0");
}
