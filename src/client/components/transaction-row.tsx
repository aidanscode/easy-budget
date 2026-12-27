import type { Transaction } from "../../shared/budget.ts";
import { formatDay } from "../lib/dates.ts";
import { formatCents } from "../lib/money.ts";
import { CategoryDot } from "./category-dot.tsx";

export function TransactionRow({ transaction }: { transaction: Transaction }) {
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
