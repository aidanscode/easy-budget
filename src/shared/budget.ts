// Shapes shared by the Worker and the UI. All amounts are whole cents.

export interface Income {
	id: number;
	name: string;
	amountCents: number;
}

export interface LineItem {
	id: number;
	name: string;
	plannedCents: number;
	spentCents: number;
}

export interface Category {
	id: number;
	name: string;
	lineItems: Array<LineItem>;
}

export interface Transaction {
	id: number;
	/** YYYY-MM-DD */
	date: string;
	description: string;
	amountCents: number;
	lineItemName: string;
	categoryId: number;
}

export interface Budget {
	/** YYYY-MM */
	month: string;
	/** Time left before the demo is wiped. Relative, so the visitor's clock can be wrong. */
	expiresInMs: number;
	income: Array<Income>;
	categories: Array<Category>;
	/** Newest first. */
	transactions: Array<Transaction>;
}
