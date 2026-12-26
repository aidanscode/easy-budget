import type { ReactNode } from "react";

export function CenteredScreen({ children }: { children: ReactNode }) {
	return (
		<main className="flex min-h-dvh flex-col items-center justify-center gap-3 header-band p-6 text-center text-white">
			{children}
		</main>
	);
}
