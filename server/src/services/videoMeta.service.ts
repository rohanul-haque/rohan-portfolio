import { parseVideoUrl } from "@/shared";

export type VideoMeta = {
  title?: string;
  description?: string;
  /** A picture of the video. For YouTube it is derived from the id; for the rest it comes from the page's Open Graph tags. */
  thumbnailUrl?: string;
  /** "mm:ss" or "h:mm:ss". */
  duration?: string;
  views?: number;
};

/** Hosts the server may fetch. Anything else is refused, so a pasted link can never point the server at an internal address. */
const ALLOWED = ["youtube.com", "youtu.be", "youtube-nocookie.com", "facebook.com", "fb.watch", "fb.com", "instagram.com", "linkedin.com", "vimeo.com"];
const MAX_BYTES = 1_500_000;
const TIMEOUT_MS = 8_000;

export function isAllowedVideoHost(raw: string): boolean {
  try {
    const u = new URL(raw);
    if (u.protocol !== "https:" && u.protocol !== "http:") return false;
    const h = u.hostname.toLowerCase();
    return ALLOWED.some((d) => h === d || h.endsWith(`.${d}`));
  } catch {
    return false;
  }
}

const decode = (s: string) =>
  s
    .replace(/&#x([0-9a-f]+);/gi, (_, h: string) => String.fromCodePoint(parseInt(h, 16)))
    .replace(/&#(\d+);/g, (_, d: string) => String.fromCodePoint(Number(d)))
    .replace(/&quot;/g, '"')
    .replace(/&apos;|&#39;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&amp;/g, "&");

/** Value of `<meta property|name|itemprop="key" content="…">`, in either attribute order. */
export function metaTag(html: string, key: string): string | undefined {
  const k = key.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const a = new RegExp(`<meta[^>]+(?:property|name|itemprop)=["']${k}["'][^>]*?content=["']([^"']*)["']`, "i").exec(html);
  const b = new RegExp(`<meta[^>]+content=["']([^"']*)["'][^>]*?(?:property|name|itemprop)=["']${k}["']`, "i").exec(html);
  const value = a?.[1] ?? b?.[1];
  return value ? decode(value).trim() || undefined : undefined;
}

export function formatDuration(totalSeconds: number): string | undefined {
  if (!Number.isFinite(totalSeconds) || totalSeconds <= 0) return undefined;
  const s = Math.round(totalSeconds);
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = String(s % 60).padStart(2, "0");
  return h > 0 ? `${h}:${String(m).padStart(2, "0")}:${sec}` : `${m}:${sec}`;
}

/** "2.8M" → 2800000, "1,234" → 1234, "950" → 950. */
export function parseCount(text: string): number | undefined {
  const m = /^([\d.,]+)\s*([KMB])?$/i.exec(text.trim());
  if (!m) return undefined;
  const n = Number(m[1]!.replace(/,/g, ""));
  if (!Number.isFinite(n)) return undefined;
  const mult = { K: 1e3, M: 1e6, B: 1e9 }[(m[2] ?? "").toUpperCase() as "K" | "M" | "B"] ?? 1;
  return Math.round(n * mult);
}

/**
 * Facebook titles read "9.2K views · 143 reactions | The caption…". The leading numbers are the video's own, so views
 * are taken from them and the title becomes the first line of the caption.
 */
function splitFacebookTitle(title: string): { title: string; views?: number } {
  const stats = /^((?:[\d.,]+[KMB]?\s+(?:views?|plays?|reactions?|likes?|comments?|shares?)\s*(?:·|&#xb7;)?\s*)+)\|\s*/i.exec(title);
  const views = stats ? parseCount(/([\d.,]+[KMB]?)\s+(?:views?|plays?)/i.exec(stats[1]!)?.[1] ?? "") : undefined;
  const caption = (stats ? title.slice(stats[0].length) : title).replace(/\s*\|\s*Facebook$/i, "");
  return { title: caption.split(/\r?\n/)[0]!.trim(), views };
}

/** Reads what the page itself says about the video. Pure, so it can be tested without any network. */
export function parseVideoPage(html: string, platform: ReturnType<typeof parseVideoUrl>["platform"]): VideoMeta {
  const meta: VideoMeta = {};
  const title = metaTag(html, "og:title") ?? metaTag(html, "twitter:title");
  let titleViews: number | undefined;
  if (title) {
    if (platform === "youtube") meta.title = title.replace(/\s*-\s*YouTube$/i, "");
    else {
      const split = splitFacebookTitle(title);
      meta.title = split.title;
      titleViews = split.views;
    }
  }
  const description = metaTag(html, "og:description") ?? metaTag(html, "description");
  if (description) meta.description = description;
  const image = metaTag(html, "og:image") ?? metaTag(html, "twitter:image");
  if (image && /^https?:\/\//i.test(image)) meta.thumbnailUrl = image;

  const seconds =
    Number(/"lengthSeconds":"(\d+)"/.exec(html)?.[1]) ||
    Number(metaTag(html, "video:duration") ?? metaTag(html, "og:video:duration")) ||
    Number(/"duration":\s*"?(\d{1,6})"?[,}]/.exec(html)?.[1]) ||
    undefined;
  const duration = seconds ? formatDuration(seconds) : undefined;
  if (duration) meta.duration = duration;

  // Views: YouTube states them outright; other sites only sometimes, as schema.org watch statistics.
  const views =
    Number(/"viewCount":"(\d+)"/.exec(html)?.[1]) ||
    Number(metaTag(html, "interactionCount")) ||
    Number(/WatchAction[\s\S]{0,160}?"userInteractionCount":\s*"?(\d+)/.exec(html)?.[1]) ||
    Number(/"userInteractionCount":\s*"?(\d+)"?[\s\S]{0,160}?WatchAction/.exec(html)?.[1]) ||
    titleViews ||
    // Instagram and others put it in the short preview text ("12K views · 340 likes").
    parseCount(/([\d.,]+[KMB]?)\s+(?:views?|plays?)\b/i.exec(`${description ?? ""} ${metaTag(html, "twitter:description") ?? ""}`)?.[1] ?? "") ||
    undefined;
  if (views) meta.views = views;
  return meta;
}

async function readLimited(res: Response): Promise<string> {
  const reader = res.body?.getReader();
  if (!reader) return "";
  const chunks: Uint8Array[] = [];
  let size = 0;
  while (size < MAX_BYTES) {
    const { done, value } = await reader.read();
    if (done || !value) break;
    chunks.push(value);
    size += value.byteLength;
  }
  void reader.cancel().catch(() => undefined);
  return Buffer.concat(chunks).toString("utf8");
}

/**
 * Looks the video up from its link: title, description, picture, length and view count, as far as the platform
 * shows them to a visitor. Best effort: a login wall or a changed page just means fewer fields; it never throws.
 */
export async function fetchVideoMeta(url: string): Promise<VideoMeta> {
  const parsed = parseVideoUrl(url);
  if (!isAllowedVideoHost(url)) return {};
  // Shorts open the normal watch page, which carries the same data.
  const target = parsed.platform === "youtube" && parsed.externalId ? `https://www.youtube.com/watch?v=${parsed.externalId}` : url;
  // Facebook and Instagram only show their preview tags to their own link crawler.
  const userAgent =
    parsed.platform === "facebook" || parsed.platform === "instagram"
      ? "facebookexternalhit/1.1 (+http://www.facebook.com/externalhit_uatext.php)"
      : "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36";
  try {
    const res = await fetch(target, {
      headers: { "user-agent": userAgent, "accept-language": "en-US,en;q=0.9", accept: "text/html,application/xhtml+xml" },
      redirect: "follow",
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    // A redirect (fb.watch → facebook.com) must still land on an allowed site.
    if (!res.ok || !isAllowedVideoHost(res.url || target)) return {};
    const meta = parseVideoPage(await readLimited(res), parsed.platform);
    if (parsed.platform === "youtube" && parsed.thumbnailUrl) meta.thumbnailUrl = parsed.thumbnailUrl;
    return meta;
  } catch {
    return parsed.thumbnailUrl ? { thumbnailUrl: parsed.thumbnailUrl } : {};
  }
}
