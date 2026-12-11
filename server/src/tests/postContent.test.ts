import { describe, expect, it } from "vitest";
import { deriveExcerpt, detectLanguage, htmlToText } from "@/utils/postContent";
import { processContent } from "@/services/post.service";

describe("postContent", () => {
  it("htmlToText strips tags, decodes entities, collapses whitespace", () => {
    expect(htmlToText("<p>Tom &amp; Jerry</p><p>two\n words</p>")).toBe("Tom & Jerry two words");
  });

  it("detects language by Bangla letter ratio", () => {
    expect(detectLanguage("Hello world, plain English text")).toBe("en");
    expect(detectLanguage("আমি বাংলায় লিখছি এবং এটি পুরো বাংলা")).toBe("bn");
    expect(detectLanguage("This is mostly English but with একটু বাংলা mixed in here today")).toBe("mixed");
    expect(detectLanguage("1234 !!!")).toBe("en");
  });

  it("deriveExcerpt keeps short text and cuts long text to ~180 chars", () => {
    expect(deriveExcerpt("short")).toBe("short");
    const long = deriveExcerpt("a".repeat(500));
    expect(Array.from(long).length).toBeLessThanOrEqual(181);
    expect(long.endsWith("…")).toBe(true);
  });

  it("processContent sanitises, computes text / reading time / language / excerpt", () => {
    const out = processContent(`<p>Hello</p><script>alert(1)</script><img src="x" onerror="alert(1)">`, {});
    expect(out.contentHtml).not.toContain("script");
    expect(out.contentHtml).not.toContain("onerror");
    expect(out.contentText).toBe("Hello");
    expect(out.readingTime).toBe(1);
    expect(out.language).toBe("en");
    expect(out.excerpt).toBe("Hello");
  });

  it("processContent honours reading-time and excerpt overrides", () => {
    const out = processContent("<p>Body</p>", { readingTime: 9, excerpt: "Custom" });
    expect(out).toMatchObject({ readingTime: 9, excerpt: "Custom" });
  });
});
