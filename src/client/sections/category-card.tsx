import { Meter, MeterIndicator, MeterTrack } from "@ui-sdk/react/meter";
import type { Category, LineItem } from "../../shared/budget.ts";
import { Card } from "../components/card.tsx";
import { CategoryDot } from "../components/category-dot.tsx";
import { getCategoryColorClass } from "../lib/category-color.ts";
import { formatCents, sumPlanned, sumSpent } from "../lib/money.ts";

export function CategoryCard({ category }: { category: Category }) {
	const { id, name, lineItems } = category;

	return (
		<Card
			icon={<CategoryDot categoryId={id} />}
			title={name}
			summary={formatSpending(sumSpent(category), sumPlanned(category))}
		>
			<ul className="px-5 pb-3">
				{lineItems.map((lineItem) => (
					<LineItemRow
						key={lineItem.id}
						lineItem={lineItem}
						colorClass={getCategoryColorClass(id)}
					/>
				))}
			</ul>
		</Card>
	);
}

type LineItemRowProps = {
	lineItem: LineItem;
	colorClass: string;
};

function LineItemRow({ lineItem, colorClass }: LineItemRowProps) {
	const { name, plannedCents, spentCents } = lineItem;
	const isOverspent = spentCents > plannedCents;
	const spending = formatSpending(spentCents, plannedCents);

	return (
		<li className="py-2 text-sm">
			<div className="flex justify-between gap-4">
				<span>{name}</span>
				<span className={`font-medium tabular-nums ${isOverspent ? "text-danger" : ""}`}>
					{formatBalance(plannedCents - spentCents)}
				</span>
			</div>
			<div className="mt-1.5 flex items-center gap-4">
				<Meter
					aria-label={`${name} spent`}
					value={spentCents}
					max={plannedCents}
					format={() => spending}
					className="flex-1"
				>
					<MeterTrack className="h-1.5 overflow-hidden rounded-full bg-track">
						<MeterIndicator
							className={`h-full rounded-full ${isOverspent ? "bg-danger" : colorClass}`}
						/>
					</MeterTrack>
				</Meter>
				<span aria-hidden="true" className="w-36 text-right text-xs text-muted tabular-nums">
					{spending}
				</span>
			</div>
		</li>
	);
}

function formatSpending(spentCents: number, plannedCents: number): string {
	return `${formatCents(spentCents)} of ${formatCents(plannedCents)}`;
}

function formatBalance(balanceCents: number): string {
	return balanceCents < 0
		? `${formatCents(-balanceCents)} over`
		: `${formatCents(balanceCents)} left`;
}
