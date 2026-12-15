export { cn } from "cn";

const BANGLA = /[ঀ-৿]/;

export function isBangla(text: string): boolean {
  return BANGLA.test(text);
}

const compact = new Intl.NumberFormat("en", { notation: "compact" });

export function formatCompact(n: number): string {
  return compact.format(n);
}

const dateFormat = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "2-digit",
  year: "numeric",
  timeZone: "Asia/Dhaka",
});

/** "Dec 04, 2026" in Asia/Dhaka. */
export function formatDate(date: Date | string | number): string {
  return dateFormat.format(new Date(date));
}
