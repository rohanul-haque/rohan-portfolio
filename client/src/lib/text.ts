/** "Rohanul Haque Rohan" → "RH" (first letters of the first two words). */
export function initials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => Array.from(w)[0]?.toUpperCase() ?? "")
    .join("");
}

/** True when the text is mostly Bangla script (used to switch paragraphs to the Bangla font). */
export function isBangla(text: string): boolean {
  const letters = text.match(/\p{L}/gu)?.length ?? 0;
  if (!letters) return false;
  return (text.match(/[ঀ-৿]/g)?.length ?? 0) / letters > 0.3;
}

const TILE_COLORS = ["bg-main", "bg-accent-yellow", "bg-accent-pink", "bg-accent-green"] as const;

/** Stable background colour class for a placeholder tile, picked from the text so it never changes between renders. */
export function tileColor(text: string): string {
  let hash = 0;
  for (const ch of text) hash = (hash * 31 + ch.codePointAt(0)!) % 1_000_003;
  return TILE_COLORS[hash % TILE_COLORS.length];
}

/** "https://github.com/rohanul" → "github.com/rohanul"; LinkedIn profiles shorten to "in/<handle>". Empty/invalid input → "". */
export function shortUrl(url: string | undefined | null): string {
  if (!url?.trim()) return "";
  try {
    const u = new URL(url.trim());
    const host = u.hostname.replace(/^www\./, "");
    const path = u.pathname.replace(/\/+$/, "");
    if (host.endsWith("linkedin.com") && path.startsWith("/in/")) return path.slice(1);
    return `${host}${path}`;
  } catch {
    return url.trim();
  }
}

/** "DhakaMart E-Commerce!" → "dhakamart-e-commerce" (same shape the API's slug rule accepts). */
export function slugify(text: string): string {
  return text
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 90);
}
