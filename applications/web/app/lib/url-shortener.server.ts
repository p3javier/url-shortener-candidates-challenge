import { UrlShortenerService } from "@url-shortener/engine";
import { prisma } from "./prisma.server";
import { PrismaUrlRepository } from "./url-repository.prisma.server";

/**
 * Composition root: the one place that knows about concrete implementations.
 * It wires the Prisma adapter into the domain service; everything else depends
 * only on `urlShortener` (and, through it, the domain).
 */
export const urlShortener = new UrlShortenerService(
  new PrismaUrlRepository(prisma),
);
