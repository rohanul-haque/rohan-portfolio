import mongoose from "mongoose";
import { MongoMemoryServer } from "mongodb-memory-server";
import request from "supertest";
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

const revalidate = vi.hoisted(() => vi.fn());
const destroyMedia = vi.hoisted(() => vi.fn());
vi.mock("@/services/revalidate.service", () => ({ revalidate }));
vi.mock("@/services/media.service", () => ({ destroyMedia, uploadMedia: vi.fn() }));

import { app } from "@/app";
import { Post } from "@/models/Post";
import { seedAdmin } from "@/scripts/seed";

const ORIGIN = "http://localhost:3000";
let mongod: MongoMemoryServer;
let cookie = "";

const admin = (method: "get" | "post" | "put" | "delete", path = "") =>
  request(app)[method](`/api/v1/admin/posts${path}`).set("Origin", ORIGIN).set("Cookie", cookie);
const pub = (path = "") => request(app).get(`/api/v1/public/posts${path}`);
const img = (id: string) => ({ url: `https://res.cloudinary.com/demo/image/upload/${id}.png`, publicId: id, alt: "" });
const body = (title: string, extra: object = {}) => ({ title, contentHtml: "<p>Some body text here.</p>", ...extra });
const create = async (title: string, extra: object = {}) =>
  (await admin("post").send(body(title, extra))).body.data as { _id: string; slug: string };
const publish = (title: string, extra: object = {}) => create(title, { status: "published", ...extra });
const slugsOf = (res: request.Response) => (res.body.data.items as Array<{ slug: string }>).map((p) => p.slug);

beforeAll(async () => {
  mongod = await MongoMemoryServer.create();
  await mongoose.connect(mongod.getUri());
  await seedAdmin("admin@example.com", "correct-horse-battery");
  const res = await request(app).post("/api/v1/auth/login").set("Origin", ORIGIN).set("X-Forwarded-For", "10.4.4.4")
    .send({ email: "admin@example.com", password: "correct-horse-battery" });
  cookie = (res.headers["set-cookie"] as unknown as string[])[0]!.split(";")[0]!;
}, 120_000);

afterAll(async () => {
  await mongoose.disconnect();
  await mongod.stop();
});

beforeEach(async () => {
  await Post.deleteMany({});
  revalidate.mockClear();
  destroyMedia.mockClear();
});

