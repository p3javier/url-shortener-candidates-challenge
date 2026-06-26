import {
  ShortCodeCollisionError,
  ShortCodeGenerationError,
  UrlNotFoundError,
} from "../domain/errors";
import {
  generateShortCode,
  type ShortCodeGenerator,
} from "../domain/short-code-generator";
import type { ShortenedUrl } from "../domain/shortened-url";
import type { UrlRepository } from "../domain/url-repository";
import { validateUrl } from "../domain/url-validator";

/** Retry budget for the (very rare) event of a generated code colliding. */
const MAX_GENERATION_ATTEMPTS = 5;

/**
 * Application service orchestrating the URL-shortening use cases.
 *
 * Depends only on the {@link UrlRepository} port and a {@link ShortCodeGenerator},
 * both injected — no knowledge of HTTP, React Router, or the database. That
 * keeps the business rules isolated, testable, and reusable.
 */
export class UrlShortenerService {
  constructor(
    private readonly repository: UrlRepository,
    private readonly generateCode: ShortCodeGenerator = generateShortCode,
  ) {}

  /**
   * Validate a raw URL and persist it under a freshly generated short code,
   * retrying on the rare chance of a code collision.
   */
  async shorten(rawUrl: string): Promise<ShortenedUrl> {
    const originalUrl = validateUrl(rawUrl);

    for (let attempt = 0; attempt < MAX_GENERATION_ATTEMPTS; attempt++) {
      const shortCode = this.generateCode();
      try {
        return await this.repository.create({ shortCode, originalUrl });
      } catch (error) {
        if (error instanceof ShortCodeCollisionError) continue;
        throw error;
      }
    }

    throw new ShortCodeGenerationError();
  }

  /**
   * Resolve a short code to its destination, recording the click as a side
   * effect.
   * @returns the original URL.
   * @throws UrlNotFoundError if the code is unknown.
   */
  async visit(shortCode: string): Promise<string> {
    const updated = await this.repository.recordClick(shortCode);
    if (!updated) {
      throw new UrlNotFoundError(shortCode);
    }
    return updated.originalUrl;
  }

  /** List all shortened URLs (most recent first) for the statistics view. */
  list(): Promise<ShortenedUrl[]> {
    return this.repository.list();
  }
}
