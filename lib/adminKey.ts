import crypto from "crypto";

export function hashAdminKey(key: string): string {
  return crypto.createHash("sha256").update(key).digest("hex");
}

/** Compares a presented admin key with the stored hash in constant time. */
export function adminKeyMatches(key: string, storedHash: string | null | undefined): boolean {
  if (!key || !storedHash) return false;
  const a = Buffer.from(hashAdminKey(key), "hex");
  const b = Buffer.from(storedHash, "hex");
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

/** Constant-time string comparison, for the create-event password. */
export function secretEquals(given: string, expected: string): boolean {
  const a = crypto.createHash("sha256").update(given).digest();
  const b = crypto.createHash("sha256").update(expected).digest();
  return crypto.timingSafeEqual(a, b);
}
