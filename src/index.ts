import { ask, getCategories } from "./ask.ts";

export default {
	// Static files (index.html) are served before the Worker runs, so only
	// requests that don't match a file get here.
	async fetch(request): Promise<Response> {
		const { pathname } = new URL(request.url);

		if (request.method === "POST" && pathname === "/api/ask") {
			const question = (await request.text()).trim();
			if (!question) {
				return new Response("Question is required", { status: 400 });
			}
			return Response.json({ category: await ask(question) });
		}

		if (request.method === "GET" && pathname === "/api/categories") {
			return Response.json({ categories: getCategories() });
		}

		return new Response("Not found", { status: 404 });
	},
} satisfies ExportedHandler;
