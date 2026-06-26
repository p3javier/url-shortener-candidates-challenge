FROM node:20-alpine AS base
RUN corepack enable && corepack prepare pnpm@10.20.0 --activate
WORKDIR /app

FROM base AS dependencies
COPY pnpm-lock.yaml pnpm-workspace.yaml package.json ./
COPY libs/engine/package.json ./libs/engine/
COPY applications/web/package.json ./applications/web/
RUN pnpm install --frozen-lockfile

FROM base AS build
COPY --from=dependencies /app/node_modules ./node_modules
COPY --from=dependencies /app/libs/engine/node_modules ./libs/engine/node_modules
COPY --from=dependencies /app/applications/web/node_modules ./applications/web/node_modules
COPY . .
RUN pnpm build

FROM base AS production
ENV NODE_ENV=production
# SQLite connection string. The file lives under /app/data, which is mounted
# as a volume (see docker-compose.yml) so the database persists across
# container restarts and image rebuilds.
ENV DATABASE_URL=file:/app/data/app.db

COPY --from=build /app/node_modules ./node_modules
COPY --from=build /app/applications/web/node_modules ./applications/web/node_modules
COPY --from=build /app/libs/engine/node_modules ./libs/engine/node_modules
COPY --from=build /app/applications/web/build ./applications/web/build
COPY libs/engine/src ./libs/engine/src
COPY applications/web/package.json ./applications/web/
COPY libs/engine/package.json ./libs/engine/
COPY package.json pnpm-workspace.yaml pnpm-lock.yaml ./

# Dedicated directory for the SQLite database, declared as a volume so it is
# decoupled from the image's writable layer and survives restarts.
RUN mkdir -p /app/data
VOLUME ["/app/data"]

WORKDIR /app/applications/web
EXPOSE 3000
CMD ["pnpm", "start"]
