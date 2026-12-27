import type { Category, Income, IsoDate, LineItem, Transaction } from "../../shared/budget.ts";

export type NewIncome = {
	name: string;
	amountCents: number;
};

export type NewLineItem = {
	name: string;
	plannedCents: number;
};

export type NewCategory = {
	name: string;
	lineItems: Array<NewLineItem>;
};

export type NewTransaction = {
	lineItemId: number;
	date: IsoDate;
	description: string;
	amountCents: number;
};

export function createTables(sql: SqlStorage): void {
	sql.exec(`
		CREATE TABLE income (
			id INTEGER PRIMARY KEY,
			name TEXT NOT NULL,
			amount_cents INTEGER NOT NULL
		);
		CREATE TABLE categories (
			id INTEGER PRIMARY KEY,
			name TEXT NOT NULL
		);
		CREATE TABLE line_items (
			id INTEGER PRIMARY KEY,
			category_id INTEGER NOT NULL REFERENCES categories (id),
			name TEXT NOT NULL,
			planned_cents INTEGER NOT NULL
		);
		CREATE TABLE transactions (
			id INTEGER PRIMARY KEY,
			line_item_id INTEGER NOT NULL REFERENCES line_items (id),
			date TEXT NOT NULL,
			description TEXT NOT NULL,
			amount_cents INTEGER NOT NULL
		);
	`);
}

export function insertIncome(sql: SqlStorage, { name, amountCents }: NewIncome): void {
	sql.exec("INSERT INTO income (name, amount_cents) VALUES (?, ?)", name, amountCents);
}

export function insertCategory(sql: SqlStorage, { name, lineItems }: NewCategory): void {
	const { id } = sql
		.exec<{ id: number }>("INSERT INTO categories (name) VALUES (?) RETURNING id", name)
		.one();
	for (const lineItem of lineItems) {
		insertLineItem(sql, id, lineItem);
	}
}

export function insertLineItem(
	sql: SqlStorage,
	categoryId: number,
	{ name, plannedCents }: NewLineItem,
): number {
	return sql
		.exec<{ id: number }>(
			"INSERT INTO line_items (category_id, name, planned_cents) VALUES (?, ?, ?) RETURNING id",
			categoryId,
			name,
			plannedCents,
		)
		.one().id;
}

export function selectLineItemId(sql: SqlStorage, name: string): number {
	return sql.exec<{ id: number }>("SELECT id FROM line_items WHERE name = ?", name).one().id;
}

export function insertTransaction(
	sql: SqlStorage,
	{ lineItemId, date, description, amountCents }: NewTransaction,
): void {
	sql.exec(
		"INSERT INTO transactions (line_item_id, date, description, amount_cents) VALUES (?, ?, ?, ?)",
		lineItemId,
		date,
		description,
		amountCents,
	);
}

export function selectIncome(sql: SqlStorage): Array<Income> {
	return sql
		.exec<Income>("SELECT id, name, amount_cents AS amountCents FROM income ORDER BY id")
		.toArray();
}

export function selectCategories(sql: SqlStorage): Array<Category> {
	return sql
		.exec<{ id: number; name: string }>("SELECT id, name FROM categories ORDER BY id")
		.toArray()
		.map((category) => ({ ...category, lineItems: selectLineItems(sql, category.id) }));
}

function selectLineItems(sql: SqlStorage, categoryId: number): Array<LineItem> {
	return sql
		.exec<LineItem>(
			`SELECT
				line_items.id,
				line_items.name,
				line_items.planned_cents AS plannedCents,
				COALESCE(SUM(transactions.amount_cents), 0) AS spentCents
			FROM line_items
			LEFT JOIN transactions ON transactions.line_item_id = line_items.id
			WHERE line_items.category_id = ?
			GROUP BY line_items.id
			ORDER BY line_items.id`,
			categoryId,
		)
		.toArray();
}

export function selectTransactionsNewestFirst(sql: SqlStorage): Array<Transaction> {
	return sql
		.exec<Transaction>(
			`SELECT
				transactions.id,
				transactions.date,
				transactions.description,
				transactions.amount_cents AS amountCents,
				line_items.name AS lineItemName,
				line_items.category_id AS categoryId
			FROM transactions
			JOIN line_items ON line_items.id = transactions.line_item_id
			ORDER BY transactions.date DESC, transactions.id DESC`,
		)
		.toArray();
}
