import mongoose from "mongoose";
import { MongoMemoryServer } from "mongodb-memory-server";
import request from "supertest";
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

const revalidate = vi.hoisted(() => vi.fn());
const destroyMedia = vi.hoisted(() => vi.fn());
vi.mock("@/services/revalidate.service", () => ({ revalidate }));
vi.mock("@/services/media.service", () => ({ destroyMedia, uploadMedia: vi.fn() }));

import { app } from "@/app";
import { Project } from "@/models/Project";
import { seedAdmin } from "@/scripts/seed";

const ORIGIN = "http://localhost:3000";
let mongod: MongoMemoryServer;
let cookie = "";

const admin = (method: "get" | "post" | "put" | "patch" | "delete", path = "") =>
  request(app)[method](`/api/v1/admin/projects${path}`).set("Origin", ORIGIN).set("Cookie", cookie);
const pub = (path = "") => request(app).get(`/api/v1/public/projects${path}`);
const img = (id: string) => ({ url: `https://res.cloudinary.com/demo/image/upload/${id}.png`, publicId: id, alt: "" });
const body = (title: string, extra: object = {}) => ({
  title,
  category: "fullstack",
  summary: "A project summary that is long enough.",
  techStack: ["React", "Node"],
  ...extra,
});
const create = async (title: string, extra: object = {}) =>
  (await admin("post").send(body(title, extra))).body.data as { _id: string; slug: string };

beforeAll(async () => {
  mongod = await MongoMemoryServer.create();
  await mongoose.connect(mongod.getUri());
  await seedAdmin("admin@example.com", "correct-horse-battery");
  const res = await request(app).post("/api/v1/auth/login").set("Origin", ORIGIN).set("X-Forwarded-For", "10.3.3.3")
    .send({ email: "admin@example.com", password: "correct-horse-battery" });
  cookie = (res.headers["set-cookie"] as unknown as string[])[0]!.split(";")[0]!;
}, 120_000);

afterAll(async () => {
  await mongoose.disconnect();
  await mongod.stop();
});

beforeEach(async () => {
  await Project.deleteMany({});
  revalidate.mockClear();
  destroyMedia.mockClear();
});

