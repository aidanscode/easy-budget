import { respondWithAiStatus } from "./api/ai-handlers.ts";
import { replaceCurrentDemo, respondWithCurrentDemo } from "./api/demo-handlers.ts";
import { respondToPrompt, undoLastPrompt } from "./api/prompt-handlers.ts";

export { BudgetDemo } from "./storage/budget-demo.ts";

export default {
	async fetch(request): Promise<Response> {
		const { pathname } = new URL(request.url);

		switch (`${request.method} ${pathname}`) {
			case "GET /api/demo":
				return await respondWithCurrentDemo(request);
			case "POST /api/demo":
				return await replaceCurrentDemo(request);
			case "GET /api/ai-status":
				return await respondWithAiStatus();
			case "POST /api/prompt":
				return await respondToPrompt(request);
			case "POST /api/undo":
				return await undoLastPrompt(request);
			default:
				return new Response("Not found", { status: 404 });
		}
	},
} satisfies ExportedHandler;
