# Getting started

## What runs where

The workspace has two runtime boundaries:

- `apps/website` runs Astro on Cloudflare Workers.
- `packages/backend` runs the Convex database, functions, Better Auth, and Stripe integration.

Public pages are pre-rendered and request no authentication session. The private `/app` route mounts one React island with Better Auth and a native Convex client before it renders private data.

## Install

Use Node.js 24 LTS (the version in `.nvmrc`, also the Cloudflare Workers Builds default; 22.23.4 or later is the minimum) and pnpm 10.34.9, then install from the repository root:

```bash
pnpm install
```

## Connect Convex Cloud

Connect an existing Convex Cloud development deployment once, without committing its identifiers:

```bash
pnpm --filter @repo/backend exec convex dev --configure existing --dev-deployment cloud --once
```

Setup then generates the typed API and creates the frontend's local environment file with the deployment's public URLs if it does not exist. It stops if the configuration points to a local Convex deployment:

```bash
pnpm run setup
```

Keep the Convex development process running in one terminal:

```bash
pnpm run dev:backend
```

Start Astro in another terminal:

```bash
pnpm run dev:website
```

You can also start both processes together:

```bash
pnpm dev
```

## Configure integrations

Continue with these guides:

1. [Convex](/docs/convex) for the data model and function architecture.
2. [Authentication](/docs/authentication) for Better Auth and Google OAuth.
3. [Stripe](/docs/stripe) for plans, checkout, and webhooks.
4. [Environments](/docs/environments) before creating any cloud deployment.

## Validate a change

```bash
pnpm typecheck
pnpm test
pnpm build
```

Production requires the public Convex Cloud URLs. The deployment command refuses missing or local URLs, and the post-build check rejects leaked loopback URLs or real secret values.
