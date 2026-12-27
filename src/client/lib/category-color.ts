const COLOR_CLASSES = [
	"bg-category-1",
	"bg-category-2",
	"bg-category-3",
	"bg-category-4",
	"bg-category-5",
	"bg-category-6",
];

export function getCategoryColorClass(categoryId: number): string {
	return COLOR_CLASSES[(categoryId - 1) % COLOR_CLASSES.length];
}
