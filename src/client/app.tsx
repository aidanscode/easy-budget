import { useDemo } from "./demo/use-demo.ts";
import { BudgetScreen } from "./screens/budget-screen.tsx";
import { MessageScreen } from "./screens/message-screen.tsx";
import { SeedingScreen } from "./screens/seeding-screen.tsx";

export function App() {
	const {
		demo,
		isAiAvailable,
		resumeOrStartDemo,
		startDemo,
		showBudget,
		markAiUnavailable,
		expireDemo,
	} = useDemo();

	switch (demo.status) {
		case "loading":
			return null;
		case "seeding":
			return <SeedingScreen />;
		case "expired":
			return (
				<MessageScreen
					title="Your demo has ended"
					message="Demos last an hour, then their data is deleted. Start another any time."
					actionLabel="Start a new demo"
					onAction={startDemo}
				/>
			);
		case "failed":
			return (
				<MessageScreen
					title="We couldn’t load your demo"
					message="Check your connection and try again."
					actionLabel="Try again"
					onAction={resumeOrStartDemo}
				/>
			);
		case "ready":
			return (
				<BudgetScreen
					budget={demo.budget}
					expiresAt={demo.expiresAt}
					isAiAvailable={isAiAvailable}
					onBudgetChange={showBudget}
					onAiLimitReached={markAiUnavailable}
					onExpire={expireDemo}
					onReset={startDemo}
				/>
			);
	}
}
