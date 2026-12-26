import { useEffect, useState } from "react";
import type { Budget } from "../shared/budget.ts";
import { Screen, ScreenButton, Spinner } from "./components/screen.tsx";
import { createDemo, fetchDemo } from "./lib/api.ts";
import { BudgetView } from "./sections/budget-view.tsx";
import { Header } from "./sections/header.tsx";
import { PromptBox } from "./sections/prompt-box.tsx";
import { TransactionList } from "./sections/transaction-list.tsx";

/** Seeding is near-instant. Hold the message so visitors see they're getting their own demo. */
const MIN_SEEDING_MS = 1500;

const CONTAINER = "mx-auto max-w-6xl px-4 sm:px-6";

type State =
	| { status: "loading" | "seeding" | "expired" | "failed" }
	| { status: "ready"; budget: Budget; expiresAt: number };

const ready = (budget: Budget): State => ({
	status: "ready",
	budget,
	expiresAt: Date.now() + budget.expiresInMs,
});

const wait = async (ms: number) => {
	await new Promise((resolve) => {
		setTimeout(resolve, ms);
	});
};

export function App() {
	const [state, setState] = useState<State>({ status: "loading" });

	async function startDemo() {
		setState({ status: "seeding" });
		try {
			const [budget] = await Promise.all([createDemo(), wait(MIN_SEEDING_MS)]);
			setState(ready(budget));
		} catch (error) {
			fail(error);
		}
	}

	function fail(error: unknown) {
		console.error(error);
		setState({ status: "failed" });
	}

	async function showOrStartDemo(budget: Budget | null) {
		if (budget) {
			setState(ready(budget));
		} else {
			await startDemo();
		}
	}

	useEffect(() => {
		void fetchDemo().then(showOrStartDemo, fail);
	}, []);

	switch (state.status) {
		case "loading":
			return null;
		case "seeding":
			return (
				<Screen>
					<Spinner />
					<p role="status" className="font-medium">
						Seeding your demo environment…
					</p>
					<p className="text-sm text-emerald-100/80">
						You&rsquo;re getting your own private budget to play with.
					</p>
				</Screen>
			);
		case "expired":
			return (
				<Screen>
					<h1 className="text-lg font-semibold">Your demo has ended</h1>
					<p className="text-sm text-emerald-100/80">
						Demos last an hour, then their data is deleted. Start another any time.
					</p>
					<ScreenButton onClick={startDemo}>Start a new demo</ScreenButton>
				</Screen>
			);
		case "failed":
			return (
				<Screen>
					<h1 className="text-lg font-semibold">We couldn&rsquo;t load your demo</h1>
					<p className="text-sm text-emerald-100/80">Check your connection and try again.</p>
					<ScreenButton onClick={() => fetchDemo().then(showOrStartDemo, fail)}>
						Try again
					</ScreenButton>
				</Screen>
			);
		case "ready":
			return (
				<>
					<div className="header-band pb-20 text-white">
						<div className={CONTAINER}>
							<Header
								month={state.budget.month}
								expiresAt={state.expiresAt}
								onExpire={() => setState({ status: "expired" })}
								onReset={startDemo}
							/>
							<PromptBox />
						</div>
					</div>
					<main
						className={`${CONTAINER} -mt-12 grid items-start gap-6 pb-16 lg:grid-cols-[minmax(0,1fr)_20rem]`}
					>
						<BudgetView budget={state.budget} />
						<TransactionList budget={state.budget} />
					</main>
				</>
			);
	}
}
