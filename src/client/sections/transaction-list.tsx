import type { Budget } from "../../shared/budget.ts";
import { Card, Dot } from "../components/card.tsx";
import { categoryColors } from "../lib/category-color.ts";
import { formatCents, formatDay } from "../lib/format.ts";

export function TransactionList({ budget: { transactions, categories } }: { budget: Budget }) {
	const colors = categoryColors(categories);

	return (
		<Card title="Recent transactions">
			<ul className="divide-y divide-line px-5 pb-2">
				{transactions.map(({ id, date, description, amountCents, lineItemName, categoryId }) => (
					<li key={id} className="py-3 text-sm">
						<div className="flex justify-between gap-4">
							<span>{description}</span>
							<span className="font-medium tabular-nums">{formatCents(amountCents)}</span>
						</div>
						<div className="mt-1 flex justify-between gap-4 text-xs text-muted">
							<span className="flex items-center gap-1.5">
								<Dot color={colors.get(categoryId) ?? ""} />
								{lineItemName}
							</span>
							<time dateTime={date}>{formatDay(date)}</time>
						</div>
					</li>
				))}
			</ul>
		</Card>
	);
}
