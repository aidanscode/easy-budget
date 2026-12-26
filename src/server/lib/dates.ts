import type { IsoDate, IsoMonth } from "../../shared/budget.ts";

export function getMonth(date: IsoDate): IsoMonth {
	return date.slice(0, "YYYY-MM".length);
}

export function subtractDays(date: IsoDate, days: number): IsoDate {
	const result = new Date(`${date}T00:00:00Z`);
	result.setUTCDate(result.getUTCDate() - days);
	return result.toISOString().slice(0, "YYYY-MM-DD".length);
}
