import mongoose from "mongoose";
import { MongoMemoryServer } from "mongodb-memory-server";
import request from "supertest";
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

const revalidate = vi.hoisted(() => vi.fn());
const destroyMedia = vi.hoisted(() => vi.fn());
vi.mock("@/services/revalidate.service", () => ({ revalidate }));
const uploadRemoteImage = vi.hoisted(() => vi.fn());
const fetchVideoMeta = vi.hoisted(() => vi.fn());
vi.mock("@/services/media.service", () => ({ destroyMedia, uploadMedia: vi.fn(), uploadRemoteImage }));
// The real lookup reads the platform's website; tests decide what it "finds".
vi.mock("@/services/videoMeta.service", async (orig) => ({ ...(await orig<typeof import("@/services/videoMeta.service")>()), fetchVideoMeta }));

import { app } from "@/app";
import { Video } from "@/models/Video";
import { seedAdmin } from "@/scripts/seed";

const ORIGIN = "http://localhost:3000";
let mongod: MongoMemoryServer;
let cookie = "";

const admin = (method: "get" | "post" | "put" | "delete", path = "") =>
  request(app)[method](`/api/v1/admin/videos${path}`).set("Origin", ORIGIN).set("Cookie", cookie);
const pub = (path = "") => request(app).get(`/api/v1/public/videos${path}`);
const img = (id: string) => ({ url: `https://res.cloudinary.com/demo/image/upload/${id}.png`, publicId: id, alt: "" });
const YT = "https://youtu.be/abc123def45";
const body = (title: string, extra: object = {}) => ({ title, url: YT, ...extra });
const create = async (title: string, extra: object = {}) =>
  (await admin("post").send(body(title, extra))).body.data as { _id: string };
const publish = (title: string, extra: object = {}) => create(title, { status: "published", ...extra });
const titles = (res: request.Response) => (res.body.data as Array<{ title: string }>).map((v) => v.title);

beforeAll(async () => {
  mongod = await MongoMemoryServer.create();
  await mongoose.connect(mongod.getUri());
  await seedAdmin("admin@example.com", "correct-horse-battery");
  const res = await request(app).post("/api/v1/auth/login").set("Origin", ORIGIN).set("X-Forwarded-For", "10.5.5.5")
    .send({ email: "admin@example.com", password: "correct-horse-battery" });
  cookie = (res.headers["set-cookie"] as unknown as string[])[0]!.split(";")[0]!;
}, 120_000);

afterAll(async () => {
  await mongoose.disconnect();
  await mongod.stop();
});

beforeEach(async () => {
  await Video.deleteMany({});
  revalidate.mockClear();
  destroyMedia.mockClear();
  uploadRemoteImage.mockReset();
  fetchVideoMeta.mockReset();
  fetchVideoMeta.mockResolvedValue({});
});