describe("admin projects", () => {
  it("requires auth", async () => {
    expect((await request(app).get("/api/v1/admin/projects")).status).toBe(401);
  });

  it("creates a draft with generated slug and revalidates projects, project:<slug>, home", async () => {
    const res = await admin("post").send(body("My Shop"));
    expect(res.status).toBe(201);
    expect(res.body.data).toMatchObject({ slug: "my-shop", status: "draft", featured: false, order: 0 });
    expect(res.body.data.publishedAt).toBeUndefined();
    expect(revalidate).toHaveBeenCalledWith(["projects", "home", "project:my-shop"]);
  });

  it("a duplicate title gets slug -2", async () => {
    await create("Same Title");
    const second = await create("Same Title");
    expect(second.slug).toBe("same-title-2");
  });

  it("an explicit slug that is taken → 409", async () => {
    await create("First One");
    const res = await admin("post").send(body("Other One", { slug: "first-one" }));
    expect(res.status).toBe(409);
  });

  it("publishing without a cover → 400 (create and update)", async () => {
    const res = await admin("post").send(body("No Cover", { status: "published" }));
    expect(res.status).toBe(400);
    expect(res.body.error.details.fieldErrors.coverImage).toBeDefined();

    const draft = await create("No Cover Yet");
    const upd = await admin("put", `/${draft._id}`).send({ status: "published" });
    expect(upd.status).toBe(400);
    expect(await Project.countDocuments({ status: "published" })).toBe(0);
  });

  it("validates fields", async () => {
    const res = await admin("post").send({ title: "x", category: "mobile", summary: "short", techStack: [] });
    expect(res.status).toBe(400);
    const links = await admin("post").send(body("Bad Link", { liveUrl: "javascript:alert(1)" }));
    expect(links.status).toBe(400);
  });

  it("sets publishedAt on first publish only", async () => {
    const p = await create("Pub Me", { coverImage: img("c1") });
    const first = await admin("put", `/${p._id}`).send({ status: "published" });
    expect(first.status).toBe(200);
    const at = first.body.data.publishedAt;
    expect(at).toBeTruthy();
    await admin("put", `/${p._id}`).send({ status: "draft" });
    const again = await admin("put", `/${p._id}`).send({ status: "published" });
    expect(again.body.data.publishedAt).toBe(at);
  });

  it("partial update keeps omitted fields; slug change revalidates old and new", async () => {
    const p = await create("Keep Me", { featured: true, coverImage: img("c2"), gallery: [img("g1")] });

    revalidate.mockClear();
    const res = await admin("put", `/${p._id}`).send({ summary: "Another summary that is long enough.", slug: "kept" });
    expect(res.status).toBe(200);
    expect(res.body.data).toMatchObject({ slug: "kept", featured: true, title: "Keep Me" });
    expect(res.body.data.coverImage.publicId).toBe("c2");
    expect(revalidate).toHaveBeenCalledWith(["projects", "home", "project:keep-me", "project:kept"]);
  });

  it("destroys replaced / removed media", async () => {
    const p = await create("Media", { coverImage: img("old-cover"), gallery: [img("g1"), img("g2")] });
    await admin("put", `/${p._id}`).send({ coverImage: img("new-cover"), gallery: [img("g1")] });
    expect(destroyMedia).toHaveBeenCalledWith("old-cover");
    expect(destroyMedia).toHaveBeenCalledWith("g2");
    expect(destroyMedia).not.toHaveBeenCalledWith("g1");
  });

  it("delete removes the project and its media", async () => {
    const p = await create("Bye", { coverImage: img("cv"), gallery: [img("gx")] });
    expect((await admin("delete", `/${p._id}`)).status).toBe(204);
    expect(destroyMedia).toHaveBeenCalledWith("cv");
    expect(destroyMedia).toHaveBeenCalledWith("gx");
    expect((await admin("get", `/${p._id}`)).status).toBe(404);
  });

  it("list returns correct counts and filters by status / search", async () => {
    await create("Alpha Pub", { status: "published", coverImage: img("a"), featured: true });
    await create("Beta Pub", { status: "published", coverImage: img("b") });
    await create("Gamma Draft");
    const all = await admin("get");
    expect(all.body.meta).toMatchObject({ total: 3, counts: { all: 3, published: 2, draft: 1, featured: 1 } });
    expect((await admin("get", "?status=draft")).body.data).toHaveLength(1);
    expect((await admin("get", "?status=featured")).body.data[0].title).toBe("Alpha Pub");
    expect((await admin("get", "?q=gamma")).body.data).toHaveLength(1);
  });

  it("reorder requires the full set and rewrites order", async () => {
    const a = await create("One One");
    const b = await create("Two Two");
    const c = await create("Three Three");
    expect((await admin("patch", "/reorder").send({ ids: [a._id, b._id] })).status).toBe(400);
    const res = await admin("patch", "/reorder").send({ ids: [c._id, a._id, b._id] });
    expect(res.status).toBe(200);
    expect(res.body.data.map((p: { slug: string }) => p.slug)).toEqual(["three-three", "one-one", "two-two"]);
  });
});

