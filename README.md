# Easy Budget

Budgeting app where you interact by expressing your intent, not through forms

**[Try the live demo](https://demo-budget.aidanmurphey.com)**. No sign-up needed, and you get your own sample budget to play with.

## Concept / Example Flows

At the surface, looks like a normal budgeting app...

- Monthly budgets
- Expected income
- Planned spending by categories
- Tracked transactions, connected to planned spending ^

...but without all the granular management. Interact via prompts w/ your intent

- "Just spent $18.40 on a date at Chik-fil-A"
- "Unexpected bonus! Add $300 of income and split it across my savings goals"
- "Forgot to plan for SomePerson's birthday gift. Spent $40 on Amazon. Pull from my 'fun' bucket"
- "How much do I have left for dates this month"

No cringy chatbot. You enter your prompt, it's interpreted and executed with a confirmation of the action that was taken or information that was requested.

This is intentionally just a demo app:

- No accounts or auth. Each visitor gets their own private session
- Every session starts with sample data
- Sessions are temporary. Everything is deleted after an hour, or when you reset

## Tech

Backend: Cloudflare stack

- Workers
- Workers AI
- Durable Objects

Frontend:

- React
- Tailwind
- [UI SDK](https://ui-sdk.dev)