describe("admin videos", () => {
  it("requires auth", async () => {
    expect((await request(app).get("/api/v1/admin/videos")).status).toBe(401);
  });

  it("youtu.be link → youtube, nocookie embed, i.ytimg thumbnail; revalidates videos + home", async () => {
    const res = await admin("post").send(body("My Talk"));
    expect(res.status).toBe(201);
    expect(res.body.data).toMatchObject({
      platform: "youtube",
      externalId: "abc123def45",
      embedUrl: "https://www.youtube-nocookie.com/embed/abc123def45",
      thumbnailUrl: "https://i.ytimg.com/vi/abc123def45/hqdefault.jpg",
      status: "draft",
      isReel: false,
      views: 0,
    });
    expect(revalidate).toHaveBeenCalledWith(["videos", "home"]);
  });

  it("Shorts sets isReel unless overridden; other platforms derive embed without a thumbnail", async () => {
    const short = await admin("post").send(body("Short One", { url: "https://www.youtube.com/shorts/abc123def45" }));
    expect(short.body.data.isReel).toBe(true);
    const ig = await admin("post").send(body("Insta One", { url: "https://www.instagram.com/reel/Cx_AbC12/" }));
    expect(ig.body.data).toMatchObject({ platform: "instagram", isReel: true, embedUrl: "https://www.instagram.com/p/Cx_AbC12/embed" });
    expect(ig.body.data.thumbnailUrl).toBeFalsy();
    const other = await admin("post").send(body("Other One", { url: "https://example.com/v.mp4" }));
    expect(other.body.data).toMatchObject({ platform: "other" });
  });

  it("changing the url re-derives platform fields", async () => {
    const v = await create("Switch Me");
    const res = await admin("put", `/${v._id}`).send({ url: "https://vimeo.com/123456789" });
    expect(res.body.data).toMatchObject({ platform: "vimeo", externalId: "123456789", embedUrl: "https://player.vimeo.com/video/123456789" });
    expect(res.body.data.thumbnailUrl).toBeNull();
  });

  it("validates input (title, url scheme, duration, category length)", async () => {
    expect((await admin("post").send({ title: "ab", url: YT })).status).toBe(400);
    expect((await admin("post").send(body("Bad Url Here", { url: "javascript:alert(1)" }))).status).toBe(400);
    expect((await admin("post").send(body("Bad Duration", { duration: "1:2" }))).status).toBe(400);
    expect((await admin("post").send(body("Bad Category", { category: "x".repeat(31) }))).status).toBe(400);
    for (const d of ["14:22", "1:14:22", "0:09"]) expect((await admin("post").send(body("Good Duration", { duration: d }))).status).toBe(201);
  });

  it("publishedAt set on first publish; views are manual", async () => {
    const v = await create("Publish Video");
    const res = await admin("put", `/${v._id}`).send({ status: "published", views: 1200 });
    expect(res.body.data.publishedAt).toBeTruthy();
    expect(res.body.data.views).toBe(1200);
  });

  it("featuring appends a featuredOrder", async () => {
    const a = await admin("post").send(body("Feat A", { featured: true }));
    const b = await admin("post").send(body("Feat B", { featured: true }));
    expect([a.body.data.featuredOrder, b.body.data.featuredOrder]).toEqual([0, 1]);
    const c = await create("Later Feat");
    expect((await admin("put", `/${c._id}`).send({ featured: true })).body.data.featuredOrder).toBe(2);
  });

  it("replaced thumbnail and deleted video destroy media; unknown id → 404", async () => {
    const v = await create("Thumb Video", { thumbnail: img("old") });
    await admin("put", `/${v._id}`).send({ thumbnail: img("new") });
    expect(destroyMedia).toHaveBeenCalledWith("old");
    destroyMedia.mockClear();
    expect((await admin("delete", `/${v._id}`)).status).toBe(204);
    expect(destroyMedia).toHaveBeenCalledWith("new");
    expect((await admin("delete", `/${v._id}`)).status).toBe(404);
  });

  it("list returns counts, status / platform filters and search", async () => {
    await publish("Alpha Video", { featured: true });
    await publish("Beta Video", { url: "https://vimeo.com/123456789" });
    await create("Gamma Draft");
    const all = await admin("get");
    expect(all.body.meta).toMatchObject({ total: 3, counts: { all: 3, published: 2, draft: 1, featured: 1 } });
    expect((await admin("get", "?status=draft")).body.data).toHaveLength(1);
    expect((await admin("get", "?status=featured")).body.data[0].title).toBe("Alpha Video");
    expect((await admin("get", "?platform=vimeo")).body.data[0].title).toBe("Beta Video");
    expect((await admin("get", "?q=gamma")).body.data).toHaveLength(1);
  });
});

describe("public videos", () => {
  it("hides drafts and future-dated videos; no admin internals", async () => {
    await publish("Visible Video");
    await create("Draft Video");
    await publish("Future Video", { publishedAt: new Date(Date.now() + 86_400_000).toISOString() });
    const res = await pub();
    expect(res.status).toBe(200);
    expect(titles(res)).toEqual(["Visible Video"]);
    for (const key of ["_id", "status", "externalId"]) expect(res.body.data[0]).not.toHaveProperty(key);
    expect(res.body.data[0]).toHaveProperty("embedUrl");
  });

  it("filters by platform, category and featured; paginates newest first", async () => {
    await publish("Old Video", { category: "nextjs-react", publishedAt: "2024-01-01T00:00:00.000Z" });
    await publish("Vimeo Video", { url: "https://vimeo.com/123456789", publishedAt: "2024-02-01T00:00:00.000Z" });
    await publish("New Video", { category: "nextjs-react", featured: true, publishedAt: "2024-03-01T00:00:00.000Z" });
    expect(titles(await pub())).toEqual(["New Video", "Vimeo Video", "Old Video"]);
    expect(titles(await pub("?platform=vimeo"))).toEqual(["Vimeo Video"]);
    expect(titles(await pub("?category=nextjs-react"))).toEqual(["New Video", "Old Video"]);
    expect(titles(await pub("?featured=true"))).toEqual(["New Video"]);
    const page = await pub("?limit=2&page=2");
    expect(page.body.meta).toMatchObject({ page: 2, limit: 2, total: 3, totalPages: 2 });
    expect(titles(page)).toEqual(["Old Video"]);
    expect((await pub("?platform=tiktok")).status).toBe(400);
  });

  it("featured videos follow featuredOrder", async () => {
    await publish("Second Feat", { featured: true, featuredOrder: 2 });
    await publish("First Feat", { featured: true, featuredOrder: 1 });
    expect(titles(await pub("?featured=true"))).toEqual(["First Feat", "Second Feat"]);
  });
});

