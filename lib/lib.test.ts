import { describe, expect, it } from "vitest";
import { adminKeyMatches, hashAdminKey, secretEquals } from "./adminKey";
import { isAcceptingSubmissions } from "./eventStatus";
import { normalizeBabyName, normalizeGuestName } from "./normalize";
import { randomSlug } from "./slug";

describe("isAcceptingSubmissions", () => {
  const now = Date.parse("2026-01-01T12:00:00Z");
  it("is closed when the host closed it, even with time left", () => {
    expect(isAcceptingSubmissions({ is_open: false, close_at: "2026-01-02T00:00:00Z" }, now)).toBe(false);
  });
  it("is closed once the timer runs out", () => {
    expect(isAcceptingSubmissions({ is_open: true, close_at: "2026-01-01T11:59:59Z" }, now)).toBe(false);
  });
  it("is open with time left or no timer", () => {
    expect(isAcceptingSubmissions({ is_open: true, close_at: "2026-01-01T12:00:01Z" }, now)).toBe(true);
    expect(isAcceptingSubmissions({ is_open: true, close_at: null }, now)).toBe(true);
  });
});

describe("admin keys", () => {
  it("matches only the right key", () => {
    const hash = hashAdminKey("secret-key");
    expect(adminKeyMatches("secret-key", hash)).toBe(true);
    expect(adminKeyMatches("wrong", hash)).toBe(false);
    expect(adminKeyMatches("", hash)).toBe(false);
    expect(adminKeyMatches("secret-key", "not-hex")).toBe(false);
  });
  it("compares the create password", () => {
    expect(secretEquals("pw", "pw")).toBe(true);
    expect(secretEquals("pw", "pw2")).toBe(false);
  });
});

describe("names", () => {
  it("groups duplicates regardless of case and spacing", () => {
    expect(normalizeBabyName("  Mary   Ann ")).toBe(normalizeBabyName("mary ann"));
    expect(normalizeGuestName("  Aunt   Sue ")).toBe("Aunt Sue");
  });
});

describe("randomSlug", () => {
  it("uses only easy-to-read characters", () => {
    const slug = randomSlug(200);
    expect(slug).toHaveLength(200);
    expect(slug).toMatch(/^[A-HJ-NP-Z2-9]+$/);
  });
});
