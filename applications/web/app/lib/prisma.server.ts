import { PrismaClient } from "@prisma/client";

/**
 * A single shared PrismaClient.
 *
 * In development React Router's HMR re-imports server modules on every change,
 * which would otherwise create a new client (and connection pool) each time.
 * Caching it on globalThis avoids exhausting connections. In production a fresh
 * module graph is created once, so the cache is skipped.
 */
const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };

export const prisma = globalForPrisma.prisma ?? new PrismaClient();

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = prisma;
}
