/**
 * Core domain entity: a URL that has been shortened.
 *
 * Deliberately a plain, persistence-agnostic shape. Repository adapters map
 * their storage rows to/from this type, so the domain never depends on Prisma
 * (or any other infrastructure detail).
 */
export interface ShortenedUrl {
  id: string;
  shortCode: string;
  originalUrl: string;
  clickCount: number;
  createdAt: Date;
  updatedAt: Date;
}

/** Data required to persist a brand-new shortened URL. */
export interface CreateShortenedUrl {
  shortCode: string;
  originalUrl: string;
}
