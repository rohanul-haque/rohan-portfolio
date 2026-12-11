import { parseVideoUrl } from "@rohan/shared";
import { describe, expect, it } from "vitest";

describe("parseVideoUrl", () => {
  const yt = (id: string) => ({
    platform: "youtube",
    externalId: id,
    embedUrl: `https://www.youtube-nocookie.com/embed/${id}`,
    thumbnailUrl: `https://i.ytimg.com/vi/${id}/hqdefault.jpg`,
  });

  it.each([
    ["https://www.youtube.com/watch?v=abc123def45", "abc123def45"],
    ["https://youtube.com/watch?v=abc123def45&t=30s", "abc123def45"],
    ["https://m.youtube.com/watch?feature=share&v=abc123def45", "abc123def45"],
    ["https://youtu.be/abc123def45", "abc123def45"],
    ["https://youtu.be/abc123def45?si=xyz", "abc123def45"],
    ["https://www.youtube.com/embed/abc123def45", "abc123def45"],
    ["https://www.youtube.com/live/abc123def45", "abc123def45"],
  ])("YouTube %s", (url, id) => {
    expect(parseVideoUrl(url)).toEqual(yt(id));
  });

  it("YouTube Shorts → isReel", () => {
    expect(parseVideoUrl("https://www.youtube.com/shorts/abc123def45")).toEqual({ ...yt("abc123def45"), isReel: true });
  });

  it("rejects a YouTube link without a valid id", () => {
    expect(parseVideoUrl("https://www.youtube.com/watch?v=short").platform).toBe("other");
    expect(parseVideoUrl("https://www.youtube.com/").platform).toBe("other");
  });

  it("Facebook → plugin embed with the encoded href", () => {
    const url = "https://www.facebook.com/someone/videos/1234567890/";
    expect(parseVideoUrl(url)).toEqual({
      platform: "facebook",
      embedUrl: `https://www.facebook.com/plugins/video.php?href=${encodeURIComponent(url)}&show_text=false`,
    });
    expect(parseVideoUrl("https://fb.watch/abcDEF/").platform).toBe("facebook");
  });

  it("Instagram p / reel → embed; reel flagged", () => {
    expect(parseVideoUrl("https://www.instagram.com/p/Cx_AbC12/")).toEqual({
      platform: "instagram", externalId: "Cx_AbC12", embedUrl: "https://www.instagram.com/p/Cx_AbC12/embed",
    });
    expect(parseVideoUrl("https://www.instagram.com/reel/Cx_AbC12/?igsh=1")).toMatchObject({
      platform: "instagram", embedUrl: "https://www.instagram.com/p/Cx_AbC12/embed", isReel: true,
    });
    expect(parseVideoUrl("https://www.instagram.com/rohan/")).toEqual({ platform: "instagram" });
  });

  it("LinkedIn urn (plain and url-encoded) and activity slug → embed", () => {
    const urn = "urn:li:activity:7123456789012345678";
    const expected = { platform: "linkedin", externalId: urn, embedUrl: `https://www.linkedin.com/embed/feed/update/${urn}` };
    expect(parseVideoUrl(`https://www.linkedin.com/feed/update/${urn}/`)).toEqual(expected);
    expect(parseVideoUrl(`https://www.linkedin.com/feed/update/${encodeURIComponent(urn)}`)).toEqual(expected);
    expect(parseVideoUrl("https://www.linkedin.com/posts/rohan_title-activity-7123456789012345678-abCd")).toEqual(expected);
    expect(parseVideoUrl("https://www.linkedin.com/feed/update/urn:li:ugcPost:99887766")).toMatchObject({
      externalId: "urn:li:ugcPost:99887766",
    });
    expect(parseVideoUrl("https://www.linkedin.com/in/rohan")).toEqual({ platform: "linkedin" });
  });

  it("Vimeo → player embed", () => {
    expect(parseVideoUrl("https://vimeo.com/123456789")).toEqual({
      platform: "vimeo", externalId: "123456789", embedUrl: "https://player.vimeo.com/video/123456789",
    });
    expect(parseVideoUrl("https://vimeo.com/channels/staffpicks/123456789").externalId).toBe("123456789");
  });

  it("unknown, malformed and non-http links → other", () => {
    expect(parseVideoUrl("https://example.com/video.mp4")).toEqual({ platform: "other" });
    expect(parseVideoUrl("not a url")).toEqual({ platform: "other" });
    expect(parseVideoUrl("javascript:alert(1)")).toEqual({ platform: "other" });
    expect(parseVideoUrl("https://evil.com/?u=https://youtu.be/abc123def45")).toEqual({ platform: "other" });
  });
});
