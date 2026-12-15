import type { COUNTER_COLORS, COUNTER_SOURCES, COUNTER_SUFFIXES } from "@/shared";

export type CounterColor = (typeof COUNTER_COLORS)[number];
export type CounterSuffix = (typeof COUNTER_SUFFIXES)[number];
export type CounterSource = (typeof COUNTER_SOURCES)[number];

/** A counter as returned by `GET /admin/counters` (display order). `value` is the stored number, not the live one. */
export type AdminCounter = {
  _id: string;
  label: string;
  value: number;
  suffix: CounterSuffix;
  autoSource: CounterSource | null;
  color: CounterColor;
  isVisible: boolean;
  order: number;
};

/** One editable row. `_id` is missing until a new row has been saved; `key` is stable for React and drag-and-drop. */
export type CounterDraft = {
  key: string;
  _id?: string;
  label: string;
  /** "manual" = the owner types the number; otherwise the live count of published items. */
  source: "manual" | CounterSource;
  /** Kept as text while typing. */
  value: string;
  suffix: CounterSuffix;
  color: CounterColor;
  isVisible: boolean;
};

export const COUNTERS_QUERY_KEY = ["admin", "counters"] as const;
export const LIVE_COUNTS_QUERY_KEY = ["admin", "counter-live-counts"] as const;

export const SOURCE_LABELS: Record<CounterDraft["source"], string> = {
  manual: "Manual (I type it)",
  projects: "Auto: projects",
  posts: "Auto: blog posts",
  videos: "Auto: videos",
};

export const COLOR_LABELS: Record<CounterColor, { label: string; swatch: string }> = {
  main: { label: "Blue", swatch: "bg-main" },
  yellow: { label: "Yellow", swatch: "bg-accent-yellow" },
  pink: { label: "Pink", swatch: "bg-accent-pink" },
  green: { label: "Green", swatch: "bg-accent-green" },
};

export const toDraft = (c: AdminCounter): CounterDraft => ({
  key: c._id,
  _id: c._id,
  label: c.label,
  source: c.autoSource ?? "manual",
  value: String(c.value),
  suffix: c.suffix,
  color: c.color,
  isVisible: c.isVisible,
});

/** Request body for create / update. Auto counters keep the typed number too, so switching back to manual is lossless. */
export const toBody = (d: CounterDraft) => ({
  label: d.label,
  value: d.value.trim() === "" ? Number.NaN : Number(d.value),
  suffix: d.suffix,
  color: d.color,
  isVisible: d.isVisible,
  autoSource: d.source === "manual" ? null : d.source,
});
