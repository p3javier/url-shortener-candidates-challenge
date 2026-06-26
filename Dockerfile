FROM node:20-alpine AS base
# openssl is required by Prisma's query engine on Alpine (musl libc).
RUN apk add --no-cache openssl && corepack enable && corepack prepare pnpm@10.20.0 --activate
WORKDIR /app
# SQLite connection string. Acts as a harmless placeholder during the build
# (`prisma generate`) and as the runtime default. The file lives under /app/data,
# a mounted volume (see docker-compose.yml), so data survives restarts/rebuilds.
ENV DATABASE_URL=file:/app/data/app.db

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

COPY --from=build /app/node_modules ./node_modules
COPY --from=build /app/applications/web/node_modules ./applications/web/node_modules
COPY --from=build /app/libs/engine/node_modules ./libs/engine/node_modules
COPY --from=build /app/applications/web/build ./applications/web/build
# Prisma schema + migrations are needed at runtime so the entrypoint can run
# `prisma migrate deploy` against the (initially empty) volume database.
COPY --from=build /app/applications/web/prisma ./applications/web/prisma
COPY libs/engine/src ./libs/engine/src
COPY applications/web/package.json ./applications/web/
COPY applications/web/docker-entrypoint.sh ./applications/web/
COPY libs/engine/package.json ./libs/engine/
COPY package.json pnpm-workspace.yaml pnpm-lock.yaml ./

# Dedicated directory for the SQLite database, declared as a volume so it is
# decoupled from the image's writable layer and survives restarts.
RUN mkdir -p /app/data
VOLUME ["/app/data"]

WORKDIR /app/applications/web
RUN chmod +x docker-entrypoint.sh
EXPOSE 3000
# Entrypoint applies pending migrations, then execs the CMD (the server).
ENTRYPOINT ["./docker-entrypoint.sh"]
CMD ["pnpm", "start"]
