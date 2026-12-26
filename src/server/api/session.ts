import { exports } from "cloudflare:workers";
import type { BudgetDemo } from "../storage/budget-demo.ts";
import { DEMO_LIFETIME_MS } from "../storage/budget-demo.ts";

const COOKIE_NAME = "ezbudget-session";

export function findCurrentDemo(request: Request): DurableObjectStub<BudgetDemo> | undefined {
	const demoId = parseDemoId(readCookie(request, COOKIE_NAME));
	return demoId && exports.BudgetDemo.get(demoId);
}

export function buildDemoCookie(demoId: DurableObjectId, request: Request): string {
	const isHttps = new URL(request.url).protocol === "https:";
	return [
		`${COOKIE_NAME}=${demoId.toString()}`,
		"Path=/",
		"HttpOnly",
		"SameSite=Lax",
		`Max-Age=${DEMO_LIFETIME_MS / 1000}`,
		...(isHttps ? ["Secure"] : []),
	].join("; ");
}

function readCookie(request: Request, name: string): string {
	const prefix = `${name}=`;
	const cookies = request.headers.get("Cookie")?.split("; ") ?? [];
	return cookies.find((cookie) => cookie.startsWith(prefix))?.slice(prefix.length) ?? "";
}

function parseDemoId(value: string): DurableObjectId | undefined {
	try {
		return exports.BudgetDemo.idFromString(value);
	} catch {
		return undefined;
	}
}
