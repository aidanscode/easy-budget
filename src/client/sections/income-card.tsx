import type { Category, Income } from "../../shared/budget.ts";
import { Card } from "../components/card.tsx";
import { getCategoryColorClass } from "../lib/category-color.ts";
import { formatCents, sum, sumIncome, sumPlanned } from "../lib/money.ts";

type IncomeCardProps = {
	income: Array<Income>;
	categories: Array<Category>;
};

export function IncomeCard({ income, categories }: IncomeCardProps) {
	const incomeCents = sumIncome(income);
	const unplannedCents = incomeCents - sum(categories.map(sumPlanned));

	return (
		<Card title="Income" summary={formatCents(incomeCents)}>
			<ul className="px-5">
				{income.map(({ id, name, amountCents }) => (
					<li key={id} className="flex justify-between gap-4 py-2 text-sm">
						<span>{name}</span>
						<span className="tabular-nums">{formatCents(amountCents)}</span>
					</li>
				))}
			</ul>
			<AllocationBar categories={categories} unplannedCents={unplannedCents} />
			<UnplannedFooter unplannedCents={unplannedCents} />
		</Card>
	);
}

type AllocationBarProps = {
	categories: Array<Category>;
	unplannedCents: number;
};

function AllocationBar({ categories, unplannedCents }: AllocationBarProps) {
	return (
		<div
			aria-hidden="true"
			className="mx-5 mt-2 mb-4 flex h-2.5 gap-0.5 overflow-hidden rounded-full bg-track"
		>
			{categories.map((category) => (
				<div
					key={category.id}
					title={category.name}
					className={getCategoryColorClass(category.id)}
					style={{ flexGrow: sumPlanned(category) }}
				/>
			))}
			<div style={{ flexGrow: Math.max(unplannedCents, 0) }} />
		</div>
	);
}

function UnplannedFooter({ unplannedCents }: { unplannedCents: number }) {
	const isOverplanned = unplannedCents < 0;

	return (
		<p className="flex justify-between gap-4 rounded-b-2xl border-t border-line bg-sunken px-5 py-3 text-sm font-medium">
			<span>{isOverplanned ? "Planned more than you earn" : "Left to plan"}</span>
			<span className={`tabular-nums ${isOverplanned ? "text-danger" : "text-accent"}`}>
				{formatCents(Math.abs(unplannedCents))}
			</span>
		</p>
	);
}
