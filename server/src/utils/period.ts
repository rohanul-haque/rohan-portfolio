const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

/** "2023-01-15" → "Jan 2023". The date is read as plain text, so no timezone can shift the month. */
function monthYear(date: string): string {
  const [year, month] = date.split("-");
  return `${MONTHS[Number(month) - 1] ?? ""} ${year}`.trim();
}

/** "Jan 2023 — Present" or "Jan 2021 — Mar 2023": the text shown on the public timeline. */
export function formatPeriod(startDate: string, endDate?: string | null): string {
  return `${monthYear(startDate)} — ${endDate ? monthYear(endDate) : "Present"}`;
}
