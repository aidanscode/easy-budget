import type { ReactNode } from "react";

interface CardProps {
	title: string;
	/** Background class for a dot beside the title. */
	color?: string | undefined;
	/** Shown on the right of the title. */
	summary?: ReactNode;
	children: ReactNode;
}

export function Card({ title, color, summary, children }: CardProps) {
	return (
		<section className="rounded-2xl border border-line bg-surface shadow-sm shadow-black/5">
			<div className="flex items-baseline justify-between gap-4 px-5 pt-4 pb-2">
				<h2 className="flex items-center gap-2.5 font-semibold">
					{color && <Dot color={color} />}
					{title}
				</h2>
				<div className="text-sm text-muted tabular-nums">{summary}</div>
			</div>
			{children}
		</section>
	);
}

export function Dot({ color }: { color: string }) {
	return <span aria-hidden="true" className={`size-2.5 shrink-0 rounded-full ${color}`} />;
}
