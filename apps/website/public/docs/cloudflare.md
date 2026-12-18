# Cloudflare Worker

## Responsibility

The `jd-astro-convex-site` Worker serves pre-rendered Astro pages, static assets, the Better Auth bridge, and the Stripe Billing Portal endpoint. Convex owns the database and backend functions.

Public pages do not create a Convex client. `/app` creates one authenticated client inside `AppShell`. Better Auth traffic stays under `/api/auth/*`.

## Configuration

The Worker is configured in `apps/website/cloudflare.config.ts` and run with the Cloudflare CLI (`cf`), installed in the project. The file holds the Worker name, runtime settings and the names of the secrets the Worker reads, never their values.

```ts
export default defineConfig({
  worker: {
    name: "jd-astro-convex-site",
    entrypoint: "@astrojs/cloudflare/entrypoints/server",
    compatibilityFlags: ["nodejs_compat"],
    observability: { enabled: true },
    env: {
      POSTHOG_API_KEY: bindings.secret(),
      POSTHOG_HOST: bindings.secret(),
    },
  },
});
```

Locally, `pnpm dev` reads those secrets from `apps/website/.env`. In production, set each one once with `pnpm --filter jd-astro-convex-site exec cf workers secrets update <NAME>`. After adding a binding or secret, run `pnpm --filter jd-astro-convex-site types` to regenerate the Worker types.

`cf` reads `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID` from the CI environment. For a manual deployment, sign in once with `pnpm --filter jd-astro-convex-site exec cf auth login`.

`apps/website/wrangler.jsonc` is kept only as a rollback until the first `cf` deployment succeeds; `cf` ignores it.

## Production build guard

Run the guarded deployment from the repository root:

```bash
pnpm run deploy:website
```

The command validates both Convex Cloud URLs, builds the Worker with `cf build`, checks the output in `apps/website/.cloudflare/output` for loopback URLs and local secret values, then uploads that same output with `cf deploy --prebuilt`. A local Convex URL or a leaked value stops the command before anything is uploaded.

## Troubleshooting

- A 500 on every route usually means the public Convex URL is missing from the production build or auth work escaped the `/app` boundary.
- A 500 only under `/app` usually means the Convex Cloud URLs, deployment, or Better Auth environment is missing.
- An OAuth callback error usually means `SITE_URL` and the Google authorized redirect URI do not match the Worker origin.
- Inspect runtime failures with `pnpm --filter jd-astro-convex-site exec cf observability tail --worker jd-astro-convex-site`.
