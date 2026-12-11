import mongoose from "mongoose";
import { MongoMemoryServer } from "mongodb-memory-server";
import request from "supertest";
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

const revalidate = vi.hoisted(() => vi.fn());
const destroyMedia = vi.hoisted(() => vi.fn());
vi.mock("@/services/revalidate.service", () => ({ revalidate }));
vi.mock("@/services/media.service", () => ({ destroyMedia, uploadMedia: vi.fn() }));

import { app } from "@/app";
import { About } from "@/models/About";
import { seedAdmin } from "@/scripts/seed";
import { ensureAbout } from "@/services/about.service";

const ORIGIN = "http://localhost:3000";
let mongod: MongoMemoryServer;
let cookie = "";

const valid = {
  heading: "About Me",
  paragraphs: ["I build fast full-stack web applications.", "I also write technical articles."],
  seeWorkHref: "#projects",
};
const img = (id: string) => ({ url: `https://res.cloudinary.com/demo/image/upload/${id}.png`, publicId: id, alt: "" });
const uploadedCv = (id: string) => ({ url: `https://res.cloudinary.com/demo/raw/upload/${id}.pdf`, publicId: id, fileName: "cv.pdf" });
const externalCv = { url: "https://drive.example.com/cv.pdf" };
const about = (method: "get" | "put", body?: unknown) => {
  const r = request(app)[method]("/api/v1/admin/about").set("Origin", ORIGIN).set("Cookie", cookie);
  return body === undefined ? r : r.send(body as object);
};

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
  await About.deleteMany({});
  revalidate.mockClear();
  destroyMedia.mockClear();
});

describe("admin about", () => {
  it("requires auth", async () => {
    expect((await request(app).get("/api/v1/admin/about")).status).toBe(401);
  });

  it("GET creates and returns the default singleton", async () => {
    const res = await about("get");
    expect(res.status).toBe(200);
    expect(res.body.data.heading).toBe("About Me");
    expect(res.body.data.cv).toBeNull();
    await ensureAbout();
    expect(await About.countDocuments()).toBe(1);
  });

  it("PUT updates and revalidates about + home", async () => {
    const res = await about("put", valid);
    expect(res.status).toBe(200);
    expect(res.body.data.paragraphs).toHaveLength(2);
    expect(revalidate).toHaveBeenCalledWith(["about", "home"]);
  });

  it("PUT validates paragraphs (count and length) and links", async () => {
    const bad = async (patch: object) => (await about("put", { ...valid, ...patch })).status;
    expect(await bad({ paragraphs: [] })).toBe(400);
    expect(await bad({ paragraphs: ["short"] })).toBe(400);
    expect(await bad({ paragraphs: ["x".repeat(601)] })).toBe(400);
    expect(await bad({ paragraphs: Array.from({ length: 5 }, () => "A long enough paragraph.") })).toBe(400);
    expect(await bad({ seeWorkHref: "javascript:alert(1)" })).toBe(400);
    expect(await bad({ cv: { url: "javascript:alert(1)" } })).toBe(400);
    expect(await bad({ cv: { url: "ftp://example.com/cv.pdf" } })).toBe(400);
    const res = await about("put", { ...valid, paragraphs: ["short"] });
    expect(res.body.error.details.fieldErrors.paragraphs[0]).toMatch(/10/);
  });

  it("CV can be an uploaded PDF (publicId) or an external URL", async () => {
    const up = await about("put", { ...valid, cv: uploadedCv("cv1") });
    expect(up.body.data.cv).toMatchObject({ publicId: "cv1", fileName: "cv.pdf" });
    const ext = await about("put", { ...valid, cv: externalCv });
    expect(ext.status).toBe(200);
    expect(ext.body.data.cv.url).toBe(externalCv.url);
    expect(ext.body.data.cv.publicId).toBeUndefined();
  });

  it("replacing or removing the CV destroys only the uploaded asset", async () => {
    await about("put", { ...valid, cv: uploadedCv("cv1") });
    await about("put", { ...valid, cv: uploadedCv("cv1") }); // unchanged
    await about("put", valid); // omitted = keep
    expect(destroyMedia).not.toHaveBeenCalled();

    await about("put", { ...valid, cv: uploadedCv("cv2") });
    expect(destroyMedia).toHaveBeenCalledWith("cv1");
    await about("put", { ...valid, cv: externalCv }); // switch to external → old upload goes
    expect(destroyMedia).toHaveBeenCalledWith("cv2");
    destroyMedia.mockClear();
    await about("put", { ...valid, cv: null }); // external has no publicId
    expect(destroyMedia).not.toHaveBeenCalled();
    expect((await about("get")).body.data.cv).toBeNull();
  });

  it("replacing or removing the image destroys the old one", async () => {
    await about("put", { ...valid, image: img("a") });
    await about("put", { ...valid, image: img("b") });
    expect(destroyMedia).toHaveBeenCalledWith("a");
    await about("put", { ...valid, image: null });
    expect(destroyMedia).toHaveBeenCalledWith("b");
  });
});
