// Starting data for every demo. Amounts are whole cents.

export const INCOME = [
	{ name: "Paycheck 1", amountCents: 240_000 },
	{ name: "Paycheck 2", amountCents: 240_000 },
	{ name: "Side project", amountCents: 35_000 },
];

export const CATEGORIES = [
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
		name: "Savings & Debt",
		lineItems: [
			{ name: "Emergency Fund", plannedCents: 60_000 },
			{ name: "Vacation", plannedCents: 40_000 },
			{ name: "Student Loan", plannedCents: 35_000 },
		],
	},
];

// Each `daysAgo` is used once, so no day gets two transactions.
const TRANSACTIONS = [
	{ daysAgo: 0, lineItem: "Groceries", description: "Grocery shopping", amountCents: 6427 },
	{ daysAgo: 1, lineItem: "Dining Out", description: "Lunch with Sam", amountCents: 1840 },
	{ daysAgo: 3, lineItem: "Gas", description: "Gas fill-up", amountCents: 4110 },
	{ daysAgo: 5, lineItem: "Fun Money", description: "Movie tickets", amountCents: 3200 },
	{ daysAgo: 8, lineItem: "Groceries", description: "Grocery shopping", amountCents: 8813 },
	{ daysAgo: 12, lineItem: "Internet", description: "Internet bill", amountCents: 6000 },
	{ daysAgo: 17, lineItem: "Gifts", description: "Birthday gift for Alex", amountCents: 3500 },
];

/** Dates the sample transactions back from `today`, dropping any from before this month. */
export function seedTransactions(today: string) {
	const dayOfMonth = Number(today.slice(8));
	return TRANSACTIONS.flatMap(({ daysAgo, ...transaction }) =>
		daysAgo < dayOfMonth
			? {
					...transaction,
					date: today.slice(0, 8) + String(dayOfMonth - daysAgo).padStart(2, "0"),
				}
			: [],
	);
}
