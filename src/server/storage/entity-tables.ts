import type { IsoDate } from "../../shared/budget.ts";
import type { EntityId } from "../../shared/prompt.ts";

type EntityWithAmount = EntityId & { kind: Exclude<EntityId["kind"], "category"> };

const TABLES = {
	category: "categories",
	income: "income",
	lineItem: "line_items",
	transaction: "transactions",
};

const NAME_COLUMNS = {
	category: "name",
	income: "name",
	lineItem: "name",
	transaction: "description",
};

const AMOUNT_COLUMNS = {
	income: "amount_cents",
	lineItem: "planned_cents",
	transaction: "amount_cents",
};

export function hasEntity(sql: SqlStorage, { kind, id }: EntityId): boolean {
	return sql.exec(`SELECT id FROM ${TABLES[kind]} WHERE id = ?`, id).toArray().length > 0;
}

export function hasTransactions(sql: SqlStorage, lineItemId: number): boolean {
	return (
		sql.exec("SELECT id FROM transactions WHERE line_item_id = ? LIMIT 1", lineItemId).toArray()
			.length > 0
	);
}

export function selectLineItemIds(sql: SqlStorage, categoryId: number): Array<number> {
	return sql
		.exec<{ id: number }>("SELECT id FROM line_items WHERE category_id = ? ORDER BY id", categoryId)
		.toArray()
		.map(({ id }) => id);
}

export function selectAmount(sql: SqlStorage, { kind, id }: EntityWithAmount): number {
	return sql
		.exec<{ cents: number }>(
			`SELECT ${AMOUNT_COLUMNS[kind]} AS cents FROM ${TABLES[kind]} WHERE id = ?`,
			id,
		)
		.one().cents;
}

export function updateAmount(sql: SqlStorage, { kind, id }: EntityWithAmount, cents: number): void {
	sql.exec(`UPDATE ${TABLES[kind]} SET ${AMOUNT_COLUMNS[kind]} = ? WHERE id = ?`, cents, id);
}

export function updateName(sql: SqlStorage, { kind, id }: EntityId, name: string): void {
	sql.exec(`UPDATE ${TABLES[kind]} SET ${NAME_COLUMNS[kind]} = ? WHERE id = ?`, name, id);
}

export function updateTransactionDate(sql: SqlStorage, id: number, date: IsoDate): void {
	sql.exec("UPDATE transactions SET date = ? WHERE id = ?", date, id);
}

export function moveTransaction(sql: SqlStorage, id: number, lineItemId: number): void {
	sql.exec("UPDATE transactions SET line_item_id = ? WHERE id = ?", lineItemId, id);
}

export function moveLineItem(sql: SqlStorage, id: number, categoryId: number): void {
	sql.exec("UPDATE line_items SET category_id = ? WHERE id = ?", categoryId, id);
}

export function deleteEntity(sql: SqlStorage, { kind, id }: EntityId): void {
	sql.exec(`DELETE FROM ${TABLES[kind]} WHERE id = ?`, id);
}
