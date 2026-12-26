import { replaceCurrentDemo, respondWithCurrentDemo } from "./api/demo-handlers.ts";

export { BudgetDemo } from "./storage/budget-demo.ts";

export default {
	async fetch(request): Promise<Response> {
		const { pathname } = new URL(request.url);

		switch (`${request.method} ${pathname}`) {
			case "GET /api/demo":
				return await respondWithCurrentDemo(request);
			case "POST /api/demo":
				return await replaceCurrentDemo(request);
			default:
				return new Response("Not found", { status: 404 });
		}
	},
} satisfies ExportedHandler;
