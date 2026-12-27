import type { EntityId } from "../../shared/prompt.ts";

// Row numbers repeat across tables, so the agent sees which table an ID is from.
const PREFIXES = {
	category: "cat",
	income: "income",
	lineItem: "item",
	transaction: "txn",
} as const;

const KINDS = ["category", "income", "lineItem", "transaction"] as const;

export function formatEntityId(kind: EntityId["kind"], id: number): string {
	return `${PREFIXES[kind]}_${id}`;
}

export function parseEntityId(value: string): EntityId | null {
	const [prefix, id] = value.split("_");
	const kind = KINDS.find((candidate) => PREFIXES[candidate] === prefix);
	return kind && Number.isInteger(Number(id)) ? { kind, id: Number(id) } : null;
}
