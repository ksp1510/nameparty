import { describe, expect, it } from "vitest";
import { groupSubmissions, type SubmissionRow } from "./groupSubmissions";
import { normalizeBabyName } from "./normalize";

let t = 0;
const row = (baby_name: string, guest_name: string, gender: string | null = null): SubmissionRow => ({
  baby_name,
  baby_name_norm: normalizeBabyName(baby_name),
  guest_name,
  gender,
  created_at: new Date(Date.UTC(2026, 0, 1, 0, 0, t++)).toISOString(),
});

describe("groupSubmissions", () => {
  it("groups the same name typed differently, most suggested first", () => {
    const groups = groupSubmissions([row("Mira", "C", "girl"), row("Aarav", "A", "boy"), row("aarav", "B")]);
    expect(groups.map((g) => [g.baby_name, g.count])).toEqual([["Aarav", 2], ["Mira", 1]]);
    expect(groups[0].guests).toEqual(["A", "B"]);
    expect(groups[0].genders).toEqual(["boy"]);
  });

  it("labels a group with the spelling used most, the earliest on a tie", () => {
    expect(groupSubmissions([row("aarav", "A"), row("Aarav", "B"), row("Aarav", "C")])[0].baby_name).toBe("Aarav");
    expect(groupSubmissions([row("Aarav", "A"), row("aarav", "B")])[0].baby_name).toBe("Aarav");
  });

  it("does not depend on the order rows arrive in", () => {
    const rows = [row("Aarav", "A"), row("aarav", "B")];
    expect(groupSubmissions([...rows].reverse())[0].baby_name).toBe("Aarav");
  });
});
