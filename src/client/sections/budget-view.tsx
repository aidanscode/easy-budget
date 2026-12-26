import { Meter, MeterIndicator, MeterTrack } from "@ui-sdk/react/meter";
import type { Budget, Category, LineItem } from "../../shared/budget.ts";
import { Card } from "../components/card.tsx";
import { categoryColors } from "../lib/category-color.ts";
import { formatCents, sum } from "../lib/format.ts";

const planned = ({ lineItems }: Category) => sum(lineItems.map(({ plannedCents }) => plannedCents));

export function BudgetView({ budget: { income, categories } }: { budget: Budget }) {
	const incomeCents = sum(income.map(({ amountCents }) => amountCents));
	const plannedCents = sum(categories.map(planned));
	const colors = categoryColors(categories);
	const unplannedCents = incomeCents - plannedCents;

	return (
		<div className="space-y-4">
			<Card title="Income" summary={formatCents(incomeCents)}>
				<ul className="px-5">
					{income.map(({ id, name, amountCents }) => (
						<li key={id} className="flex justify-between gap-4 py-2 text-sm">
							<span>{name}</span>
							<span className="tabular-nums">{formatCents(amountCents)}</span>
						</li>
					))}
				</ul>
				{/* How the income is split between categories. The cards below give the numbers. */}
				<div
					aria-hidden="true"
					className="mx-5 mt-2 mb-4 flex h-2.5 gap-0.5 overflow-hidden rounded-full bg-track"
				>
					{categories.map((category) => (
						<div
							key={category.id}
							title={category.name}
							className={colors.get(category.id)}
							style={{ flexGrow: planned(category) }}
						/>
					))}
					<div style={{ flexGrow: Math.max(unplannedCents, 0) }} />
				</div>
				<p className="flex justify-between gap-4 rounded-b-2xl border-t border-line bg-sunken px-5 py-3 text-sm font-medium">
					<span>{unplannedCents < 0 ? "Planned more than you earn" : "Left to plan"}</span>
					<span className={`tabular-nums ${unplannedCents < 0 ? "text-danger" : "text-accent"}`}>
						{formatCents(Math.abs(unplannedCents))}
					</span>
				</p>
			</Card>
			{categories.map((category) => (
				<CategoryCard key={category.id} category={category} color={colors.get(category.id) ?? ""} />
			))}
		</div>
	);
}

function CategoryCard({ category, color }: { category: Category; color: string }) {
	const { name, lineItems } = category;
	const plannedCents = planned(category);
	const spentCents = sum(lineItems.map((lineItem) => lineItem.spentCents));

	return (
		<Card
			title={name}
			color={color}
			summary={`${formatCents(spentCents)} of ${formatCents(plannedCents)}`}
		>
			<ul className="px-5 pb-3">
				{lineItems.map((lineItem) => (
					<LineItemRow key={lineItem.id} lineItem={lineItem} color={color} />
				))}
			</ul>
		</Card>
	);
}

function LineItemRow({ lineItem, color }: { lineItem: LineItem; color: string }) {
	const { name, plannedCents, spentCents } = lineItem;
	const leftCents = plannedCents - spentCents;
	const over = leftCents < 0;

	return (
		<li className="py-2 text-sm">
			<div className="flex justify-between gap-4">
				<span>{name}</span>
				<span className={`font-medium tabular-nums ${over ? "text-danger" : ""}`}>
					{formatCents(Math.abs(leftCents))} {over ? "over" : "left"}
				</span>
			</div>
			<div className="mt-1.5 flex items-center gap-4">
				<Meter
					aria-label={`${name} spent`}
					value={spentCents}
					max={plannedCents}
					format={(cents: number) => `${formatCents(cents)} of ${formatCents(plannedCents)}`}
					className="flex-1"
				>
					<MeterTrack className="h-1.5 overflow-hidden rounded-full bg-track">
						<MeterIndicator className={`h-full rounded-full ${over ? "bg-danger" : color}`} />
					</MeterTrack>
				</Meter>
				<span aria-hidden="true" className="w-36 text-right text-xs text-muted tabular-nums">
					{formatCents(spentCents)} of {formatCents(plannedCents)}
				</span>
			</div>
		</li>
	);
}