describe("admin posts", () => {
  it("requires auth", async () => {
    expect((await request(app).get("/api/v1/admin/posts")).status).toBe(401);
  });

  it("create strips <script>, derives text fields, hides contentText, revalidates", async () => {
    const res = await admin("post").send(body("Hello World Post", { contentHtml: `<p>Hi there</p><script>alert(1)</script>` }));
    expect(res.status).toBe(201);
    expect(res.body.data.contentHtml).toBe("<p>Hi there</p>");
    expect(res.body.data).toMatchObject({ slug: "hello-world-post", excerpt: "Hi there", readingTime: 1, language: "en", status: "draft", views: 0, source: "original" });
    expect(res.body.data).not.toHaveProperty("contentText");
    expect(res.body.data.publishedAt).toBeUndefined();
    expect(revalidate).toHaveBeenCalledWith(["posts", "home", "post:hello-world-post"]);
    const stored = await Post.findOne({ slug: "hello-world-post" }).select("+contentText").lean();
    expect(stored?.contentText).toBe("Hi there");
  });

  it("a Bangla post gets language bn and a fallback slug that is editable", async () => {
    const res = await admin("post").send(body("আমার প্রথম ব্লগ পোস্ট", { contentHtml: "<p>আমি বাংলায় লিখছি এবং এটি পুরো বাংলা লেখা</p>" }));
    expect(res.body.data.language).toBe("bn");
    expect(res.body.data.slug).toMatch(/^item-[0-9a-f]{6}$/);
    const upd = await admin("put", `/${res.body.data._id}`).send({ slug: "my-first-post" });
    expect(upd.body.data.slug).toBe("my-first-post");
  });

  it("duplicate title → -2; taken explicit slug → 409", async () => {
    await create("Same Title Here");
    expect((await create("Same Title Here")).slug).toBe("same-title-here-2");
    expect((await admin("post").send(body("Another Title", { slug: "same-title-here" }))).status).toBe(409);
  });

  it("publishing sets publishedAt once; explicit publishedAt is respected", async () => {
    const p = await create("Publish Me Now");
    const first = await admin("put", `/${p._id}`).send({ status: "published" });
    const at = first.body.data.publishedAt;
    expect(at).toBeTruthy();
    await admin("put", `/${p._id}`).send({ status: "draft" });
    expect((await admin("put", `/${p._id}`).send({ status: "published" })).body.data.publishedAt).toBe(at);
    const dated = await publish("Back Dated Post", { publishedAt: "2024-01-02T00:00:00.000Z" });
    expect((await admin("get", `/${dated._id}`)).body.data.publishedAt).toBe("2024-01-02T00:00:00.000Z");
  });

  it("updating content recomputes derived fields; manual excerpt and reading-time override are kept", async () => {
    const p = await create("Content Update", { excerpt: "Manual excerpt", readingTime: 7 });
    const res = await admin("put", `/${p._id}`).send({ contentHtml: "<p>Brand new <script>x</script>text</p>" });
    expect(res.body.data).toMatchObject({ contentHtml: "<p>Brand new text</p>", excerpt: "Manual excerpt" });
    const auto = await create("Auto Excerpt");
    const upd = await admin("put", `/${auto._id}`).send({ contentHtml: "<p>Different words</p>" });
    expect(upd.body.data.excerpt).toBe("Different words");
  });

  it("validates input", async () => {
    expect((await admin("post").send({ title: "abc", contentHtml: "" })).status).toBe(400);
    expect((await admin("post").send(body("Bad Link Post", { originalUrl: "javascript:alert(1)" }))).status).toBe(400);
    expect((await admin("post").send(body("Too Many Tags", { tags: Array.from({ length: 9 }, (_, i) => `t${i}`) }))).status).toBe(400);
  });

  it("replaced cover and deleted post destroy media", async () => {
    const p = await create("Cover Test Post", { coverImage: img("old") });
    await admin("put", `/${p._id}`).send({ coverImage: img("new") });
    expect(destroyMedia).toHaveBeenCalledWith("old");
    destroyMedia.mockClear();
    expect((await admin("delete", `/${p._id}`)).status).toBe(204);
    expect(destroyMedia).toHaveBeenCalledWith("new");
  });

  it("list returns counts, status filter and search, without bodies", async () => {
    await publish("Alpha Published", { featured: true });
    await publish("Beta Published");
    await create("Gamma Draft Post");
    const all = await admin("get");
    expect(all.body.meta).toMatchObject({ total: 3, counts: { all: 3, published: 2, draft: 1, featured: 1 } });
    expect(all.body.data[0]).not.toHaveProperty("contentHtml");
    expect((await admin("get", "?status=draft")).body.data).toHaveLength(1);
    expect((await admin("get", "?status=featured")).body.data[0].title).toBe("Alpha Published");
    expect((await admin("get", "?q=gamma")).body.data).toHaveLength(1);
  });
});

