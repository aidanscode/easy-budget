import { DurableObject } from "cloudflare:workers";
import type { Budget, IsoDate, IsoMonth } from "../../shared/budget.ts";
import type { PromptResult } from "../../shared/prompt.ts";
import { ActionError } from "./action-error.ts";
import type { Action } from "./actions.ts";
import { applyActions } from "./apply-actions.ts";
import {
	createTables,
	insertCategory,
	insertIncome,
	insertTransaction,
	selectCategories,
	selectIncome,
	selectLineItemId,
	selectTransactionsNewestFirst,
} from "./budget-tables.ts";
import { getMonth } from "../lib/dates.ts";
import { listChanges } from "./list-changes.ts";
import { buildSeedTransactions, SEED_CATEGORIES, SEED_INCOME } from "./seed.ts";
import type { Snapshot } from "./snapshot.ts";
import { restoreSnapshot, takeSnapshot } from "./snapshot.ts";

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

	/** Applies all of the actions, or none of them if any is invalid. */
	applyActions(actions: Array<Action>): PromptResult | null {
		const before = this.readBudget();
		if (!before) {
			return null;
		}

		const snapshot = takeSnapshot(this.#sql);
		try {
			const answers = this.ctx.storage.transactionSync(() => applyActions(this.#sql, actions));
			const budget = this.readBudget() ?? before;
			const changes = listChanges(before, budget);
			if (changes.length > 0) {
				this.#kv.put("undoSnapshot", snapshot);
			}
			return { status: "done", budget, changes, answers };
		} catch (error) {
			if (error instanceof ActionError) {
				console.warn(error.message);
				return { status: "failed", reason: error.reason };
			}
			throw error;
		}
	}

	undo(): Budget | null {
		const snapshot = this.#kv.get<Snapshot>("undoSnapshot");
		if (!snapshot) {
			return null;
		}

		this.ctx.storage.transactionSync(() => {
			restoreSnapshot(this.#sql, snapshot);
		});
		this.#kv.delete("undoSnapshot");
		return this.readBudget();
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
		for (const { lineItemName, ...transaction } of buildSeedTransactions(today)) {
			const lineItemId = selectLineItemId(this.#sql, lineItemName);
			insertTransaction(this.#sql, { ...transaction, lineItemId });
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
