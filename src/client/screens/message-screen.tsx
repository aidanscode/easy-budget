import { Button } from "@ui-sdk/react/button";
import { CenteredScreen } from "../components/centered-screen.tsx";

type MessageScreenProps = {
	title: string;
	message: string;
	actionLabel: string;
	onAction: () => Promise<void>;
};

export function MessageScreen({ title, message, actionLabel, onAction }: MessageScreenProps) {
	return (
		<CenteredScreen>
			<h1 className="text-lg font-semibold">{title}</h1>
			<p className="text-sm text-emerald-100/80">{message}</p>
			<Button
				onClick={onAction}
				className="mt-2 rounded-lg bg-white px-4 py-2 text-sm font-medium text-emerald-900 hover:bg-emerald-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
			>
				{actionLabel}
			</Button>
		</CenteredScreen>
	);
}
