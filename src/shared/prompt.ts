import type { Budget, IsoDate } from "./budget.ts";

export type EntityId = {
	kind: "category" | "income" | "lineItem" | "transaction";
	id: number;
};

export type Answer = EntityId | { kind: "summary" | "allIncome" };

export type Entry = {
	name: string;
	// What the entry belongs to, e.g. a transaction's line item.
	parentName: string;
	amountCents: number;
	date: IsoDate | null;
};

export type Change =
	| { type: "added"; after: Entry }
	| { type: "updated"; before: Entry; after: Entry }
	| { type: "removed"; before: Entry };

export type FailureReason =
	| "unclear"
	| "unsupported"
	| "invalid"
	| "belowZero"
	| "lineItemInUse"
	| "aiLimitReached"
	| "aiUnavailable";

export type Failure = { status: "failed"; reason: FailureReason };

export type AiStatus = { isAvailable: boolean };

export type PromptResult =
	| { status: "done"; budget: Budget; changes: Array<Change>; answers: Array<Answer> }
	| Failure;
