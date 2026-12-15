/**
 * Turns a pasted Google Maps link into an address that can be embedded without an API key.
 * Understands the usual desktop links ("…/@25.73,88.83,85m/…", "…/place/…/@lat,lng,17z", "?q=lat,lng"); short
 * share links (maps.app.goo.gl) carry no coordinates, so they cannot be embedded and give `null`.
 */
export function mapEmbedUrl(link: string | undefined | null): string | null {
  if (!link) return null;
  let url: URL;
  try {
    url = new URL(link.trim());
  } catch {
    return null;
  }
  if (!/(^|\.)google\.[a-z.]+$/i.test(url.hostname) || !url.pathname.startsWith("/maps")) return null;

  const at = /@(-?\d+(?:\.\d+)?),(-?\d+(?:\.\d+)?)(?:,(\d+(?:\.\d+)?)([mz]))?/.exec(url.pathname);
  const q = /^(-?\d+(?:\.\d+)?),\s*(-?\d+(?:\.\d+)?)$/.exec(url.searchParams.get("q") ?? url.searchParams.get("ll") ?? "");
  const lat = at?.[1] ?? q?.[1];
  const lng = at?.[2] ?? q?.[2];
  if (!lat || !lng) return null;

  // "85m" is the camera height in metres, "17z" a zoom level; both become an embed zoom.
  const amount = Number(at?.[3]);
  const zoom = at?.[4] === "z" ? Math.min(21, Math.max(3, Math.round(amount))) : at?.[4] === "m" ? (amount <= 150 ? 19 : amount <= 600 ? 17 : 15) : 17;
  // "!1e3" in the link's data part is the satellite layer.
  const satellite = /!1e3\b/.test(url.pathname) || url.searchParams.get("t") === "k";
  return `https://www.google.com/maps?q=${lat},${lng}&z=${zoom}&t=${satellite ? "k" : "m"}&output=embed`;
}
