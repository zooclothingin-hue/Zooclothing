import { upcoming } from "./commerce.mjs";

// Only product IDs stay in this tab. Ignore corrupt or unavailable storage.
export function recentViews(key, id) {
  try {
    const stored = JSON.parse(sessionStorage.getItem(key) || "[]");
    const ids = Array.isArray(stored) ? stored.filter((v) => typeof v === "string").slice(0, 12) : [];
    if (id === null) {
      sessionStorage.removeItem(key);
      return [];
    }
    if (!id || ids[0] === id) return ids;
    const next = [id, ...ids.filter((v) => v !== id)].slice(0, 12);
    sessionStorage.setItem(key, JSON.stringify(next));
    return next;
  } catch {
    return [];
  }
}

function affinity(p, q) {
  let score = 0;
  for (const [field, weight] of [
    ["category", 5],
    ["fit", 3],
    ["fabric", 2],
    ["color", 2],
  ]) {
    if (p[field] && p[field] === q[field]) score += weight;
  }
  if (!score) return 0;
  const priceGap = Math.abs(p.price - q.price) / Math.max(q.price, 1);
  return score + (priceGap <= 0.25 ? 2 : 0);
}

export function collections(
  catalog,
  { recent = [], bag = [], wishes = [], orders = [], exclude = [] },
  now = Date.now(),
) {
  const published = catalog.filter((p) => p.status === "published" && !upcoming(p, now));
  const index = new Map(published.map((p) => [p.id, p]));
  const available = (p) => p?.sizes?.some((size) => p.stock?.[size] > 0);
  const history = recent
    .map((id) => index.get(id))
    .filter(available)
    .slice(0, 4);
  const seeds = new Map();
  const blocked = new Set(exclude);
  function learn(id, weight) {
    const p = index.get(id);
    if (!p) return;
    seeds.set(p, Math.max(weight, seeds.get(p) || 0));
    blocked.add(id);
  }
  recent.slice(0, 12).forEach((id, i) => learn(id, 4 / (1 + i * 0.35)));
  bag.forEach((item) => learn(item.id, 5));
  wishes.slice(-12).forEach((item) => learn(item.id, 3));
  orders
    .filter((o) => o.status !== "Cancelled")
    .slice(0, 6)
    .forEach((o) => o.items?.forEach((item) => learn(item.productId, 2)));
  const ranked = [];
  for (const p of published) {
    if (blocked.has(p.id) || !available(p)) continue;
    let score = 0;
    for (const [q, weight] of seeds) score += weight * affinity(p, q);
    if (score > 0) ranked.push({ p, score });
  }
  const styles = new Set(),
    picks = [];
  for (const { p } of ranked.sort((a, b) => b.score - a.score)) {
    const key = p.styleId || p.id;
    if (styles.has(key)) continue;
    styles.add(key);
    picks.push(p);
    if (picks.length === 4) break;
  }
  return { history, picks };
}
