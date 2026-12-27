import { Button } from "@ui-sdk/react/button";
import type { Budget } from "../../../shared/budget.ts";
import type { Answer, Change } from "../../../shared/prompt.ts";
import { AnswerList } from "./answer-list.tsx";
import { ChangeList } from "./change-list.tsx";

const CARD_BUTTON =
	"rounded-lg px-3 py-1.5 text-sm font-medium hover:bg-track focus-visible:outline-2 focus-visible:outline-accent";

type ResultCardProps = {
	budget: Budget;
	changes: Array<Change>;
	answers: Array<Answer>;
	onUndo: () => void;
	onDismiss: () => void;
	onExpire: () => void;
};

export function ResultCard(props: ResultCardProps) {
	const { budget, changes, answers, onUndo, onDismiss, onExpire } = props;
	const hasChanges = changes.length > 0;
	const hasAnswers = answers.length > 0;

	return (
		<div className="group mt-3 overflow-hidden rounded-2xl bg-surface text-ink shadow-lg shadow-black/20">
			<div className="max-h-96 overflow-y-auto px-5 py-2">
				{hasChanges && <ChangeList changes={changes} />}
				{hasAnswers && <AnswerList answers={answers} budget={budget} />}
				{!hasChanges && !hasAnswers && (
					<p className="py-2 text-sm">Your budget already matches that.</p>
				)}
			</div>
			<div className="flex justify-end gap-1 border-t border-line bg-sunken px-3 py-2">
				{hasChanges && (
					<Button onClick={onUndo} className={`${CARD_BUTTON} text-accent`}>
						Undo
					</Button>
				)}
				<Button onClick={onDismiss} className={`${CARD_BUTTON} text-muted`}>
					Dismiss
				</Button>
			</div>
			{!hasAnswers && <ExpiryBar onExpire={onExpire} />}
		</div>
	);
}

/** The animation is the timer, so pausing it on hover or focus also keeps the card open. */
function ExpiryBar({ onExpire }: { onExpire: () => void }) {
	return (
		<div
			aria-hidden="true"
			onAnimationEnd={onExpire}
			className="h-1 origin-left animate-expire bg-accent group-focus-within:[animation-play-state:paused] group-hover:[animation-play-state:paused]"
		/>
	);
}
