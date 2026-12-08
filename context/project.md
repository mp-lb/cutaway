## Project

Cutaway (`cutaway`, 🍰) is an educational visual full-stack playground for database design, indexing, querying, block-based business logic, auto-generated form UIs, and agent tool calls.

### Workspace

- `apps/frontend` (`@mp-lb/cutaway-frontend`) — React + Vite + Tailwind + shadcn/ui web app (preset `b38BG1LyK`, Shad loading states from `ui-states`).
- `apps/backend` (`@mp-lb/cutaway-backend`) — Fastify + tRPC backend service.
- `packages/core` (`@mp-lb/cutaway-core`) — Shared domain logic and schemas.
- `packages/server` (`@mp-lb/cutaway-server`) — Shared server context, tRPC instance, logger, and errors.
- `packages/trpc` (`@mp-lb/cutaway-trpc`) — Domain tRPC router and client types.
- `packages/scripts` (`@mp-lb/cutaway-scripts`) — Private TypeScript project scripts run via Zap.
- `etc/` — Shared TypeScript and Vitest configuration.

### Frontend loading

Use `FullScreenLoading` from `@/components/ui-states/full-screen-loading` for full-viewport startup/Suspense loading states, and the inline primitives in `@/components/ui-states/ui-states` for in-view loading, error, empty, and success states.

### ArcNet capabilities and secrets

- **Selected capabilities:** shared secrets and variables (minimal setup) plus the preinstalled managed desktop release workflow (which skips cleanly when no Electron app is present). Package releases and hosted application deployments are not selected.
- **Forum sources (`mp-lb/mp-lb`):**
  - Secrets: `/admin/standard-secrets.json.enc` (`ARCNET_STANDARD_SECRETS_KEY`) and `/projects/cutaway/secrets.json.enc` (`ARCNET_PROJECT_SECRETS_KEY`).
  - Variables: `/admin/standard-variables.json` and `/projects/cutaway/variables.json`.
- **Consumers and snapshots:** `.arcnet/arcnet.yaml` defines the sources and currently has `consumers: {}`. Encrypted secret snapshots live in `.arcnet/secrets/*.json.enc` and variable snapshots live in `.arcnet/variables/*.json`.
- **Keys and syncing:** GitHub Actions secrets on `mp-lb/cutaway` hold the decryption keys for CI. Refresh committed snapshots with `pnpm exec arcnet secrets sync` and `pnpm exec arcnet variables sync`.
- **Local use:** Verify local decryption with `pnpm exec arcnet env check --password` and run commands with mapped secrets using `pnpm exec arcnet env run --consumer <name> -- <command>`. Keep local-only secrets in untracked `.env` and non-secret local defaults in tracked `.env.local`; never commit plaintext secrets.

### Policies and audits

- Follow [docs/delivery-policy.md](docs/delivery-policy.md) (Eager delivery policy).
- Follow [audit.md](audit.md) when running an FSS Stack structure audit.
