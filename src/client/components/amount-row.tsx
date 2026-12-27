import { formatCents } from "../lib/money.ts";

type AmountRowProps = {
	name: string;
	amountCents: number;
};

export function AmountRow({ name, amountCents }: AmountRowProps) {
	return (
		<li className="flex justify-between gap-4 py-2 text-sm">
			<span>{name}</span>
			<span className="tabular-nums">{formatCents(amountCents)}</span>
		</li>
	);
}
