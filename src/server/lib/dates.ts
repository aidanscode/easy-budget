import type { IsoDate, IsoMonth } from "../../shared/budget.ts";

export function getMonth(date: IsoDate): IsoMonth {
	return date.slice(0, "YYYY-MM".length);
}

export function getWeekday(date: IsoDate): string {
	return new Date(`${date}T00:00:00Z`).toLocaleDateString("en-US", {
		weekday: "long",
		timeZone: "UTC",
	});
}

export function subtractDays(date: IsoDate, days: number): IsoDate {
	const result = new Date(`${date}T00:00:00Z`);
	result.setUTCDate(result.getUTCDate() - days);
	return result.toISOString().slice(0, "YYYY-MM-DD".length);
}
