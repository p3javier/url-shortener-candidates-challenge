#!/bin/sh
# Container entrypoint: bring the database schema up to date, then start the
# server. Running `migrate deploy` here (rather than at build time) means the
# volume-backed SQLite database is migrated on every boot — idempotently — so a
# fresh volume is initialised and existing data is preserved across restarts.
set -e

echo "▶ Applying database migrations..."
pnpm exec prisma migrate deploy

echo "▶ Starting server..."
exec "$@"
