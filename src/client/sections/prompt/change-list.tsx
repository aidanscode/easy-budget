import type { Change, Entry } from "../../../shared/prompt.ts";
import { formatDay } from "../../lib/dates.ts";
import { formatCents } from "../../lib/money.ts";

const CHANGE_LABELS = { added: "Added", updated: "Updated", removed: "Removed" };

export function ChangeList({ changes }: { changes: Array<Change> }) {
	return (
		<ul className="divide-y divide-line">
			{changes.map((change, index) => (
				<ChangeRow key={index} change={change} />
			))}
		</ul>
	);
}

function ChangeRow({ change }: { change: Change }) {
	const before = change.type === "added" ? change.after : change.before;
	const after = change.type === "removed" ? change.before : change.after;

	return (
		<li className="py-2.5 text-sm">
			<div className="flex justify-between gap-4">
				<span>
					<span className="text-muted">{CHANGE_LABELS[change.type]}</span>{" "}
					<span className="font-medium">{formatTransition(before.name, after.name)}</span>
				</span>
				<span className="text-right font-medium tabular-nums">
					{formatTransition(formatCents(before.amountCents), formatCents(after.amountCents))}
				</span>
			</div>
			<div className="mt-0.5 flex justify-between gap-4 text-xs text-muted">
				<span>{formatTransition(before.parentName, after.parentName)}</span>
				<span>{formatTransition(formatEntryDate(before), formatEntryDate(after))}</span>
			</div>
		</li>
	);
}

function formatTransition(before: string, after: string): string {
	return before === after ? after : `${before} → ${after}`;
}

function formatEntryDate({ date }: Entry): string {
	return date === null ? "" : formatDay(date);
}
