import {
  Prisma,
  type PrismaClient,
  type ShortenedUrl as ShortenedUrlRow,
} from "@prisma/client";
import {
  ShortCodeCollisionError,
  type CreateShortenedUrl,
  type ShortenedUrl,
  type UrlRepository,
} from "@url-shortener/engine";

/** Prisma error code: unique-constraint violation. */
const UNIQUE_CONSTRAINT_VIOLATION = "P2002";
/** Prisma error code: record to update/delete was not found. */
const RECORD_NOT_FOUND = "P2025";

/** Map a Prisma row to the persistence-agnostic domain entity. */
function toDomain(row: ShortenedUrlRow): ShortenedUrl {
  return {
    id: row.id,
    shortCode: row.shortCode,
    originalUrl: row.originalUrl,
    clickCount: row.clickCount,
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
  };
}

/**
 * Prisma/SQLite adapter for the {@link UrlRepository} port.
 *
 * Translates Prisma-specific errors into domain errors so callers never need to
 * know — or care — which database backs the repository.
 */
export class PrismaUrlRepository implements UrlRepository {
  constructor(private readonly prisma: PrismaClient) {}

  async create({
    shortCode,
    originalUrl,
  }: CreateShortenedUrl): Promise<ShortenedUrl> {
    try {
      const row = await this.prisma.shortenedUrl.create({
        data: { shortCode, originalUrl },
      });
      return toDomain(row);
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === UNIQUE_CONSTRAINT_VIOLATION
      ) {
        throw new ShortCodeCollisionError(shortCode);
      }
      throw error;
    }
  }

  async findByShortCode(shortCode: string): Promise<ShortenedUrl | null> {
    const row = await this.prisma.shortenedUrl.findUnique({
      where: { shortCode },
    });
    return row ? toDomain(row) : null;
  }

  async recordClick(shortCode: string): Promise<ShortenedUrl | null> {
    try {
      // Single atomic statement: increment and read back in one round-trip.
      const row = await this.prisma.shortenedUrl.update({
        where: { shortCode },
        data: { clickCount: { increment: 1 } },
      });
      return toDomain(row);
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === RECORD_NOT_FOUND
      ) {
        return null;
      }
      throw error;
    }
  }

  async list(): Promise<ShortenedUrl[]> {
    const rows = await this.prisma.shortenedUrl.findMany({
      orderBy: { createdAt: "desc" },
    });
    return rows.map(toDomain);
  }
}
