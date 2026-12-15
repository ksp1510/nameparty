export type SubmissionRow = {
  baby_name: string;
  baby_name_norm: string;
  guest_name: string;
  gender: string | null;
  created_at: string;
};

export type NameGroup = {
  baby_name: string; // the spelling guests used most (earliest wins a tie)
  baby_name_norm: string;
  count: number;
  genders: string[];
  guests: string[];
};

/**
 * Groups suggestions that are the same name ignoring case and spacing, most suggested
 * first. Each group is shown with the spelling guests used most, so one guest typing
 * "aarav" doesn't relabel a name everyone else wrote as "Aarav".
 */
export function groupSubmissions(rows: SubmissionRow[]): NameGroup[] {
  const chronological = [...rows].sort((a, b) => a.created_at.localeCompare(b.created_at));
  const groups = new Map<string, { spellings: Map<string, number>; count: number; genders: Set<string>; guests: Set<string> }>();

  for (const r of chronological) {
    const g = groups.get(r.baby_name_norm) ?? { spellings: new Map(), count: 0, genders: new Set(), guests: new Set() };
    g.count += 1;
    g.spellings.set(r.baby_name, (g.spellings.get(r.baby_name) ?? 0) + 1);
    if (r.gender) g.genders.add(r.gender);
    g.guests.add(r.guest_name);
    groups.set(r.baby_name_norm, g);
  }

  return Array.from(groups, ([norm, g]) => {
    // Map keeps insertion order, so on a tie the first spelling seen (the earliest) stays.
    let best = "";
    let bestCount = 0;
    for (const [spelling, n] of g.spellings) {
      if (n > bestCount) {
        best = spelling;
        bestCount = n;
      }
    }
    return { baby_name: best, baby_name_norm: norm, count: g.count, genders: [...g.genders], guests: [...g.guests] };
  }).sort((a, b) => b.count - a.count || a.baby_name.localeCompare(b.baby_name));
}
