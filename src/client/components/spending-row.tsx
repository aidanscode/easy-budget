import { Meter, MeterIndicator, MeterTrack } from "@ui-sdk/react/meter";
import { formatCents, formatSpending } from "../lib/money.ts";

type SpendingRowProps = {
	name: string;
	plannedCents: number;
	spentCents: number;
	colorClass: string;
};

export function SpendingRow({ name, plannedCents, spentCents, colorClass }: SpendingRowProps) {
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

function formatBalance(balanceCents: number): string {
	return balanceCents < 0
		? `${formatCents(-balanceCents)} over`
		: `${formatCents(balanceCents)} left`;
}