describe("details read from the link", () => {
  it("POST /metadata returns what the link tells us, plus the detected platform", async () => {
    fetchVideoMeta.mockResolvedValue({ title: "From the page", duration: "12:40", views: 1500, thumbnailUrl: "https://i.ytimg.com/vi/abc123def45/hqdefault.jpg" });
    const res = await admin("post", "/metadata").send({ url: YT });
    expect(res.status).toBe(200);
    expect(res.body.data).toMatchObject({ platform: "youtube", title: "From the page", duration: "12:40", views: 1500 });
    expect((await admin("post", "/metadata").send({ url: "nope" })).status).toBe(400);
    expect((await request(app).post("/api/v1/admin/videos/metadata").send({ url: YT })).status).toBe(401);
  });

  it("create fills duration and views from the link when they are not typed", async () => {
    fetchVideoMeta.mockResolvedValue({ duration: "9:05", views: 4200 });
    const res = await admin("post").send(body("Auto numbers", { status: "published" }));
    expect(res.status).toBe(201);
    expect(res.body.data).toMatchObject({ duration: "9:05", views: 4200 });
  });

  it("a Facebook-style picture is copied into our storage and used as the thumbnail", async () => {
    fetchVideoMeta.mockResolvedValue({ thumbnailUrl: "https://scontent.example/x.jpg" });
    uploadRemoteImage.mockResolvedValue(img("copied"));
    const res = await admin("post").send({ title: "FB clip", url: "https://www.facebook.com/watch/?v=123456789" });
    expect(uploadRemoteImage).toHaveBeenCalledWith("https://scontent.example/x.jpg", "videos");
    expect(res.body.data.thumbnail).toMatchObject({ publicId: "copied" });
  });

  it("YouTube keeps its own thumbnail (nothing is uploaded) and a failed lookup does not block saving", async () => {
    fetchVideoMeta.mockRejectedValue(new Error("network down"));
    const res = await admin("post").send(body("Offline"));
    expect(res.status).toBe(201); // saving never depends on the lookup working
    fetchVideoMeta.mockResolvedValue({ thumbnailUrl: "https://i.ytimg.com/vi/abc123def45/hqdefault.jpg" });
    const ok = await admin("post").send(body("Online"));
    expect(ok.status).toBe(201);
    expect(uploadRemoteImage).not.toHaveBeenCalled();
  });

  it("changing the link re-reads the numbers; keeping it does not look anything up again", async () => {
    fetchVideoMeta.mockResolvedValue({ duration: "1:00", views: 10 });
    const v = await create("Switch link");
    fetchVideoMeta.mockClear();
    fetchVideoMeta.mockResolvedValue({ duration: "2:00", views: 99 });
    await admin("put", `/${v._id}`).send({ title: "Switch link renamed" });
    expect(fetchVideoMeta).not.toHaveBeenCalled();
    const changed = await admin("put", `/${v._id}`).send({ url: "https://youtu.be/zzz123def45" });
    expect(changed.body.data).toMatchObject({ duration: "2:00", views: 99 });
  });

  it("POST /refresh re-reads views for every video", async () => {
    fetchVideoMeta.mockResolvedValue({ views: 5 });
    await create("One");
    await create("Two");
    fetchVideoMeta.mockResolvedValue({ views: 777 });
    const res = await admin("post", "/refresh");
    expect(res.body.data).toEqual({ checked: 2, updated: 2 });
    expect((await Video.find({}).lean()).map((v) => v.views)).toEqual([777, 777]);
  });

  it("category is free text now", async () => {
    const res = await admin("post").send(body("Custom category", { category: "My own topic" }));
    expect(res.status).toBe(201);
    expect(res.body.data.category).toBe("My own topic");
  });
});
