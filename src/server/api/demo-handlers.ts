import { exports } from "cloudflare:workers";
import { z } from "zod";
import { buildDemoCookie, findCurrentDemo } from "./session.ts";

const CreateDemoBody = z.object({ today: z.iso.date() });

export async function respondWithCurrentDemo(request: Request): Promise<Response> {
	const budget = await findCurrentDemo(request)?.readBudget();
	return budget ? Response.json(budget) : new Response("No active demo", { status: 404 });
}

export async function replaceCurrentDemo(request: Request): Promise<Response> {
	const body = CreateDemoBody.safeParse(await request.json().catch(() => null));
	if (!body.success) {
		return new Response("Expected { today: YYYY-MM-DD }", { status: 400 });
	}

	await findCurrentDemo(request)?.wipe();

	const demo = exports.BudgetDemo.get(exports.BudgetDemo.newUniqueId());
	await demo.create(body.data.today);

	return Response.json(await demo.readBudget(), {
		status: 201,
		headers: { "Set-Cookie": buildDemoCookie(demo.id, request) },
	});
}
