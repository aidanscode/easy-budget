import type { IsoDate } from "../../shared/budget.ts";
import type { NewCategory, NewIncome } from "./budget-tables.ts";
import { getMonth, subtractDays } from "../lib/dates.ts";

type SeedTransaction = {
	lineItemName: string;
	date: IsoDate;
	description: string;
	amountCents: number;
};

export const SEED_INCOME: Array<NewIncome> = [
	{ name: "Paycheck 1", amountCents: 240_000 },
	{ name: "Paycheck 2", amountCents: 240_000 },
	{ name: "Side project", amountCents: 35_000 },
];

export const SEED_CATEGORIES: Array<NewCategory> = [
	{
		name: "Housing",
		lineItems: [
			{ name: "Rent", plannedCents: 185_000 },
			{ name: "Utilities", plannedCents: 14_000 },
			{ name: "Internet", plannedCents: 6000 },
		],
	},
	{
		name: "Food",
		lineItems: [
			{ name: "Groceries", plannedCents: 60_000 },
			{ name: "Dining Out", plannedCents: 20_000 },
		],
	},
	{
		name: "Transportation",
		lineItems: [
			{ name: "Gas", plannedCents: 14_000 },
			{ name: "Car Insurance", plannedCents: 11_500 },
		],
	},
	{
		name: "Personal",
		lineItems: [
			{ name: "Phone", plannedCents: 4500 },
			{ name: "Clothing", plannedCents: 7500 },
			{ name: "Fun Money", plannedCents: 15_000 },
			{ name: "Gifts", plannedCents: 6000 },
		],
	},
	{
		name: "Savings",
		lineItems: [
			{ name: "Emergency Fund", plannedCents: 60_000 },
			{ name: "Vacation", plannedCents: 40_000 },
		],
	},
	{
		name: "Debt",
		lineItems: [{ name: "Student Loan", plannedCents: 35_000 }],
	},
];

const RECENT_TRANSACTIONS = [
	{ daysAgo: 0, lineItemName: "Groceries", description: "Grocery shopping", amountCents: 6427 },
	{ daysAgo: 1, lineItemName: "Dining Out", description: "Lunch with Sam", amountCents: 1840 },
	{ daysAgo: 3, lineItemName: "Gas", description: "Gas fill-up", amountCents: 4110 },
	{ daysAgo: 5, lineItemName: "Fun Money", description: "Movie tickets", amountCents: 3200 },
	{ daysAgo: 8, lineItemName: "Groceries", description: "Grocery shopping", amountCents: 8813 },
	{ daysAgo: 12, lineItemName: "Internet", description: "Internet bill", amountCents: 6000 },
	{ daysAgo: 17, lineItemName: "Gifts", description: "Birthday gift for Alex", amountCents: 3500 },
];

export function buildSeedTransactions(today: IsoDate): Array<SeedTransaction> {
	const transactions = RECENT_TRANSACTIONS.map(({ daysAgo, ...transaction }) => ({
		...transaction,
		date: subtractDays(today, daysAgo),
	}));
	return transactions.filter(({ date }) => getMonth(date) === getMonth(today));
}