describe("public projects", () => {
  const publish = (title: string, extra: object = {}) =>
    create(title, { status: "published", coverImage: img(title.replace(/\s/g, "")), ...extra });

  it("hides drafts from list, detail and slugs", async () => {
    await publish("Visible One");
    const draft = await create("Hidden Draft");
    const list = await pub();
    expect(list.status).toBe(200);
    expect(list.body.data.map((p: { slug: string }) => p.slug)).toEqual(["visible-one"]);
    expect((await pub(`/${draft.slug}`)).status).toBe(404);
    expect((await pub("/slugs")).body.data.map((s: { slug: string }) => s.slug)).toEqual(["visible-one"]);
    expect((await pub("/slugs")).body.data[0].updatedAt).toBeTruthy();
  });

  it("list returns card fields only, no admin internals", async () => {
    await publish("Card Only", { problem: "secret-ish long text" });
    const [card] = (await pub()).body.data;
    expect(card).toMatchObject({ title: "Card Only", slug: "card-only", category: "fullstack" });
    expect(card).not.toHaveProperty("problem");
    expect(card).not.toHaveProperty("status");
    expect(card).not.toHaveProperty("_id");
  });

  it("filters by category and paginates with sort=newest", async () => {
    for (let i = 1; i <= 3; i++) await publish(`Front End ${i}`, { category: "frontend" });
    await publish("Back End One", { category: "backend" });
    const res = await pub("?category=frontend&sort=newest&page=2&limit=2");
    expect(res.status).toBe(200);
    expect(res.body.meta).toMatchObject({ page: 2, limit: 2, total: 3, totalPages: 2 });
    expect(res.body.data).toHaveLength(1);
    expect(res.body.data[0].category).toBe("frontend");
    expect((await pub("?category=nope")).status).toBe(400);
  });

  it("sort=featured puts featured first; featured=true filters", async () => {
    await publish("Plain One");
    await publish("Star One", { featured: true });
    expect((await pub("?sort=featured")).body.data[0].slug).toBe("star-one");
    expect((await pub("?featured=true")).body.data).toHaveLength(1);
  });

  it("searches title, summary and tech stack", async () => {
    await publish("Needle App", { techStack: ["Rust"] });
    await publish("Other App");
    expect((await pub("?q=needle")).body.data).toHaveLength(1);
    expect((await pub("?q=rust")).body.data).toHaveLength(1);
  });

  it("detail has full fields and 3 related (same category first, topped up)", async () => {
    const main = await publish("Main One", { category: "frontend", problem: "The problem", features: ["a", "b"] });
    await publish("Same Cat", { category: "frontend" });
    await publish("Other A", { category: "backend" });
    await publish("Other B", { category: "backend" });
    await publish("Other C", { category: "backend" });
    const res = await pub(`/${main.slug}`);
    expect(res.status).toBe(200);
    expect(res.body.data).toMatchObject({ title: "Main One", problem: "The problem", features: ["a", "b"] });
    const related = res.body.data.related as Array<{ slug: string }>;
    expect(related).toHaveLength(3);
    expect(related[0]!.slug).toBe("same-cat");
    expect(related.map((r) => r.slug)).not.toContain("main-one");
  });

  it("unknown slug → 404", async () => {
    expect((await pub("/nope")).status).toBe(404);
  });

  describe("featured limit", () => {
    it("at most four projects can be featured at once (create and update)", async () => {
      for (let i = 1; i <= 4; i++) expect((await admin("post").send(body(`Featured ${i}`, { featured: true }))).status).toBe(201);
      const fifth = await admin("post").send(body("Featured 5", { featured: true }));
      expect(fifth.status).toBe(400);
      expect(fifth.body.error.details.fieldErrors.featured[0]).toMatch(/4 projects/);

      const plain = await create("Not featured");
      expect((await admin("put", `/${plain._id}`).send({ featured: true })).status).toBe(400);
    });

    it("un-featuring frees a slot, and re-saving an already featured project is allowed", async () => {
      const ids: string[] = [];
      for (let i = 1; i <= 4; i++) ids.push((await admin("post").send(body(`Feat ${i}`, { featured: true }))).body.data._id);
      expect((await admin("put", `/${ids[0]}`).send({ featured: true, summary: "Edited summary that is long enough here." })).status).toBe(200);
      expect((await admin("put", `/${ids[0]}`).send({ featured: false })).status).toBe(200);
      expect((await admin("post").send(body("Takes the slot", { featured: true }))).status).toBe(201);
    });
  });
});
