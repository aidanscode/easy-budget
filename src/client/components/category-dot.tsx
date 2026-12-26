import { getCategoryColorClass } from "../lib/category-color.ts";

export function CategoryDot({ categoryId }: { categoryId: number }) {
	return (
		<span
			aria-hidden="true"
			className={`size-2.5 shrink-0 rounded-full ${getCategoryColorClass(categoryId)}`}
		/>
	);
}
