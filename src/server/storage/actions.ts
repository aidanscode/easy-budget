import { z } from "zod";

const AmountChange = z.enum(["set", "increase", "decrease"]);
const Dollars = z.number().nonnegative();
const Name = z.string().min(1);

// A plain union, because Workers AI is given this as a JSON schema and needs `anyOf`.
export const Action = z.union([
	z.object({
		type: z.literal("add_transaction"),
		description: Name,
		amount: Dollars,
		lineItem: z.string(),
		date: z.iso.date(),
	}),
	z.object({ type: z.literal("add_income"), name: Name, amount: Dollars }),
	z.object({
		type: z.literal("add_line_item"),
		label: z.string(),
		name: Name,
		category: z.string(),
		amount: Dollars,
	}),
	z.object({
		type: z.literal("change_each"),
		ids: z.array(z.string()).min(1),
		change: AmountChange,
		amount: Dollars,
	}),
	z.object({
		type: z.literal("split_total"),
		ids: z.array(z.string()).min(1),
		change: AmountChange,
		amount: Dollars,
	}),
	z.object({
		type: z.literal("edit_details"),
		id: z.string(),
		name: Name.optional(),
		date: z.iso.date().optional(),
		lineItem: z.string().optional(),
		category: z.string().optional(),
	}),
	z.object({ type: z.literal("remove"), id: z.string() }),
	z.object({ type: z.literal("show"), ids: z.array(z.string()).min(1) }),
	z.object({
		type: z.literal("cannot_do"),
		reason: z.enum(["unclear", "unsupported"]),
	}),
]);

export type Action = z.infer<typeof Action>;
export type ActionOf<Type extends Action["type"]> = Extract<Action, { type: Type }>;
