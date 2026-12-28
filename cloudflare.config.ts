import { bindings, defineConfig, exports } from "cf/config";
import * as entrypoint from "./src/server/index.ts" with { type: "cf-worker" };

export default defineConfig({
	worker: {
		name: "easy-budget",
		compatibilityDate: "2026-12-17",
		entrypoint,
		domains: ["demo-budget.aidanmurphey.com"],
		observability: {
			enabled: true,
			logs: { enabled: true },
			traces: { enabled: true, headSamplingRate: 0.05 },
			issues: { enabled: true },
		},
		env: {
			// Workers AI can't run locally, so dev calls the real service (and uses the quota).
			AI: bindings.ai({ dev: { remote: true } }),
		},
		exports: {
			BudgetDemo: exports.durableObject({ storage: "sqlite" }),
		},
	},
});
