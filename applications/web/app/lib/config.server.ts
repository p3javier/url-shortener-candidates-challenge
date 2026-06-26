/** Public base URL (trailing slashes stripped), used to build absolute short links. */
export function getBaseUrl(): string {
  return (process.env.PUBLIC_URL ?? "").replace(/\/+$/, "");
}

/** Build the absolute short URL for a code, e.g. http://localhost:3000/s/abc123. */
export function buildShortUrl(shortCode: string): string {
  const base = getBaseUrl();
  return base ? `${base}/s/${shortCode}` : `/s/${shortCode}`;
}
