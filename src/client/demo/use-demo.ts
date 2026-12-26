import { useEffect, useState } from "react";
import type { Budget } from "../../shared/budget.ts";
import { createDemo, fetchCurrentDemo } from "./api.ts";

const MIN_SEEDING_SCREEN_MS = 1500;

type Demo =
	| { status: "loading" | "seeding" | "expired" | "failed" }
	| { status: "ready"; budget: Budget; expiresAt: number };

export function useDemo() {
	const [demo, setDemo] = useState<Demo>({ status: "loading" });

	async function resumeOrStartDemo() {
		try {
			const budget = await fetchCurrentDemo();
			if (budget) {
				showBudget(budget);
			} else {
				await startDemo();
			}
		} catch (error) {
			showFailure(error);
		}
	}

	async function startDemo() {
		setDemo({ status: "seeding" });
		try {
			const [budget] = await Promise.all([createDemo(), wait(MIN_SEEDING_SCREEN_MS)]);
			showBudget(budget);
		} catch (error) {
			showFailure(error);
		}
	}

	function showBudget(budget: Budget) {
		setDemo({ status: "ready", budget, expiresAt: Date.now() + budget.expiresInMs });
	}

	function showFailure(error: unknown) {
		console.error(error);
		setDemo({ status: "failed" });
	}

	function expireDemo() {
		setDemo({ status: "expired" });
	}

	useEffect(() => {
		void resumeOrStartDemo();
	}, []);

	return { demo, resumeOrStartDemo, startDemo, expireDemo };
}

async function wait(ms: number): Promise<void> {
	await new Promise((resolve) => {
		setTimeout(resolve, ms);
	});
}
