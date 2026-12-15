import { describe, expect, it } from "vitest";
import { formatDuration, isAllowedVideoHost, metaTag, parseCount, parseVideoPage } from "@/services/videoMeta.service";

describe("videoMeta (page parsing, no network)", () => {
  it("formats durations", () => {
    expect(formatDuration(65)).toBe("1:05");
    expect(formatDuration(3725)).toBe("1:02:05");
    expect(formatDuration(0)).toBeUndefined();
  });

  it("reads meta tags in either attribute order and decodes entities", () => {
    expect(metaTag('<meta property="og:title" content="Tom &amp; Jerry &#39;s">', "og:title")).toBe("Tom & Jerry 's");
    expect(metaTag('<meta content="x y" name="description">', "description")).toBe("x y");
    expect(metaTag("<p>none</p>", "og:title")).toBeUndefined();
  });

  it("YouTube: title without the suffix, length and views from the page data", () => {
    const html = `<meta property="og:title" content="Aggregation Pipelines - YouTube"><meta property="og:description" content="Pipelines explained"><meta property="og:image" content="https://i.ytimg.com/vi/x/maxresdefault.jpg">
      <script>{"videoDetails":{"lengthSeconds":"760","viewCount":"18432"}}</script>`;
    expect(parseVideoPage(html, "youtube")).toEqual({
      title: "Aggregation Pipelines",
      description: "Pipelines explained",
      thumbnailUrl: "https://i.ytimg.com/vi/x/maxresdefault.jpg",
      duration: "12:40",
      views: 18432,
    });
  });

  it("other sites: Open Graph picture and duration, views only when the page states watch statistics", () => {
    const og = `<meta property="og:title" content="Clip"><meta property="og:image" content="https://scontent.example/p.jpg"><meta property="og:video:duration" content="95">`;
    expect(parseVideoPage(og, "facebook")).toMatchObject({ title: "Clip", thumbnailUrl: "https://scontent.example/p.jpg", duration: "1:35" });
    expect(parseVideoPage(og, "facebook").views).toBeUndefined();
    const ld = `<script type="application/ld+json">{"interactionStatistic":{"@type":"InteractionCounter","interactionType":{"@type":"WatchAction"},"userInteractionCount":2500}}</script>`;
    expect(parseVideoPage(ld, "instagram").views).toBe(2500);
  });

  it("Facebook: views come from the title, which is then cleaned", () => {
    expect(parseCount("2.8M")).toBe(2_800_000);
    expect(parseCount("1,234")).toBe(1234);
    expect(parseCount("12K")).toBe(12_000);
    const html = '<meta property="og:title" content="2.8M views · 1.3K reactions | How to share with just friends">';
    expect(parseVideoPage(html, "facebook")).toMatchObject({ title: "How to share with just friends", views: 2_800_000 });
    expect(parseVideoPage('<meta property="og:title" content="A plain title">', "facebook")).toEqual({ title: "A plain title" });
    // Real reels: a multi-line caption with hashtags, and one with no view count shown.
    const reel = '<meta property="og:title" content="9.2K views &#xb7; 143 reactions | Backend Concepts &#x1f430;\n\n#backend #systemdesign">';
    expect(parseVideoPage(reel, "facebook")).toMatchObject({ title: "Backend Concepts 🐰", views: 9200 });
    const quiet = '<meta property="og:title" content="12 reactions | Generative AI vs AI Agents Explained\n\n#AI">';
    expect(parseVideoPage(quiet, "facebook")).toEqual({ title: "Generative AI vs AI Agents Explained" });
  });

  it("views are also read from the short preview text when the title has none (Instagram style)", () => {
    const html = '<meta property="og:title" content="Reel by someone"><meta property="og:description" content="12.5K views · 340 likes - someone on Instagram">';
    expect(parseVideoPage(html, "instagram").views).toBe(12_500);
    expect(parseVideoPage('<meta property="og:description" content="Just a caption about views of the city">', "instagram").views).toBeUndefined();
  });

  it("only the video platforms may be fetched (no internal addresses)", () => {
    expect(isAllowedVideoHost("https://www.youtube.com/watch?v=abc123def45")).toBe(true);
    expect(isAllowedVideoHost("https://fb.watch/abc")).toBe(true);
    expect(isAllowedVideoHost("https://m.facebook.com/x")).toBe(true);
    expect(isAllowedVideoHost("http://localhost:5000/admin")).toBe(false);
    expect(isAllowedVideoHost("http://169.254.169.254/latest/meta-data")).toBe(false);
    expect(isAllowedVideoHost("https://evilyoutube.com/x")).toBe(false);
    expect(isAllowedVideoHost("file:///etc/passwd")).toBe(false);
  });
});
