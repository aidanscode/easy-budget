import type { Category, Income } from "../../shared/budget.ts";

const dollarFormat = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });

export function formatCents(cents: number): string {
	return dollarFormat.format(cents / 100);
}

export function formatSpending(spentCents: number, plannedCents: number): string {
	return `${formatCents(spentCents)} of ${formatCents(plannedCents)}`;
}

export function sumIncome(income: Array<Income>): number {
	return sum(income.map(({ amountCents }) => amountCents));
}

export function sumPlanned({ lineItems }: Category): number {
	return sum(lineItems.map(({ plannedCents }) => plannedCents));
}

export function sumSpent({ lineItems }: Category): number {
	return sum(lineItems.map(({ spentCents }) => spentCents));
}

export function sum(amounts: Array<number>): number {
	return amounts.reduce((total, amount) => total + amount, 0);
}
