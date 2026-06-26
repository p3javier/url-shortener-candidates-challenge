import type { CreateShortenedUrl, ShortenedUrl } from "./shortened-url";

/**
 * Port (hexagonal architecture) for persisting shortened URLs.
 *
 * The application layer depends on this interface, never on a concrete
 * database. Infrastructure supplies an adapter (e.g. PrismaUrlRepository) which
 * is injected at the composition root — Dependency Inversion in practice. It
 * also keeps the domain unit-testable against a simple in-memory fake.
 */
export interface UrlRepository {
  /**
   * Persist a new shortened URL.
   * @throws ShortCodeCollisionError if the short code is already taken.
   */
  create(data: CreateShortenedUrl): Promise<ShortenedUrl>;

  /** Look up a shortened URL by its short code, or null if none exists. */
  findByShortCode(shortCode: string): Promise<ShortenedUrl | null>;

  /**
   * Atomically increment the click counter and return the updated record,
   * or null if no record matches the short code.
   */
  recordClick(shortCode: string): Promise<ShortenedUrl | null>;

  /** Return all shortened URLs, most recent first. */
  list(): Promise<ShortenedUrl[]>;
}
