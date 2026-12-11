import { POST_LANGUAGES } from "@rohan/shared";

export type PostLanguage = (typeof POST_LANGUAGES)[number];

const ENTITIES: Record<string, string> = { "&amp;": "&", "&lt;": "<", "&gt;": ">", "&quot;": '"', "&#39;": "'", "&nbsp;": " " };

/** Plain text of (already sanitised) HTML: tags become spaces, entities decoded, whitespace collapsed. */
export function htmlToText(html: string): string {
  return html
    .replace(/<[^>]*>/g, " ")
    .replace(/&(?:amp|lt|gt|quot|#39|nbsp);/g, (m) => ENTITIES[m] ?? m)
    .replace(/\s+/g, " ")
    .trim();
}

/** "bn" when more than 30% of letters are Bangla, "mixed" from 5%, otherwise "en". */
export function detectLanguage(text: string): PostLanguage {
  const letters = text.match(/\p{L}/gu)?.length ?? 0;
  if (!letters) return "en";
  const bangla = text.match(/[ঀ-৿]/g)?.length ?? 0;
  const ratio = bangla / letters;
  if (ratio > 0.3) return "bn";
  if (ratio >= 0.05) return "mixed";
  return "en";
}

export function deriveExcerpt(text: string, max = 180): string {
  const chars = Array.from(text);
  return chars.length <= max ? text : `${chars.slice(0, max).join("").trimEnd()}…`;
}
