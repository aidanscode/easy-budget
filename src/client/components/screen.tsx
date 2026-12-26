import { Button } from "@ui-sdk/react/button";
import type { ReactNode } from "react";

/** A full-page message, shown when there is no budget to display. */
export function Screen({ children }: { children: ReactNode }) {
	return (
		<main className="flex min-h-dvh flex-col items-center justify-center gap-3 header-band p-6 text-center text-white">
			{children}
		</main>
	);
}

export function ScreenButton({
	children,
	onClick,
}: {
	children: ReactNode;
	onClick: () => Promise<void>;
}) {
	return (
		<Button
			onClick={onClick}
			className="mt-2 rounded-lg bg-white px-4 py-2 text-sm font-medium text-emerald-900 hover:bg-emerald-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
		>
			{children}
		</Button>
	);
}

export function Spinner() {
	return (
		<div
			aria-hidden="true"
			className="mb-2 size-8 animate-spin rounded-full border-3 border-white/20 border-t-white motion-reduce:animate-pulse"
		/>
	);
}
