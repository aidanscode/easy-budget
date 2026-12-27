import type { Transaction } from "../../shared/budget.ts";
import { Card } from "../components/card.tsx";
import { TransactionRow } from "../components/transaction-row.tsx";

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
