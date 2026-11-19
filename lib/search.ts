// Hebrew-aware matching for the authority search box.

/** Lowercase; drop niqqud, quotes/geresh/hyphens and spaces; fold the double-yod spelling. */
export function normalizeHe(input: string): string {
  return input
    .toLowerCase()
    .replace(/[֑-ׇ]/g, "")
    .replace(/[\s"'`׳״’”“\-–־.,()]/g, "")
    .replace(/יי/g, "י");
}

export type Searchable = { code: number; name: string };

/** Names starting with the query first, then names containing it; alphabetical within each group. */
export function searchAuthorities<T extends Searchable>(items: T[], query: string, limit = 8): T[] {
  const q = normalizeHe(query);
  if (!q) return [];
  const starts: T[] = [];
  const contains: T[] = [];
  for (const item of items) {
    const n = normalizeHe(item.name);
    if (n.startsWith(q)) starts.push(item);
    else if (n.includes(q)) contains.push(item);
  }
  return [...starts, ...contains].slice(0, limit);
}
