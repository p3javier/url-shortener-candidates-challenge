import { InvalidUrlError } from "./errors";

/** Upper bound on accepted URL length (matches common browser/CDN limits). */
export const MAX_URL_LENGTH = 2048;

/** Only real web links may be shortened — blocks javascript:, data:, file:, etc. */
const ALLOWED_PROTOCOLS = new Set(["http:", "https:"]);

/**
 * Validate and normalise a user-supplied URL.
 *
 * Doubles as a security control: rejecting non-http(s) protocols stops the
 * shortener being used to smuggle `javascript:`/`data:` payloads behind a
 * trusted-looking short link.
 *
 * @returns the normalised URL string.
 * @throws InvalidUrlError when the input is empty, too long, malformed, or uses
 *   a disallowed protocol.
 */
export function validateUrl(input: string): string {
  const trimmed = input?.trim();

  if (!trimmed) {
    throw new InvalidUrlError("URL is required");
  }
  if (trimmed.length > MAX_URL_LENGTH) {
    throw new InvalidUrlError(
      `URL must be at most ${MAX_URL_LENGTH} characters`,
    );
  }

  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    throw new InvalidUrlError(
      "Enter a valid URL, including http:// or https://",
    );
  }

  if (!ALLOWED_PROTOCOLS.has(parsed.protocol)) {
    throw new InvalidUrlError("Only http and https URLs are allowed");
  }

  return parsed.toString();
}
