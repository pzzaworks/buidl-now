const UINT32_RANGE = 2 ** 32;

/**
 * Returns a uniformly distributed integer in [0, max) drawn from
 * crypto.getRandomValues. Values from the incomplete top bucket of the 32-bit
 * range are rejected and redrawn, so `value % max` carries no modulo bias.
 */
export function secureRandomInt(max: number): number {
  if (!Number.isInteger(max) || max <= 0 || max > UINT32_RANGE) {
    throw new RangeError(`max must be an integer between 1 and ${UINT32_RANGE}`);
  }

  const limit = UINT32_RANGE - (UINT32_RANGE % max);
  const buffer = new Uint32Array(1);
  do {
    crypto.getRandomValues(buffer);
  } while (buffer[0] >= limit);

  return buffer[0] % max;
}

/**
 * Builds a string of `length` characters, each picked uniformly from `charset`.
 */
export function secureRandomString(charset: string, length: number): string {
  const chars = Array.from(charset);
  if (chars.length === 0) {
    throw new RangeError("charset must not be empty");
  }

  let result = "";
  for (let i = 0; i < length; i++) {
    result += chars[secureRandomInt(chars.length)];
  }
  return result;
}
