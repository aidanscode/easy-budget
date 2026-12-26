import { exports } from "cloudflare:workers";
import { z } from "zod";
import { currentDemo, demoCookie } from "./session.ts";

export { BudgetDemo } from "./budget-demo.ts";

const CreateRequest = z.object({ today: z.iso.date() });

export default {
	// Static files (the UI) are served before the Worker runs, so only
	// requests that don't match a file get here.
	async fetch(request): Promise<Response> {
		const { pathname } = new URL(request.url);

		switch (`${request.method} ${pathname}`) {
			case "GET /api/demo": {
				const budget = await currentDemo(request)?.read();
				return budget ? Response.json(budget) : new Response("No active demo", { status: 404 });
			}

			// Starts a demo, replacing the visitor's current one if they have one.
			case "POST /api/demo": {
				const body = CreateRequest.safeParse(await request.json().catch(() => null));
				if (!body.success) {
					return new Response("Expected { today: YYYY-MM-DD }", { status: 400 });
				}

				await currentDemo(request)?.wipe();

				const id = exports.BudgetDemo.newUniqueId();
				const demo = exports.BudgetDemo.get(id);
				await demo.create(body.data.today);

				return Response.json(await demo.read(), {
					status: 201,
					headers: { "Set-Cookie": demoCookie(id, request) },
				});
			}

			default:
				return new Response("Not found", { status: 404 });
		}
	},
} satisfies ExportedHandler;
