export function readingTime(htmlOrText: string): number {
  const text = htmlOrText.replace(/<[^>]*>/g, " ").trim();
  const words = text ? text.split(/\s+/).length : 0;
  return Math.max(1, Math.ceil(words / 200));
}
