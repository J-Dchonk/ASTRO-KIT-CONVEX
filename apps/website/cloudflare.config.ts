import { bindings, defineConfig } from "cf/config";

// Worker settings for jd-astro-convex-site. PUBLIC_CONVEX_* values are inlined at
// build time from the environment; the secrets below are read at runtime:
// `apps/website/.env` locally, `cf workers secrets update <NAME>` in production.
export default defineConfig({
	worker: {
		name: "jd-astro-convex-site",
		compatibilityDate: "2026-11-10",
		compatibilityFlags: ["nodejs_compat"],
		entrypoint: "@astrojs/cloudflare/entrypoints/server",
		observability: {
			enabled: true,
		},
		env: {
			// PostHog analytics (server-side events)
			POSTHOG_API_KEY: bindings.secret(),
			POSTHOG_HOST: bindings.secret(),
		},
	},
});
