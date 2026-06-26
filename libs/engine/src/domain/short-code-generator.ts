import { customAlphabet } from "nanoid";

/**
 * Produces a short code. Modelled as an injectable function so the strategy can
 * be swapped — and so tests can force collisions deterministically.
 */
export type ShortCodeGenerator = () => string;

/** URL-safe base62 alphabet — no padding, no reserved characters. */
const ALPHABET =
  "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz";

/**
 * 7 base62 characters ≈ 3.5 trillion combinations: a generous keyspace that
 * keeps collisions astronomically unlikely while staying short. (The original
 * intern version had a keyspace of 9.)
 */
export const SHORT_CODE_LENGTH = 7;

const nano = customAlphabet(ALPHABET, SHORT_CODE_LENGTH);

/**
 * Default generator. nanoid uses a cryptographically strong RNG (unlike
 * Math.random), so codes are unpredictable as well as collision-resistant.
 */
export const generateShortCode: ShortCodeGenerator = () => nano();
