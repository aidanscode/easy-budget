import { Button } from "@ui-sdk/react/button";
import { Input } from "@ui-sdk/react/input";
import { useRef, useState } from "react";
import type { SubmitEvent } from "react";
import type { Budget } from "../../../shared/budget.ts";
import { usePrompt } from "../../demo/use-prompt.ts";
import { GITHUB_URL } from "../../lib/links.ts";
import { PromptMessage } from "./prompt-message.tsx";
import { ResultCard } from "./result-card.tsx";
import { SuggestionList } from "./suggestion-list.tsx";

type PromptBoxProps = {
	budget: Budget;
	isAiAvailable: boolean;
	onBudgetChange: (budget: Budget) => void;
	onAiLimitReached: () => void;
	onExpire: () => void;
};

export function PromptBox({
	budget,
	isAiAvailable,
	onBudgetChange,
	onAiLimitReached,
	onExpire,
}: PromptBoxProps) {
	const [prompt, setPrompt] = useState("");
	const { status, submitPrompt, undo, dismiss } = usePrompt({
		onBudgetChange,
		onAiLimitReached,
		onExpire,
	});
	const inputRef = useRef<HTMLInputElement>(null);
	const isWorking = status.name === "working";

	function fillInSuggestion(suggestion: string) {
		setPrompt(suggestion);
		inputRef.current?.focus();
	}

	async function submit(event: SubmitEvent) {
		event.preventDefault();
		if (isWorking || prompt.trim() === "") {
			return;
		}
		const isDone = await submitPrompt(prompt);
		if (isDone) {
			setPrompt("");
		}
	}

	function undoAndRefocus() {
		inputRef.current?.focus();
		void undo();
	}

	function dismissAndRefocus() {
		inputRef.current?.focus();
		dismiss();
	}

	return (
		<section aria-label="Prompt">
			<form
				onSubmit={(event) => void submit(event)}
				className="flex items-center gap-2 rounded-2xl bg-surface p-2 text-ink shadow-lg shadow-black/20 focus-within:ring-3 focus-within:ring-emerald-300/60"
			>
				<Input
					ref={inputRef}
					value={prompt}
					onValueChange={setPrompt}
					readOnly={isWorking}
					disabled={!isAiAvailable}
					maxLength={500}
					aria-label="What happened, or what do you want to know?"
					placeholder={isAiAvailable ? "Log or ask anything" : "Prompts are paused"}
					autoComplete="off"
					className="min-w-0 flex-1 bg-transparent px-3 py-2 outline-none placeholder:text-muted read-only:text-muted"
				/>
				<Button
					type="submit"
					aria-disabled={isWorking}
					disabled={!isAiAvailable}
					className="rounded-xl bg-emerald-700 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:opacity-60 aria-disabled:opacity-60"
				>
					Send
				</Button>
			</form>

			<div role="status">
				{!isAiAvailable && <AiLimitNotice />}
				{status.name === "done" ? (
					<ResultCard
						budget={budget}
						changes={status.changes}
						answers={status.answers}
						onUndo={undoAndRefocus}
						onDismiss={dismissAndRefocus}
						onExpire={dismiss}
					/>
				) : (
					<PromptMessage status={status} />
				)}
			</div>

			{isAiAvailable && status.name !== "done" && <SuggestionList onSelect={fillInSuggestion} />}
		</section>
	);
}

function AiLimitNotice() {
	return (
		<p className="mt-3 px-3 text-sm text-emerald-50">
			This demo runs on a free AI allowance, and it&rsquo;s used up for now. Prompts will be back
			within a day. While you wait, check out{" "}
			<a
				href={GITHUB_URL}
				target="_blank"
				rel="noreferrer"
				className="font-medium underline underline-offset-2 hover:text-white focus-visible:outline-2 focus-visible:outline-white"
			>
				the code on GitHub
			</a>
			.
		</p>
	);
}