describe("public posts", () => {
  it("hides drafts and future-dated posts everywhere", async () => {
    await publish("Visible Post");
    const draft = await create("Draft Post Hidden");
    const future = await publish("Future Post Hidden", { publishedAt: new Date(Date.now() + 86_400_000).toISOString() });
    const list = await pub();
    expect(slugsOf(list)).toEqual(["visible-post"]);
    expect((await pub(`/${draft.slug}`)).status).toBe(404);
    expect((await pub(`/${future.slug}`)).status).toBe(404);
    expect((await pub("/slugs")).body.data.map((s: { slug: string }) => s.slug)).toEqual(["visible-post"]);
    expect((await request(app).post(`/api/v1/public/posts/${future.slug}/view`)).status).toBe(404);
  });

  it("never returns contentText or admin internals", async () => {
    const p = await publish("Secret Text Post");
    const detail = await pub(`/${p.slug}`);
    expect(detail.status).toBe(200);
    expect(detail.body.data).toHaveProperty("contentHtml");
    for (const key of ["contentText", "status", "_id"]) expect(detail.body.data).not.toHaveProperty(key);
    const [card] = (await pub()).body.data.items;
    for (const key of ["contentText", "contentHtml", "status", "_id"]) expect(card).not.toHaveProperty(key);
  });

  it("splits the latest featured post on page 1 of the unfiltered list", async () => {
    await publish("Old Featured", { featured: true, publishedAt: "2024-01-01T00:00:00.000Z" });
    await publish("New Featured", { featured: true, publishedAt: "2024-06-01T00:00:00.000Z" });
    await publish("Plain Post One", { publishedAt: "2024-03-01T00:00:00.000Z" });
    const page1 = await pub();
    expect(page1.body.data.featured.slug).toBe("new-featured");
    expect(slugsOf(page1)).toEqual(["plain-post-one", "old-featured"]);
    expect(page1.body.meta.total).toBe(2);

    const filtered = await pub("?source=original");
    expect(filtered.body.data.featured).toBeNull();
    expect(slugsOf(filtered)).toContain("new-featured");

    const page2 = await pub("?page=2&limit=1");
    expect(page2.body.data.featured).toBeNull();
    expect(slugsOf(page2)).toEqual(["old-featured"]);
  });

  it("filters by source and tag, searches, paginates", async () => {
    await publish("From LinkedIn", { source: "linkedin", tags: ["career"] });
    await publish("Needle Article", { tags: ["rust"] });
    await publish("Other Article");
    expect(slugsOf(await pub("?source=linkedin"))).toEqual(["from-linkedin"]);
    expect(slugsOf(await pub("?tag=rust"))).toEqual(["needle-article"]);
    expect(slugsOf(await pub("?q=needle"))).toEqual(["needle-article"]);
    expect((await pub("?source=twitter")).status).toBe(400);
    const res = await pub("?limit=1&page=2");
    expect(res.body.meta).toMatchObject({ page: 2, limit: 1, total: 3, totalPages: 3 });
  });

  it("detail returns 3 related: same source first, then latest others", async () => {
    const main = await publish("Main Linked", { source: "linkedin", publishedAt: "2024-05-01T00:00:00.000Z" });
    await publish("Other Linked", { source: "linkedin", publishedAt: "2024-01-01T00:00:00.000Z" });
    await publish("Orig One", { publishedAt: "2024-04-01T00:00:00.000Z" });
    await publish("Orig Two", { publishedAt: "2024-03-01T00:00:00.000Z" });
    await publish("Orig Three", { publishedAt: "2024-02-01T00:00:00.000Z" });
    const related = (await pub(`/${main.slug}`)).body.data.related as Array<{ slug: string }>;
    expect(related.map((r) => r.slug)).toEqual(["other-linked", "orig-one", "orig-two"]);
  });
});

describe("view counter", () => {
  const view = (slug: string, jar = "") =>
    request(app).post(`/api/v1/public/posts/${slug}/view`).set("Cookie", jar);

  it("increments once per visitor (cookie), 204, revalidates list/home/article tags", async () => {
    const p = await publish("Count Me In");
    revalidate.mockClear();
    const first = await view(p.slug);
    expect(revalidate).toHaveBeenCalledTimes(1);
    expect(revalidate).toHaveBeenCalledWith(["posts", "home", `post:${p.slug}`]);
    expect(first.status).toBe(204);
    const jar = (first.headers["set-cookie"] as unknown as string[])[0]!.split(";")[0]!;
    expect(jar).toBe(`rv_${p.slug}=1`);
    expect((await view(p.slug, jar)).status).toBe(204);
    expect((await Post.findOne({ slug: p.slug }).lean())?.views).toBe(1);
    // a visitor without the cookie counts again
    await view(p.slug);
    expect((await Post.findOne({ slug: p.slug }).lean())?.views).toBe(2);
    // the cookie-deduped repeat did not revalidate again; the cookie-less visit did
    expect(revalidate).toHaveBeenCalledTimes(2);
  });

  it("unknown slug → 404", async () => {
    expect((await view("nope")).status).toBe(404);
  });
});
