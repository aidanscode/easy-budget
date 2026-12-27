import type { Budget, Category, Income, LineItem, Transaction } from "../../shared/budget.ts";
import { formatEntityId } from "../lib/entity-ids.ts";

export const LOOKUP_NAMES = ["get_budget", "get_transactions"] as const;

type LookupName = (typeof LOOKUP_NAMES)[number];

const NEARLY_USED_UP_RATIO = 0.8;

/** Returns an outline rather than JSON, which uses more of the AI quota. */
export function runLookups(names: Array<LookupName>, budget: Budget): string {
	return names.map((name) => runLookup(name, budget)).join("\n\n");
}

function runLookup(name: LookupName, { income, categories, transactions }: Budget): string {
	switch (name) {
		case "get_budget":
			return [
				"# Budget",
				"Income:",
				...income.map(describeIncome),
				...categories.map(describeCategory),
			].join("\n");
		case "get_transactions":
			return ["# Transactions, newest first", ...transactions.map(describeTransaction)].join("\n");
	}
}

function describeIncome({ id, name, amountCents }: Income): string {
	return `- ${name} (${formatEntityId("income", id)}): ${formatDollars(amountCents)}`;
}

function describeCategory({ id, name, lineItems }: Category): string {
	const plannedCents = sum(lineItems.map((lineItem) => lineItem.plannedCents));
	const spentCents = sum(lineItems.map((lineItem) => lineItem.spentCents));
	return [
		`Category ${name} (${formatEntityId("category", id)}): ${describeSpending(plannedCents, spentCents)}`,
		...lineItems.map(describeLineItem),
	].join("\n");
}

function describeLineItem({ id, name, plannedCents, spentCents }: LineItem): string {
	const spending = describeSpending(plannedCents, spentCents);
	const status = describeStatus(plannedCents, spentCents);
	return `- ${name} (${formatEntityId("lineItem", id)}): ${spending}${status}`;
}

function describeSpending(plannedCents: number, spentCents: number): string {
	const percent = plannedCents > 0 ? ` (${Math.round((spentCents / plannedCents) * 100)}%)` : "";
	const spent = `${formatDollars(spentCents)}${percent}`;
	const left = formatDollars(plannedCents - spentCents);
	return `planned ${formatDollars(plannedCents)}, spent ${spent}, left ${left}`;
}

function describeStatus(plannedCents: number, spentCents: number): string {
	if (spentCents > plannedCents) {
		return " OVER";
	}
	if (spentCents === 0) {
		return " UNTOUCHED";
	}
	return spentCents >= plannedCents * NEARLY_USED_UP_RATIO ? " NEARLY USED UP" : "";
}

function describeTransaction(transaction: Transaction): string {
	const { id, date, description, amountCents, lineItemName } = transaction;
	const name = `${description} (${formatEntityId("transaction", id)})`;
	return `- ${date} ${name}: ${formatDollars(amountCents)} from ${lineItemName}`;
}

function formatDollars(cents: number): string {
	const sign = cents < 0 ? "-" : "";
	const dollars = (Math.abs(cents) / 100).toFixed(2).replace(/\.00$/, "");
	return `${sign}$${dollars}`;
}

function sum(amounts: Array<number>): number {
	return amounts.reduce((total, amount) => total + amount, 0);
}
