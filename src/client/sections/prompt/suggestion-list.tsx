import { Button } from "@ui-sdk/react/button";

const SUGGESTIONS = [
	"Just spent $18.40 on lunch with a friend",
	"How much do I have left for groceries?",
	"Got a $300 bonus! Split it across savings",
	"Move $50 from Fun Money to Gifts",
];

export function SuggestionList({ onSelect }: { onSelect: (suggestion: string) => void }) {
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
