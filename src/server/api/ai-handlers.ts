import type { AiStatus } from "../../shared/prompt.ts";
import { checkAiAvailability } from "../agent/check-ai.ts";

export async function respondWithAiStatus(): Promise<Response> {
	const status: AiStatus = { isAvailable: await checkAiAvailability() };
	return Response.json(status, { headers: { "Cache-Control": "no-store" } });
}
