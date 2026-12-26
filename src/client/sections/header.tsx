import {
	AlertDialog,
	AlertDialogBackdrop,
	AlertDialogClose,
	AlertDialogContent,
	AlertDialogDescription,
	AlertDialogTitle,
	AlertDialogTrigger,
} from "@ui-sdk/react/alert-dialog";
import { useEffect, useState } from "react";
import { formatMonth } from "../lib/format.ts";
import { ThemeSwitch } from "../components/theme-switch.tsx";

interface HeaderProps {
	month: string;
	expiresAt: number;
	onExpire: () => void;
	onReset: () => Promise<void>;
}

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
			<ThemeSwitch />
		</header>
	);
}

function Countdown({ expiresAt, onExpire }: Pick<HeaderProps, "expiresAt" | "onExpire">) {
	const [msLeft, setMsLeft] = useState(() => expiresAt - Date.now());

	useEffect(() => {
		const timer = setInterval(() => {
			setMsLeft(expiresAt - Date.now());
		}, 1000);
		return () => clearInterval(timer);
	}, [expiresAt]);

	const expired = msLeft <= 0;
	useEffect(() => {
		if (expired) {
			onExpire();
		}
	}, [expired, onExpire]);

	const minutes = Math.ceil(msLeft / 60_000);
	return (
		<span className="text-emerald-100/90 tabular-nums">
			Demo resets in {minutes > 1 ? `${minutes} min` : "under a minute"}
		</span>
	);
}

const dialogButton =
	"rounded-lg px-3.5 py-2 text-sm font-medium focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent";

function ResetButton({ onReset }: Pick<HeaderProps, "onReset">) {
	return (
		<AlertDialog>
			<AlertDialogTrigger className="rounded-lg bg-white/10 px-3 py-1.5 font-medium hover:bg-white/20 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white">
				Reset demo
			</AlertDialogTrigger>
			<AlertDialogBackdrop className="fixed inset-0 bg-black/50" />
			<AlertDialogContent className="fixed inset-0 m-auto h-fit w-[calc(100%-2rem)] max-w-sm rounded-2xl border border-line bg-surface p-6 text-ink shadow-xl">
				<AlertDialogTitle className="font-semibold">Reset this demo?</AlertDialogTitle>
				<AlertDialogDescription className="mt-2 text-sm text-muted">
					Your changes will be deleted, and you&rsquo;ll get a fresh budget and another hour.
				</AlertDialogDescription>
				<div className="mt-6 flex justify-end gap-2">
					<AlertDialogClose className={`${dialogButton} hover:bg-track`}>Cancel</AlertDialogClose>
					<AlertDialogClose
						value="confirm"
						onClick={() => void onReset()}
						className={`${dialogButton} bg-emerald-700 text-white hover:bg-emerald-800`}
					>
						Reset demo
					</AlertDialogClose>
				</div>
			</AlertDialogContent>
		</AlertDialog>
	);
}
