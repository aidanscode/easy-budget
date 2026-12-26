import { exports } from "cloudflare:workers";
import type { BudgetDemo } from "./budget-demo.ts";
import { DEMO_LIFETIME_MS } from "./budget-demo.ts";

const COOKIE = "demo";

/** The demo named by the visitor's cookie. It may have expired. */
export function currentDemo(request: Request): DurableObjectStub<BudgetDemo> | undefined {
	const id = new RegExp(`(?:^|;\\s*)${COOKIE}=([0-9a-f]{64})(?:;|$)`).exec(
		request.headers.get("Cookie") ?? "",
	)?.[1];
	if (id === undefined) {
		return undefined;
	}
	try {
		return exports.BudgetDemo.get(exports.BudgetDemo.idFromString(id));
	} catch {
		return undefined; // Right shape, but not an ID we issued.
	}
}

/** A Set-Cookie value that makes `id` the visitor's current demo. */
export function demoCookie(id: DurableObjectId, request: Request): string {
	// The ID is unguessable and is the only key to the demo, so keep it from scripts.
	return [
		`${COOKIE}=${id.toString()}`,
		"Path=/",
		"HttpOnly",
		"SameSite=Lax",
		`Max-Age=${DEMO_LIFETIME_MS / 1000}`,
		...(new URL(request.url).protocol === "https:" ? ["Secure"] : []),
	].join("; ");
}
