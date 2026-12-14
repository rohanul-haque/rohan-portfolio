export type ListParams = Record<string, string | number | undefined | null>;

/** Builds `/base?x=1&y=2`, dropping empty values and anything equal to its default (so canonical URLs stay short). */
export function listHref(basePath: string, params: ListParams, defaults: ListParams = {}): string {
  const qs = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value === undefined || value === null || value === "") continue;
    if (defaults[key] !== undefined && String(defaults[key]) === String(value)) continue;
    qs.set(key, String(value));
  }
  const s = qs.toString();
  return s ? `${basePath}?${s}` : basePath;
}

/** First value of a search param, trimmed; arrays collapse to their first item. */
export function firstParam(value: string | string[] | undefined): string {
  return (Array.isArray(value) ? value[0] : value)?.trim() ?? "";
}

/** A positive integer page number, 1 when missing or invalid. */
export function pageParam(value: string | string[] | undefined): number {
  const n = Number.parseInt(firstParam(value), 10);
  return Number.isFinite(n) && n >= 1 ? Math.min(n, 10_000) : 1;
}
