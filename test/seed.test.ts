import { expect, it } from "vite-plus/test";
import { buildSeedTransactions } from "../src/server/storage/seed.ts";

function listSeedDates(today: string): Array<string> {
	return buildSeedTransactions(today).map(({ date }) => date);
}

it("only seeds transactions from this month, at most one a day", () => {
	expect(listSeedDates("2026-12-01")).toEqual(["2026-12-01"]);
	expect(listSeedDates("2026-12-04")).toEqual(["2026-12-04", "2026-12-03", "2026-12-01"]);

	const endOfMonthDates = listSeedDates("2026-12-31");
	expect(endOfMonthDates).toHaveLength(7);
	expect(new Set(endOfMonthDates).size).toBe(7);
});
