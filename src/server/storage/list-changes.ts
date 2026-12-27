import type { Budget } from "../../shared/budget.ts";
import type { Change, Entry } from "../../shared/prompt.ts";
import { formatEntityId } from "../lib/entity-ids.ts";

type EntriesById = Map<string, Entry>;

export function listChanges(before: Budget, after: Budget): Array<Change> {
	const entriesBefore = collectEntries(before);
	const entriesAfter = collectEntries(after);
	const ids = new Set([...entriesBefore.keys(), ...entriesAfter.keys()]);

	return [...ids].flatMap(
		(id) => describeChange(entriesBefore.get(id), entriesAfter.get(id)) ?? [],
	);
}

function describeChange(before: Entry | undefined, after: Entry | undefined): Change | null {
	if (before && after) {
		return isSameEntry(before, after) ? null : { type: "updated", before, after };
	}
	if (after) {
		return { type: "added", after };
	}
	return before ? { type: "removed", before } : null;
}

function isSameEntry(before: Entry, after: Entry): boolean {
	return (
		before.name === after.name &&
		before.parentName === after.parentName &&
		before.amountCents === after.amountCents &&
		before.date === after.date
	);
}

function collectEntries({ income, categories, transactions }: Budget): EntriesById {
	const entries: EntriesById = new Map();

	for (const { id, name, amountCents } of income) {
		const entry = { name, parentName: "Income", amountCents, date: null };
		entries.set(formatEntityId("income", id), entry);
	}
	for (const category of categories) {
		for (const { id, name, plannedCents } of category.lineItems) {
			const entry = {
				name,
				parentName: category.name,
				amountCents: plannedCents,
				date: null,
			};
			entries.set(formatEntityId("lineItem", id), entry);
		}
	}
	for (const { id, description, lineItemName, amountCents, date } of transactions) {
		const entry = { name: description, parentName: lineItemName, amountCents, date };
		entries.set(formatEntityId("transaction", id), entry);
	}

	return entries;
}
