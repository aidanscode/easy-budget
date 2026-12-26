export type IsoDate = string;
export type IsoMonth = string;

export type Income = {
	id: number;
	name: string;
	amountCents: number;
};

export type LineItem = {
	id: number;
	name: string;
	plannedCents: number;
	spentCents: number;
};

export type Category = {
	id: number;
	name: string;
	lineItems: Array<LineItem>;
};

export type Transaction = {
	id: number;
	date: IsoDate;
	description: string;
	amountCents: number;
	lineItemName: string;
	categoryId: number;
};

export type Budget = {
	month: IsoMonth;
	// A duration, not a timestamp, because the visitor's clock may be wrong.
	expiresInMs: number;
	income: Array<Income>;
	categories: Array<Category>;
	transactions: Array<Transaction>;
};
