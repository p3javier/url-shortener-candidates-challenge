/** The user-supplied URL failed validation (empty, malformed, or disallowed protocol). */
export class InvalidUrlError extends Error {
  constructor(message = "The provided URL is invalid") {
    super(message);
    this.name = "InvalidUrlError";
  }
}

/** No shortened URL exists for the requested short code. */
export class UrlNotFoundError extends Error {
  constructor(shortCode: string) {
    super(`No URL found for short code "${shortCode}"`);
    this.name = "UrlNotFoundError";
  }
}

/**
 * A generated short code collided with an existing one. Adapters translate
 * their storage-specific unique-constraint errors into this domain error so
 * the service can transparently retry with a fresh code.
 */
export class ShortCodeCollisionError extends Error {
  constructor(shortCode: string) {
    super(`Short code "${shortCode}" already exists`);
    this.name = "ShortCodeCollisionError";
  }
}

/** Repeated collisions exhausted the retry budget while generating a code. */
export class ShortCodeGenerationError extends Error {
  constructor() {
    super("Could not generate a unique short code, please try again");
    this.name = "ShortCodeGenerationError";
  }
}
