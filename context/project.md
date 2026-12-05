## Project

Cutaway (`cutaway`, 🍰) is an educational visual full-stack playground for database design, indexing, querying, block-based business logic, auto-generated form UIs, and agent tool calls.

### Workspace

- `apps/frontend` (`@mp-lb/cutaway-frontend`) — React + Vite + Tailwind + shadcn/ui web app (preset `b38BG1LyK`, MAP Lab `ui-states` augmentation).
- `apps/backend` (`@mp-lb/cutaway-backend`) — Fastify + tRPC backend service.
- `packages/core` (`@mp-lb/cutaway-core`) — Shared domain logic and schemas.
- `packages/server` (`@mp-lb/cutaway-server`) — Shared server context, tRPC instance, logger, and errors.
- `packages/trpc` (`@mp-lb/cutaway-trpc`) — Domain tRPC router and client types.
- `packages/scripts` (`@mp-lb/cutaway-scripts`) — Private TypeScript project scripts run via Zap.
- `etc/` — Shared TypeScript and Vitest configuration.

### Frontend loading

Use `FullScreenLoading` from `@/components/ui-states/full-screen-loading` for full-viewport startup/Suspense loading states, and the inline primitives in `@/components/ui-states/ui-states` for in-view loading, error, empty, and success states.

### Policies and audits

- Follow [docs/delivery-policy.md](docs/delivery-policy.md) (Eager delivery policy).
- Follow [audit.md](audit.md) when running an FSS Stack structure audit.
