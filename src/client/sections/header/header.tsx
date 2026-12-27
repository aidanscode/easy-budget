import type { IsoMonth } from "../../../shared/budget.ts";
import { Countdown } from "./countdown.tsx";
import { GitHubLink } from "./github-link.tsx";
import { ResetButton } from "./reset-button.tsx";
import { ThemeSwitch } from "./theme-switch.tsx";
import { formatMonth } from "../../lib/dates.ts";

type HeaderProps = {
	month: IsoMonth;
	expiresAt: number;
	onExpire: () => void;
	onReset: () => Promise<void>;
};

export function Header({ month, expiresAt, onExpire, onReset }: HeaderProps) {
	return (
		<header className="flex flex-wrap items-center justify-between gap-x-3 gap-y-4 pt-5 pb-7">
			<div>
				<p className="text-sm font-medium text-emerald-200">Easy Budget</p>
				<h1 className="text-2xl font-semibold tracking-tight">{formatMonth(month)}</h1>
			</div>
			<div className="flex items-center justify-between gap-3 text-sm max-sm:order-last max-sm:w-full sm:ml-auto">
				<Countdown expiresAt={expiresAt} onExpire={onExpire} />
				<ResetButton onReset={onReset} />
			</div>
			<div className="flex items-center gap-2">
				<ThemeSwitch />
				<GitHubLink />
			</div>
		</header>
	);
}
