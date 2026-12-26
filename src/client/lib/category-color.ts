import type { Category } from "../../shared/budget.ts";

const COLORS = [
	"bg-category-1",
	"bg-category-2",
	"bg-category-3",
	"bg-category-4",
	"bg-category-5",
];

/** Background class for each category, by ID. Colors repeat after the fifth. */
export const categoryColors = (categories: Array<Category>) =>
	new Map(categories.map(({ id }, index) => [id, COLORS[index % COLORS.length] ?? ""]));
