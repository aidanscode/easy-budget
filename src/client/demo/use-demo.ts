import { useEffect, useState } from "react";
import type { Budget } from "../../shared/budget.ts";
import { checkAiAvailability, createDemo, fetchCurrentDemo } from "./api.ts";

const MIN_SEEDING_SCREEN_MS = 1500;

type Demo =
	| { status: "loading" | "seeding" | "expired" | "failed" }
	| { status: "ready"; budget: Budget; expiresAt: number };

export function useDemo() {
	const [demo, setDemo] = useState<Demo>({ status: "loading" });
	const [isAiAvailable, setIsAiAvailable] = useState(true);

	async function resumeOrStartDemo() {
		try {
			const [budget, isAvailable] = await Promise.all([fetchCurrentDemo(), checkAiAvailability()]);
			if (budget) {
				showDemo(budget, isAvailable);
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
			const [budget, isAvailable] = await Promise.all([
				createDemo(),
				checkAiAvailability(),
				wait(MIN_SEEDING_SCREEN_MS),
			]);
			showDemo(budget, isAvailable);
		} catch (error) {
			showFailure(error);
		}
	}

	function showDemo(budget: Budget, isAvailable: boolean) {
		setIsAiAvailable(isAvailable);
		showBudget(budget);
	}

	function showBudget(budget: Budget) {
		setDemo({ status: "ready", budget, expiresAt: Date.now() + budget.expiresInMs });
	}

	function showFailure(error: unknown) {
		console.error(error);
		setDemo({ status: "failed" });
	}

	function markAiUnavailable() {
		setIsAiAvailable(false);
	}

	function expireDemo() {
		setDemo({ status: "expired" });
	}

	useEffect(() => {
		void resumeOrStartDemo();
	}, []);

	return {
		demo,
		isAiAvailable,
		resumeOrStartDemo,
		startDemo,
		showBudget,
		markAiUnavailable,
		expireDemo,
	};
}

async function wait(ms: number): Promise<void> {
	await new Promise((resolve) => {
		setTimeout(resolve, ms);
	});
}
