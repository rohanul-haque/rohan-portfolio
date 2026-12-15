import type { VIDEO_PLATFORMS } from "../constants";

export type VideoPlatform = (typeof VIDEO_PLATFORMS)[number];

export type ParsedVideoUrl = {
  platform: VideoPlatform;
  externalId?: string;
  embedUrl?: string;
  /** Auto thumbnail (YouTube only). */
  thumbnailUrl?: string;
  /** YouTube Shorts and Instagram reels. */
  isReel?: boolean;
};

const YT_ID = /^[\w-]{11}$/;
const host = (u: URL) => u.hostname.toLowerCase().replace(/^(www|m|music)\./, "");

function youtube(u: URL): ParsedVideoUrl | null {
  const h = host(u);
  let id: string | undefined;
  let isReel = false;
  if (h === "youtu.be") id = u.pathname.split("/")[1];
  else if (h === "youtube.com" || h === "youtube-nocookie.com") {
    const [, first, second] = u.pathname.split("/");
    if (first === "watch") id = u.searchParams.get("v") ?? undefined;
    else if (first === "shorts") {
      id = second;
      isReel = true;
    }
    else if (first === "embed" || first === "live" || first === "v") id = second;
  } else return null;
  if (!id || !YT_ID.test(id)) return null;
  return {
    platform: "youtube",
    externalId: id,
    embedUrl: `https://www.youtube-nocookie.com/embed/${id}`,
    thumbnailUrl: `https://i.ytimg.com/vi/${id}/hqdefault.jpg`,
    ...(isReel && { isReel }),
  };
}

function facebook(u: URL, raw: string): ParsedVideoUrl | null {
  const h = host(u);
  if (h !== "facebook.com" && h !== "fb.watch" && h !== "fb.com") return null;
  return {
    platform: "facebook",
    embedUrl: `https://www.facebook.com/plugins/video.php?href=${encodeURIComponent(raw)}&show_text=false`,
  };
}

function instagram(u: URL): ParsedVideoUrl | null {
  if (host(u) !== "instagram.com") return null;
  const m = /(?:^|\/)(p|reels?|tv)\/([\w-]+)/.exec(u.pathname);
  if (!m) return { platform: "instagram" };
  return {
    platform: "instagram",
    externalId: m[2],
    embedUrl: `https://www.instagram.com/p/${m[2]}/embed`,
    ...(m[1]!.startsWith("reel") && { isReel: true }),
  };
}

function linkedin(u: URL, raw: string): ParsedVideoUrl | null {
  if (host(u) !== "linkedin.com") return null;
  let decoded = raw;
  try {
    decoded = decodeURIComponent(raw);
  } catch {
    /* keep raw */
  }
  const urn = /urn:li:(activity|ugcPost|share):\d+/.exec(decoded)?.[0];
  // https://www.linkedin.com/posts/name_title-activity-7123456789012345678-abcd
  const activity = urn ? undefined : /activity-(\d+)/.exec(u.pathname)?.[1];
  const id = urn ?? (activity ? `urn:li:activity:${activity}` : undefined);
  if (!id) return { platform: "linkedin" };
  return { platform: "linkedin", externalId: id, embedUrl: `https://www.linkedin.com/embed/feed/update/${id}` };
}

function vimeo(u: URL): ParsedVideoUrl | null {
  const h = host(u);
  if (h !== "vimeo.com" && h !== "player.vimeo.com") return null;
  const id = /(?:^|\/)(\d{5,})(?:\/|$)/.exec(u.pathname)?.[1];
  if (!id) return { platform: "vimeo" };
  return { platform: "vimeo", externalId: id, embedUrl: `https://player.vimeo.com/video/${id}` };
}

/** Detects the platform of a pasted link and derives its embed URL. Unknown links → platform "other". Pure: safe in the browser. */
export function parseVideoUrl(input: string): ParsedVideoUrl {
  const raw = input.trim();
  let u: URL;
  try {
    u = new URL(raw);
  } catch {
    return { platform: "other" };
  }
  if (u.protocol !== "https:" && u.protocol !== "http:") return { platform: "other" };
  return youtube(u) ?? facebook(u, raw) ?? instagram(u) ?? linkedin(u, raw) ?? vimeo(u) ?? { platform: "other" };
}
