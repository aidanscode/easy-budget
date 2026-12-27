import type { Category } from "../../shared/budget.ts";
import { Card } from "../components/card.tsx";
import { CategoryDot } from "../components/category-dot.tsx";
import { SpendingRow } from "../components/spending-row.tsx";
import { getCategoryColorClass } from "../lib/category-color.ts";
import { formatSpending, sumPlanned, sumSpent } from "../lib/money.ts";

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
					<SpendingRow key={lineItem.id} {...lineItem} colorClass={getCategoryColorClass(id)} />
				))}
			</ul>
		</Card>
	);
}
