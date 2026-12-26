import { DurableObject } from "cloudflare:workers";
import type { Budget, IsoDate, IsoMonth } from "../../shared/budget.ts";
import {
	createTables,
	insertCategory,
	insertIncome,
	insertTransaction,
	selectCategories,
	selectIncome,
	selectTransactionsNewestFirst,
} from "./budget-tables.ts";
import { getMonth } from "../lib/dates.ts";
import { buildSeedTransactions, SEED_CATEGORIES, SEED_INCOME } from "./seed.ts";

export const DEMO_LIFETIME_MS = 60 * 60 * 1000;

export class BudgetDemo extends DurableObject {
	readonly #sql = this.ctx.storage.sql;
	readonly #kv = this.ctx.storage.kv;

	async create(today: IsoDate): Promise<void> {
		createTables(this.#sql);
		this.#insertSeedData(today);
		this.#kv.put("month", getMonth(today));
		await this.#scheduleExpiry();
	}

	readBudget(): Budget | null {
		const month = this.#kv.get<IsoMonth>("month");
		const expiresInMs = this.#getMsUntilExpiry();
		if (month === undefined || expiresInMs <= 0) {
			return null;
		}

		return {
			month,
			expiresInMs,
			income: selectIncome(this.#sql),
			categories: selectCategories(this.#sql),
			transactions: selectTransactionsNewestFirst(this.#sql),
		};
	}

	async wipe(): Promise<void> {
		await this.ctx.storage.deleteAll();
	}

	override async alarm(): Promise<void> {
		await this.wipe();
	}

	#insertSeedData(today: IsoDate): void {
		for (const income of SEED_INCOME) {
			insertIncome(this.#sql, income);
		}
		for (const category of SEED_CATEGORIES) {
			insertCategory(this.#sql, category);
		}
		for (const transaction of buildSeedTransactions(today)) {
			insertTransaction(this.#sql, transaction);
		}
	}

	async #scheduleExpiry(): Promise<void> {
		const expiresAt = Date.now() + DEMO_LIFETIME_MS;
		this.#kv.put("expiresAt", expiresAt);
		await this.ctx.storage.setAlarm(expiresAt);
	}

	#getMsUntilExpiry(): number {
		const expiresAt = this.#kv.get<number>("expiresAt") ?? 0;
		return expiresAt - Date.now();
	}
}
