/** Keyword search over name, item number, details and category. Runs on the server or in the browser. */
type Searchable = { name: string; sku: string; details: string; categoryPath: string[] };

export function search<T extends Searchable>(items: Iterable<T>, query: string, limit = 120): T[] {
  const tokens = query.toLowerCase().split(/\s+/).filter(Boolean);
  if (!tokens.length) return [];
  const scored: { p: T; score: number }[] = [];
  for (const p of items) {
    const name = p.name.toLowerCase();
    const sku = p.sku.toLowerCase();
    const hay = `${name} ${sku} ${p.details.toLowerCase()} ${p.categoryPath.join(" ")}`;
    if (!tokens.every((t) => hay.includes(t))) continue;
    let score = 0;
    for (const t of tokens) {
      if (sku === t) score += 100;
      if (name.includes(t)) score += 10;
      if (name.startsWith(t)) score += 5;
    }
    scored.push({ p, score });
  }
  scored.sort((a, b) => b.score - a.score || a.p.name.localeCompare(b.p.name));
  return scored.slice(0, limit).map((s) => s.p);
}
