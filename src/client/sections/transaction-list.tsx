import type { Transaction } from "../../shared/budget.ts";
import { Card } from "../components/card.tsx";
import { CategoryDot } from "../components/category-dot.tsx";
import { formatDay } from "../lib/dates.ts";
import { formatCents } from "../lib/money.ts";

export function TransactionList({ transactions }: { transactions: Array<Transaction> }) {
	return (
		<Card title="Recent transactions">
			<ul className="divide-y divide-line px-5 pb-2">
				{transactions.map((transaction) => (
					<TransactionRow key={transaction.id} transaction={transaction} />
				))}
			</ul>
		</Card>
	);
}

function TransactionRow({ transaction }: { transaction: Transaction }) {
	const { date, description, amountCents, lineItemName, categoryId } = transaction;

	return (
		<li className="py-3 text-sm">
			<div className="flex justify-between gap-4">
				<span>{description}</span>
				<span className="font-medium tabular-nums">{formatCents(amountCents)}</span>
			</div>
			<div className="mt-1 flex justify-between gap-4 text-xs text-muted">
				<span className="flex items-center gap-1.5">
					<CategoryDot categoryId={categoryId} />
					{lineItemName}
				</span>
				<time dateTime={date}>{formatDay(date)}</time>
			</div>
		</li>
	);
}
