import type { Budget } from "../../shared/budget.ts";
import { CategoryCard } from "../sections/category-card.tsx";
import { Header } from "../sections/header/header.tsx";
import { IncomeCard } from "../sections/income-card.tsx";
import { PromptBox } from "../sections/prompt/prompt-box.tsx";
import { TransactionList } from "../sections/transaction-list.tsx";

const PAGE_WIDTH = "mx-auto max-w-6xl px-4 sm:px-6";

type BudgetScreenProps = {
	budget: Budget;
	expiresAt: number;
	isAiAvailable: boolean;
	onBudgetChange: (budget: Budget) => void;
	onAiLimitReached: () => void;
	onExpire: () => void;
	onReset: () => Promise<void>;
};

export function BudgetScreen({
	budget,
	expiresAt,
	isAiAvailable,
	onBudgetChange,
	onAiLimitReached,
	onExpire,
	onReset,
}: BudgetScreenProps) {
	const { month, income, categories, transactions } = budget;

	return (
		<>
			<div className="header-band pb-20 text-white">
				<div className={PAGE_WIDTH}>
					<Header month={month} expiresAt={expiresAt} onExpire={onExpire} onReset={onReset} />
					<PromptBox
						budget={budget}
						isAiAvailable={isAiAvailable}
						onBudgetChange={onBudgetChange}
						onAiLimitReached={onAiLimitReached}
						onExpire={onExpire}
					/>
				</div>
			</div>
			<main
				className={`${PAGE_WIDTH} -mt-12 grid items-start gap-6 pb-16 lg:grid-cols-[minmax(0,1fr)_20rem]`}
			>
				<div className="space-y-4">
					<IncomeCard income={income} categories={categories} />
					{categories.map((category) => (
						<CategoryCard key={category.id} category={category} />
					))}
				</div>
				<TransactionList transactions={transactions} />
			</main>
		</>
	);
}
