import request from "supertest";
import { describe, expect, it } from "vitest";
import { app } from "@/app";
import { baseSlug, uniqueSlug } from "@/utils/slug";
import { readingTime } from "@/utils/readingTime";
import { sanitizeRichHtml } from "@/utils/sanitizeHtml";
import { paginate } from "@/utils/paginate";

describe("sanitizeRichHtml", () => {
  it("strips scripts and event handlers", () => {
    expect(sanitizeRichHtml("<p onclick=x>hi</p><script>bad()</script>")).toBe("<p>hi</p>");
  });
  it("forces safe link attributes and blocks bad schemes", () => {
    const out = sanitizeRichHtml('<a href="https://a.com">x</a><a href="javascript:alert(1)">y</a>');
    expect(out).toContain('rel="noopener noreferrer"');
    expect(out).toContain('target="_blank"');
    expect(out).not.toContain("javascript:");
  });
});

describe("readingTime", () => {
  it("is at least 1 minute", () => expect(readingTime("")).toBe(1));
  it("ceils words / 200", () => expect(readingTime(`<p>${"word ".repeat(450)}</p>`)).toBe(3));
});

describe("slug", () => {
  it("slugifies", () => expect(baseSlug("Hello World!")).toBe("hello-world"));
  it("falls back for Bangla-only text", () => expect(baseSlug("রোহান")).toMatch(/^item-[a-f0-9]{6}$/));
  it("appends -2, -3 on conflict", async () => {
    const taken = new Set(["my-post", "my-post-2"]);
    const model = { exists: async (f: Record<string, unknown>) => (taken.has(String(f.slug)) ? { _id: 1 } : null) };
    expect(await uniqueSlug(model, "My Post")).toBe("my-post-3");
  });
});

describe("paginate", () => {
  it("returns items and meta", async () => {
    const query = {
      sort: () => query,
      skip: () => query,
      limit: () => query,
      select: () => query,
      lean: async () => [{ a: 1 }],
    };
    const model = { find: () => query, countDocuments: async () => 25 };
    const res = await paginate(model as never, {}, { page: 2, limit: 10 });
    expect(res.meta).toEqual({ page: 2, limit: 10, total: 25, totalPages: 3 });
    expect(res.items).toHaveLength(1);
  });
});

describe("error envelope", () => {
  it("unknown route → 404 envelope", async () => {
    const res = await request(app).get("/api/v1/nope");
    expect(res.status).toBe(404);
    expect(res.body).toMatchObject({ success: false, error: { code: "NOT_FOUND" } });
  });
  it("health still ok", async () => {
    const res = await request(app).get("/api/v1/health");
    expect(res.body).toEqual({ success: true, data: { status: "ok" } });
  });
});
