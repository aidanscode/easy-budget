import type { Budget, Transaction } from "../../../shared/budget.ts";
import type { Answer } from "../../../shared/prompt.ts";
import { AmountRow } from "../../components/amount-row.tsx";
import { SpendingRow } from "../../components/spending-row.tsx";
import { TransactionRow } from "../../components/transaction-row.tsx";
import { getCategoryColorClass } from "../../lib/category-color.ts";
import { sum, sumIncome, sumPlanned, sumSpent } from "../../lib/money.ts";

type AnswerListProps = {
	answers: Array<Answer>;
	budget: Budget;
};

export function AnswerList({ answers, budget }: AnswerListProps) {
	const transactions = findShownTransactions(answers, budget);

	return (
		<ul className="divide-y divide-line">
			{answers.map((answer) => (
				<AnswerRow key={JSON.stringify(answer)} answer={answer} budget={budget} />
			))}
			{transactions.length > 1 && (
				<AmountRow
					name="Total of these transactions"
					amountCents={sum(transactions.map(({ amountCents }) => amountCents))}
				/>
			)}
		</ul>
	);
}

function AnswerRow({ answer, budget }: { answer: Answer; budget: Budget }) {
	const { income, categories, transactions } = budget;

	switch (answer.kind) {
		case "summary":
			return <SummaryRows budget={budget} />;
		case "allIncome":
			return <AmountRow name="Total income" amountCents={sumIncome(income)} />;
		case "income": {
			const source = income.find(({ id }) => id === answer.id);
			return source && <AmountRow name={source.name} amountCents={source.amountCents} />;
		}
		case "category": {
			const category = categories.find(({ id }) => id === answer.id);
			return (
				category && (
					<SpendingRow
						name={category.name}
						plannedCents={sumPlanned(category)}
						spentCents={sumSpent(category)}
						colorClass={getCategoryColorClass(category.id)}
					/>
				)
			);
		}
		case "lineItem": {
			const category = categories.find(({ lineItems }) =>
				lineItems.some(({ id }) => id === answer.id),
			);
			const lineItem = category?.lineItems.find(({ id }) => id === answer.id);
			return (
				category &&
				lineItem && <SpendingRow {...lineItem} colorClass={getCategoryColorClass(category.id)} />
			);
		}
		case "transaction": {
			const transaction = transactions.find(({ id }) => id === answer.id);
			return transaction && <TransactionRow transaction={transaction} />;
		}
	}
}

function SummaryRows({ budget: { income, categories } }: { budget: Budget }) {
	const incomeCents = sumIncome(income);
	const plannedCents = sum(categories.map(sumPlanned));
	const spentCents = sum(categories.map(sumSpent));

	return (
		<>
			<AmountRow name="Income" amountCents={incomeCents} />
			<AmountRow name="Planned" amountCents={plannedCents} />
			<AmountRow name="Spent so far" amountCents={spentCents} />
			<AmountRow name="Income left after spending" amountCents={incomeCents - spentCents} />
		</>
	);
}

function findShownTransactions(
	answers: Array<Answer>,
	{ transactions }: Budget,
): Array<Transaction> {
	return transactions.filter((transaction) =>
		answers.some((answer) => answer.kind === "transaction" && answer.id === transaction.id),
	);
}
