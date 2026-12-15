import mongoose from "mongoose";
import { MongoMemoryServer } from "mongodb-memory-server";
import request from "supertest";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";

const upload = vi.hoisted(() =>
  vi.fn((_opts: unknown, cb: (e: unknown, r: unknown) => void) => ({
    end: () =>
      cb(undefined, {
        secure_url: "https://res.cloudinary.com/demo/image/upload/v1/portfolio/hero/abc.png",
        public_id: "portfolio/hero/abc",
        width: 10,
        height: 10,
        format: "png",
        bytes: 70,
      }),
  })),
);
const destroy = vi.hoisted(() => vi.fn().mockResolvedValue({ result: "ok" }));

vi.mock("@/config/cloudinary", async (orig) => ({
  ...(await orig<typeof import("@/config/cloudinary")>()),
  isCloudinaryConfigured: true,
  cloudinary: { uploader: { upload_stream: upload, destroy } },
}));

import { app } from "@/app";
import { cloudinaryUrl } from "@/config/cloudinary";
import { Media } from "@/models/Media";
import { seedAdmin } from "@/scripts/seed";

const ORIGIN = "http://localhost:3000";
const PNG = Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAoAAAAKCAYAAACNMs+9AAAAFUlEQVR42mNkYPhfz0AEYBxVSF+FAP5FDvcfRYWgAAAAAElFTkSuQmCC", "base64");
let mongod: MongoMemoryServer;
let cookie = "";

beforeAll(async () => {
  mongod = await MongoMemoryServer.create();
  await mongoose.connect(mongod.getUri());
  await seedAdmin("admin@example.com", "correct-horse-battery");
  const res = await request(app).post("/api/v1/auth/login").set("Origin", ORIGIN).set("X-Forwarded-For", "10.9.9.9")
    .send({ email: "admin@example.com", password: "correct-horse-battery" });
  cookie = (res.headers["set-cookie"] as unknown as string[])[0]!.split(";")[0]!;
}, 120_000);

afterAll(async () => {
  await mongoose.disconnect();
  await mongod.stop();
});

const send = (folder: string, buf: Buffer, name: string) =>
  request(app).post(`/api/v1/admin/media?folder=${folder}`).set("Origin", ORIGIN).set("Cookie", cookie).attach("file", buf, name);

describe("media upload", () => {
  it("requires auth", async () => {
    const res = await request(app).post("/api/v1/admin/media?folder=hero").set("Origin", ORIGIN).attach("file", PNG, "a.png");
    expect(res.status).toBe(401);
  });

  it("valid image → 201 MediaRef and a Media doc", async () => {
    const res = await send("hero", PNG, "a.png");
    expect(res.status).toBe(201);
    expect(res.body.data).toMatchObject({ publicId: "portfolio/hero/abc", format: "png", alt: "" });
    expect(res.body.data.url).toMatch(/^https:\/\//);
    expect(await Media.countDocuments({ publicId: "portfolio/hero/abc" })).toBe(1);
  });

  it("a renamed .exe → .png is rejected (400)", async () => {
    const exe = Buffer.concat([Buffer.from("MZ"), Buffer.alloc(200)]);
    const res = await send("hero", exe, "evil.png");
    expect(res.status).toBe(400);
  });

  it("PDF is rejected outside the cv folder, and images are rejected in cv", async () => {
    const pdf = Buffer.from("%PDF-1.4\n1 0 obj\n<<>>\nendobj\ntrailer\n<<>>\n%%EOF\n");
    expect((await send("hero", pdf, "cv.pdf")).status).toBe(400);
    expect((await send("cv", PNG, "a.png")).status).toBe(400);
  });

  it("image over 5 MB → 413", async () => {
    const big = Buffer.concat([PNG, Buffer.alloc(6 * 1024 * 1024)]);
    expect((await send("hero", big, "big.png")).status).toBe(413);
  });

  it("invalid folder → 400", async () => {
    expect((await send("nope", PNG, "a.png")).status).toBe(400);
  });

  it("DELETE destroys on Cloudinary and removes the doc; unknown → 404", async () => {
    const res = await request(app).delete(`/api/v1/admin/media/${encodeURIComponent("portfolio/hero/abc")}`)
      .set("Origin", ORIGIN).set("Cookie", cookie);
    expect(res.status).toBe(204);
    expect(destroy).toHaveBeenCalledWith("portfolio/hero/abc", { resource_type: "image" });
    expect(await Media.countDocuments()).toBe(0);
    const again = await request(app).delete(`/api/v1/admin/media/${encodeURIComponent("portfolio/hero/abc")}`)
      .set("Origin", ORIGIN).set("Cookie", cookie);
    expect(again.status).toBe(404);
  });
});

describe("cloudinaryUrl", () => {
  it("inserts a transformation after /upload/", () => {
    expect(cloudinaryUrl("https://res.cloudinary.com/demo/image/upload/v1/a.png", "f_auto,q_auto,w_800")).toBe(
      "https://res.cloudinary.com/demo/image/upload/f_auto,q_auto,w_800/v1/a.png",
    );
  });
});
