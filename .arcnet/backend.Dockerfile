FROM node:22.23.4-bookworm-slim
WORKDIR /app
RUN corepack enable
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
COPY apps/backend ./apps/backend
COPY packages ./packages
COPY etc ./etc
RUN pnpm install --frozen-lockfile && pnpm --filter '@mp-lb/cutaway-backend...' build
ENV NODE_ENV=production
EXPOSE 8080
CMD ["pnpm", "--filter", "@mp-lb/cutaway-backend", "start"]
