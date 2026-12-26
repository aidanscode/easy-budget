import { DurableObject } from "cloudflare:workers";
import type { Budget, Income, LineItem, Transaction } from "../shared/budget.ts";
import { CATEGORIES, INCOME, seedTransactions } from "./seed.ts";

export const DEMO_LIFETIME_MS = 60 * 60 * 1000;

/** One visitor's budget, in its own SQLite database. Wipes itself after an hour. */
export class BudgetDemo extends DurableObject {
	/** @param today The visitor's local date, as YYYY-MM-DD. */
	async create(today: string): Promise<void> {
		const { sql, kv } = this.ctx.storage;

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

		for (const { name, amountCents } of INCOME) {
			sql.exec("INSERT INTO income (name, amount_cents) VALUES (?, ?)", name, amountCents);
		}
		for (const { name, lineItems } of CATEGORIES) {
			const category = sql
				.exec<{ id: number }>("INSERT INTO categories (name) VALUES (?) RETURNING id", name)
				.one();
			for (const lineItem of lineItems) {
				sql.exec(
					"INSERT INTO line_items (category_id, name, planned_cents) VALUES (?, ?, ?)",
					category.id,
					lineItem.name,
					lineItem.plannedCents,
				);
			}
		}
		for (const { lineItem, date, description, amountCents } of seedTransactions(today)) {
			sql.exec(
				`INSERT INTO transactions (line_item_id, date, description, amount_cents)
				VALUES ((SELECT id FROM line_items WHERE name = ?), ?, ?, ?)`,
				lineItem,
				date,
				description,
				amountCents,
			);
		}

		const expiresAt = Date.now() + DEMO_LIFETIME_MS;
		kv.put("month", today.slice(0, 7));
		kv.put("expiresAt", expiresAt);
		await this.ctx.storage.setAlarm(expiresAt);
	}

	/** Returns null if this demo was never created or has expired. */
	read(): Budget | null {
		const { sql, kv } = this.ctx.storage;

		// Any well-formed ID reaches an object, so an old cookie lands on an empty one.
		const month = kv.get<string>("month");
		const expiresInMs = (kv.get<number>("expiresAt") ?? 0) - Date.now();
		if (month === undefined || expiresInMs <= 0) {
			return null;
		}

		const income = sql
			.exec<Row<Income>>("SELECT id, name, amount_cents AS amountCents FROM income ORDER BY id")
			.toArray();
		const categories = sql
			.exec<{ id: number; name: string }>("SELECT id, name FROM categories ORDER BY id")
			.toArray();
		const lineItems = sql
			.exec<Row<LineItem & { categoryId: number }>>(
				`SELECT
					line_items.id,
					line_items.category_id AS categoryId,
					line_items.name,
					line_items.planned_cents AS plannedCents,
					COALESCE(SUM(transactions.amount_cents), 0) AS spentCents
				FROM line_items
				LEFT JOIN transactions ON transactions.line_item_id = line_items.id
				GROUP BY line_items.id
				ORDER BY line_items.id`,
			)
			.toArray();
		const transactions = sql
			.exec<Row<Transaction>>(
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

		return {
			month,
			expiresInMs,
			income,
			categories: categories.map((category) => ({
				...category,
				lineItems: lineItems
					.filter(({ categoryId }) => categoryId === category.id)
					.map(({ categoryId: _, ...lineItem }) => lineItem),
			})),
			transactions,
		};
	}

	/** Deletes everything, including the pending alarm. */
	async wipe(): Promise<void> {
		await this.ctx.storage.deleteAll();
	}

	override async alarm(): Promise<void> {
		await this.wipe();
	}
}

/** Lets an interface be used as a SQL row type, which needs an index signature. */
type Row<T> = { [K in keyof T]: T[K] & SqlStorageValue };
