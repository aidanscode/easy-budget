import { env } from "cloudflare:workers";
import { isDailyLimitError } from "./ask-model.ts";

// The usage limit covers every model, so the cheapest one can tell us if we've hit it.
const CHEAPEST_MODEL = "@cf/google/embeddinggemma-2";

/** Only reports the usage limit. Any other error might not affect the model we use for prompts. */
export async function checkAiAvailability(): Promise<boolean> {
	try {
		await env.AI.run(CHEAPEST_MODEL, { input: "a" });
		return true;
	} catch (error) {
		if (isDailyLimitError(error)) {
			console.log({ message: "AI limit reached", foundBy: "availability check" });
			return false;
		}
		console.error(error);
		return true;
	}
}
