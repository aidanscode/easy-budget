import type { ReactNode } from "react";

type CardProps = {
	icon?: ReactNode;
	title: string;
	summary?: ReactNode;
	children: ReactNode;
};

export function Card({ icon, title, summary, children }: CardProps) {
	return (
		<section className="rounded-2xl border border-line bg-surface shadow-sm shadow-black/5">
			<div className="flex items-baseline justify-between gap-4 px-5 pt-4 pb-2">
				<h2 className="flex items-center gap-2.5 font-semibold">
					{icon}
					{title}
				</h2>
				<div className="text-sm text-muted tabular-nums">{summary}</div>
			</div>
			{children}
		</section>
	);
}
