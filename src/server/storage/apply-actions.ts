import type { Answer, EntityId } from "../../shared/prompt.ts";
import { formatEntityId, parseEntityId } from "../lib/entity-ids.ts";
import { ActionError } from "./action-error.ts";
import type { Action, ActionOf } from "./actions.ts";
import { insertIncome, insertLineItem, insertTransaction } from "./budget-tables.ts";
import {
	deleteEntity,
	hasEntity,
	hasTransactions,
	moveLineItem,
	moveTransaction,
	selectAmount,
	selectLineItemIds,
	updateAmount,
	updateName,
	updateTransactionDate,
} from "./entity-tables.ts";

type AmountChange = ActionOf<"change_each">["change"];

/** Applies the actions in order and returns what they ask to show. Throws on the first bad one. */
export function applyActions(sql: SqlStorage, actions: Array<Action>): Array<Answer> {
	const applier = new ActionApplier(sql);
	for (const action of actions) {
		applier.apply(action);
	}
	return applier.answers;
}

class ActionApplier {
	readonly answers: Array<Answer> = [];
	readonly #sql: SqlStorage;
	readonly #newLineItems = new Map<string, EntityId>();

	constructor(sql: SqlStorage) {
		this.#sql = sql;
	}

	apply(action: Action): void {
		switch (action.type) {
			case "add_transaction":
				return this.#addTransaction(action);
			case "add_income":
				return this.#addIncome(action);
			case "add_line_item":
				return this.#addLineItem(action);
			case "change_each":
				return this.#changeEach(action);
			case "split_total":
				return this.#splitTotal(action);
			case "edit_details":
				return this.#editDetails(action);
			case "remove":
				return this.#remove(action);
			case "show":
				return this.#show(action);
			case "cannot_do":
				throw new ActionError(action.reason, "The agent couldn't do it");
		}
	}

	#addTransaction({ description, amount, lineItem, date }: ActionOf<"add_transaction">): void {
		insertTransaction(this.#sql, {
			lineItemId: this.#findRowId(lineItem, "lineItem"),
			description,
			amountCents: toCents(amount),
			date,
		});
	}

	#addIncome({ name, amount }: ActionOf<"add_income">): void {
		insertIncome(this.#sql, { name, amountCents: toCents(amount) });
	}

	#addLineItem({ label, name, category, amount }: ActionOf<"add_line_item">): void {
		const categoryId = this.#findRowId(category, "category");
		const id = insertLineItem(this.#sql, categoryId, { name, plannedCents: toCents(amount) });
		this.#newLineItems.set(label, { kind: "lineItem", id });
	}

	#changeEach({ ids, change, amount }: ActionOf<"change_each">): void {
		for (const id of ids) {
			this.#divideChange([id], change, toCents(amount));
		}
	}

	#splitTotal({ ids, change, amount }: ActionOf<"split_total">): void {
		this.#divideChange(ids, change, toCents(amount));
	}

	/** A category's amount is the total of its line items, so they share any change to it. */
	#divideChange(ids: Array<string>, change: AmountChange, totalCents: number): void {
		const targets = this.#expandCategories(ids);
		if (targets.length === 0) {
			throw new ActionError("invalid", `${ids.join(", ")} has no line items to change`);
		}

		const shares = splitCents(totalCents, targets.length);
		for (const [index, target] of targets.entries()) {
			this.#changeAmount(target, change, shares[index]);
		}
	}

	#expandCategories(ids: Array<string>): Array<EntityId> {
		const expanded = ids.flatMap((id) => {
			const entity = this.#findEntity(id);
			return entity.kind === "category" ? this.#listLineItems(entity.id) : [entity];
		});
		const uniqueById = new Map(
			expanded.map((entity) => [formatEntityId(entity.kind, entity.id), entity]),
		);
		return [...uniqueById.values()];
	}

	#listLineItems(categoryId: number): Array<EntityId> {
		return selectLineItemIds(this.#sql, categoryId).map((id) => ({ kind: "lineItem", id }));
	}

	#changeAmount({ kind, id }: EntityId, change: AmountChange, cents: number): void {
		if (kind === "category") {
			throw new ActionError("invalid", "Categories don't have their own amount");
		}

		const newCents = calculateAmount(selectAmount(this.#sql, { kind, id }), change, cents);
		if (newCents < 0) {
			throw new ActionError("belowZero", `${formatEntityId(kind, id)} would go below zero`);
		}
		updateAmount(this.#sql, { kind, id }, newCents);
	}

	/** Skips details that don't apply, because the model sometimes fills in extra ones. */
	#editDetails({ id, name, date, lineItem, category }: ActionOf<"edit_details">): void {
		const entity = this.#findEntity(id);
		if (name !== undefined) {
			updateName(this.#sql, entity, name);
		}
		if (entity.kind === "transaction" && date !== undefined) {
			updateTransactionDate(this.#sql, entity.id, date);
		}
		if (entity.kind === "transaction" && lineItem !== undefined) {
			moveTransaction(this.#sql, entity.id, this.#findRowId(lineItem, "lineItem"));
		}
		if (entity.kind === "lineItem" && category !== undefined) {
			moveLineItem(this.#sql, entity.id, this.#findRowId(category, "category"));
		}
	}

	#remove({ id }: ActionOf<"remove">): void {
		const entity = this.#findEntity(id);
		if (entity.kind === "category") {
			throw new ActionError("unsupported", "Categories can't be removed");
		}
		if (entity.kind === "lineItem" && hasTransactions(this.#sql, entity.id)) {
			throw new ActionError("lineItemInUse", `${id} has transactions`);
		}
		deleteEntity(this.#sql, entity);
	}

	#show({ ids }: ActionOf<"show">): void {
		this.answers.push(...ids.map((id) => this.#findAnswer(id)));
	}

	#findAnswer(id: string): Answer {
		switch (id) {
			case "summary":
				return { kind: "summary" };
			case "all_income":
				return { kind: "allIncome" };
			default:
				return this.#findEntity(id);
		}
	}

	#findRowId(entityId: string, expectedKind: EntityId["kind"]): number {
		const { kind, id } = this.#findEntity(entityId);
		if (kind !== expectedKind) {
			throw new ActionError("invalid", `Expected ${entityId} to be a ${expectedKind}`);
		}
		return id;
	}

	#findEntity(entityId: string): EntityId {
		const entity = this.#newLineItems.get(entityId) ?? parseEntityId(entityId);
		if (!entity || !hasEntity(this.#sql, entity)) {
			throw new ActionError("invalid", `${entityId} doesn't exist`);
		}
		return entity;
	}
}

function toCents(dollars: number): number {
	return Math.round(dollars * 100);
}

function splitCents(totalCents: number, shareCount: number): Array<number> {
	const baseShare = Math.floor(totalCents / shareCount);
	const leftoverCents = totalCents % shareCount;
	return Array.from({ length: shareCount }, (_, index) =>
		index < leftoverCents ? baseShare + 1 : baseShare,
	);
}

function calculateAmount(currentCents: number, change: AmountChange, cents: number): number {
	switch (change) {
		case "set":
			return cents;
		case "increase":
			return currentCents + cents;
		case "decrease":
			return currentCents - cents;
	}
}
