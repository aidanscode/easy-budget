import { Button } from "@ui-sdk/react/button";
import { Input } from "@ui-sdk/react/input";
import { useRef, useState } from "react";
import type { SubmitEvent } from "react";

const SUGGESTIONS = [
	"Just spent $18.40 on lunch with a friend",
	"How much do I have left for groceries?",
	"Got a $300 bonus! Split it across savings",
	"Move $50 from Fun Money to Gifts",
];

export function PromptBox() {
	const [prompt, setPrompt] = useState("");
	const [isSubmitted, setIsSubmitted] = useState(false);
	const inputRef = useRef<HTMLInputElement>(null);

	function updatePrompt(value: string) {
		setPrompt(value);
		setIsSubmitted(false);
	}

	function fillInSuggestion(suggestion: string) {
		updatePrompt(suggestion);
		inputRef.current?.focus();
	}

	function submitPrompt(event: SubmitEvent) {
		event.preventDefault();
		setIsSubmitted(prompt.trim() !== "");
	}

	return (
		<section aria-label="Prompt">
			<form
				onSubmit={submitPrompt}
				className="flex items-center gap-2 rounded-2xl bg-surface p-2 text-ink shadow-lg shadow-black/20 focus-within:ring-3 focus-within:ring-emerald-300/60"
			>
				<Input
					ref={inputRef}
					value={prompt}
					onValueChange={updatePrompt}
					aria-label="What happened, or what do you want to know?"
					placeholder="Log or ask anything"
					autoComplete="off"
					className="min-w-0 flex-1 bg-transparent px-3 py-2 outline-none placeholder:text-muted"
				/>
				<Button
					type="submit"
					className="rounded-xl bg-emerald-700 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
				>
					Send
				</Button>
			</form>

			<p role="status" className="px-3 text-sm text-emerald-50 not-empty:mt-3">
				{isSubmitted && "Prompts are coming soon. Nothing was changed."}
			</p>

			<SuggestionList onSelect={fillInSuggestion} />
		</section>
	);
}

function SuggestionList({ onSelect }: { onSelect: (suggestion: string) => void }) {
	return (
		<ul aria-label="Suggested prompts" className="mt-3 flex flex-wrap gap-2">
			{SUGGESTIONS.map((suggestion) => (
				<li key={suggestion}>
					<Button
						onClick={() => onSelect(suggestion)}
						className="rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-left text-sm text-emerald-50 hover:bg-white/20 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
					>
						{suggestion}
					</Button>
				</li>
			))}
		</ul>
	);
}
