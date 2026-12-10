// Shared fuzzy search scoring — used client-side (live suggestions) and
// server-side (menu/homepage filtering) so results stay consistent.

export type Searchable = {
  name: string;
  description?: string | null;
  category?: string | null;
};

function normalize(s: string): string {
  return s.toLowerCase().trim().replace(/[^a-z0-9\s]/g, " ").replace(/\s+/g, " ");
}

/** Levenshtein distance with early exit (max `max` — returns max+1 if exceeded). */
function levenshtein(a: string, b: string, max = 3): number {
  if (Math.abs(a.length - b.length) > max) return max + 1;
  let prev = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const cur = [i];
    let rowMin = i;
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + cost);
      if (cur[j] < rowMin) rowMin = cur[j];
    }
    if (rowMin > max) return max + 1;
    prev = cur;
  }
  return prev[b.length];
}

/** True if every character of `q` appears in order inside `text` (subsequence). */
function isSubsequence(q: string, text: string): boolean {
  let i = 0;
  for (let j = 0; j < text.length && i < q.length; j++) {
    if (text[j] === q[i]) i++;
  }
  return i === q.length;
}

/**
 * Score how well `query` matches an item. Higher = better.
 * Returns 0 when there is no plausible match.
 *
 * Tiers:
 *  100  exact name match
 *   90  name starts with query
 *   80  query is a word inside the name
 *   70  substring anywhere in name/description/category
 *   60  word-prefix match (e.g. "sha" → "shawarma")
 *   50  fuzzy: every word of query is within edit-distance 2 of a name word
 *   40  subsequence match (letters in order, typos allowed between)
 *   20  fuzzy against description/category only
 */
export function fuzzyScore(query: string, item: Searchable): number {
  const q = normalize(query);
  if (!q) return 1; // empty query matches everything weakly
  const name = normalize(item.name);
  const desc = normalize(item.description || "");
  const cat = normalize(item.category || "");
  const hay = `${name} ${desc} ${cat}`;

  if (name === q) return 100;
  if (name.startsWith(q)) return 90;
  if (name.includes(` ${q}`)) return 80;
  if (name.includes(q)) return 70;

  const qWords = q.split(" ").filter(Boolean);
  const nameWords = name.split(" ");

  // word-prefix: any name word starts with any query word
  if (qWords.some(qw => nameWords.some(nw => nw.startsWith(qw)))) return 60;

  // typo tolerance: each query word within edit distance 2 of some name word
  const typoHit = qWords.every(qw =>
    nameWords.some(nw => (nw.length <= qw.length + 2 && levenshtein(qw, nw, 2) <= 2)) ||
    (name.length <= q.length + 3 && levenshtein(q, name, 2) <= 2)
  );
  if (typoHit) return 50;

  // letters-in-order (handles "swarma" → "shawarma"-ish and multi-word)
  const compactQ = q.replace(/\s/g, "");
  if (compactQ.length >= 3 && isSubsequence(compactQ, name.replace(/\s/g, ""))) return 40;

  // weak: matched only description/category, possibly typo'd
  if (qWords.some(qw => (desc + " " + cat).includes(qw))) return 20;

  return 0;
}

/** Filter + sort a list by fuzzy score (best first). Cutoff = minimum score. */
export function fuzzyFilter<T extends Searchable>(items: T[], query: string, cutoff = 20): T[] {
  if (!query.trim()) return items;
  return items
    .map(it => ({ it, s: fuzzyScore(query, it) }))
    .filter(x => x.s >= cutoff)
    .sort((a, b) => b.s - a.s)
    .map(x => x.it);
}
