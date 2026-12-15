import mongoose from "mongoose";
import { MongoMemoryServer } from "mongodb-memory-server";
import request from "supertest";
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

const revalidate = vi.hoisted(() => vi.fn());
const destroyMedia = vi.hoisted(() => vi.fn());
vi.mock("@/services/revalidate.service", () => ({ revalidate }));
vi.mock("@/services/media.service", () => ({ destroyMedia, uploadMedia: vi.fn() }));

import { app } from "@/app";
import { SiteSettings } from "@/models/SiteSettings";
import { seedAdmin } from "@/scripts/seed";
import { ensureSettings } from "@/services/settings.service";

const ORIGIN = "http://localhost:3000";
let mongod: MongoMemoryServer;
let cookie = "";

const validUpdate = {
  siteTitle: "Rohanul Haque Rohan — MERN Stack Developer",
  brandLabel: "Rohan",
  siteName: "Rohanul Haque Rohan",
  siteNameBn: "রোহানুল হক রোহান",
  canonicalUrl: "https://example.com",
  seo: {
    metaDescription: "Full-stack MERN and Next.js developer in Dhaka building fast, accessible web products.",
    keywords: ["mern"],
    alternateNames: ["Rohan"],
  },
  footer: { bio: "Bio", copyright: "© 2026" },
  availableForWork: false,
  socials: { github: "https://github.com/x", linkedin: "" },
};
const logo = (id: string) => ({ url: `https://res.cloudinary.com/demo/image/upload/${id}.png`, publicId: id, alt: "" });

const authed = (method: "get" | "put" | "patch" | "post", path: string) =>
  request(app)[method](`/api/v1/admin/settings${path}`).set("Origin", ORIGIN).set("Cookie", cookie);

beforeAll(async () => {
  mongod = await MongoMemoryServer.create();
  await mongoose.connect(mongod.getUri());
  await seedAdmin("admin@example.com", "correct-horse-battery");
  const res = await request(app).post("/api/v1/auth/login").set("Origin", ORIGIN).set("X-Forwarded-For", "10.8.8.8")
    .send({ email: "admin@example.com", password: "correct-horse-battery" });
  cookie = (res.headers["set-cookie"] as unknown as string[])[0]!.split(";")[0]!;
}, 120_000);

afterAll(async () => {
  await mongoose.disconnect();
  await mongod.stop();
});

beforeEach(async () => {
  await SiteSettings.deleteMany({});
  await ensureSettings();
  revalidate.mockClear();
  destroyMedia.mockClear();
});

describe("public settings", () => {
  it("returns defaults without internal fields", async () => {
    const res = await request(app).get("/api/v1/public/settings");
    expect(res.status).toBe(200);
    expect(res.body.data.siteName).toBe("Rohanul Haque Rohan");
    expect(res.body.data.sections.hero).toBe(true);
    for (const f of ["_id", "__v", "key", "createdAt", "updatedAt"]) expect(res.body.data).not.toHaveProperty(f);
  });
  it("ensureSettings is idempotent (one singleton)", async () => {
    await ensureSettings();
    expect(await SiteSettings.countDocuments()).toBe(1);
  });
});

describe("admin settings", () => {
  it("requires auth", async () => {
    expect((await request(app).get("/api/v1/admin/settings")).status).toBe(401);
  });

  it("GET returns the full doc", async () => {
    const res = await authed("get", "");
    expect(res.status).toBe(200);
    expect(res.body.data.key).toBe("global");
  });

  it("PUT updates, revalidates settings+home", async () => {
    const res = await authed("put", "").send(validUpdate);
    expect(res.status).toBe(200);
    expect(res.body.data.availableForWork).toBe(false);
    expect(res.body.data.socials.github).toBe("https://github.com/x");
    expect(revalidate).toHaveBeenCalledWith(["settings", "home"]);
  });

  it("PUT rejects a too-short meta description with field errors", async () => {
    const res = await authed("put", "").send({ ...validUpdate, seo: { ...validUpdate.seo, metaDescription: "short" } });
    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe("VALIDATION_ERROR");
    // z.flattenError groups nested errors under the top-level key.
    expect(res.body.error.details.fieldErrors.seo[0]).toMatch(/>=50/);
    expect(revalidate).not.toHaveBeenCalled();
  });

  it("PUT rejects a title over 70 chars", async () => {
    const res = await authed("put", "").send({ ...validUpdate, siteTitle: "x".repeat(71) });
    expect(res.status).toBe(400);
  });

  it("PUT destroys a replaced logo but not an unchanged one", async () => {
    await authed("put", "").send({ ...validUpdate, brandLogo: logo("a") });
    expect(destroyMedia).not.toHaveBeenCalled();
    await authed("put", "").send({ ...validUpdate, brandLogo: logo("a") });
    expect(destroyMedia).not.toHaveBeenCalled();
    await authed("put", "").send({ ...validUpdate, brandLogo: logo("b"), seo: { ...validUpdate.seo, ogImage: logo("og1") } });
    expect(destroyMedia).toHaveBeenCalledWith("a");
    await authed("put", "").send({ ...validUpdate, seo: { ...validUpdate.seo, ogImage: null } });
    expect(destroyMedia).toHaveBeenCalledWith("og1");
  });

  it("PUT without media fields leaves existing media alone", async () => {
    await authed("put", "").send({ ...validUpdate, brandLogo: logo("keep") });
    destroyMedia.mockClear();
    const res = await authed("put", "").send(validUpdate);
    expect(res.body.data.brandLogo.publicId).toBe("keep");
    expect(destroyMedia).not.toHaveBeenCalled();
  });

  it("PATCH sections returns all flags and revalidates", async () => {
    const res = await authed("patch", "/sections").send({ key: "blog", visible: false });
    expect(res.status).toBe(200);
    expect(res.body.data.blog).toBe(false);
    expect(res.body.data.hero).toBe(true);
    expect(Object.keys(res.body.data)).toHaveLength(10);
    expect(revalidate).toHaveBeenCalledWith(["settings", "home"]);
  });

  it("PATCH sections rejects an unknown key", async () => {
    expect((await authed("patch", "/sections").send({ key: "nope", visible: true })).status).toBe(400);
  });

  it("PUT contact updates and validates", async () => {
    const ok = await authed("put", "/contact").send({
      email: "me@example.com",
      location: "Dhaka, Bangladesh",
      responseSla: "Replies within 24 hours",
      availabilityLabel: "Available",
      bookingUrl: "https://cal.com/x",
      mapUrl: "https://www.google.com/maps/@25.738937,88.831445,85m/data=!3m1!1e3",
    });
    expect(ok.status).toBe(200);
    expect(ok.body.data.email).toBe("me@example.com");
    expect(revalidate).toHaveBeenCalledWith(["settings", "home"]);

    const bad = await authed("put", "/contact").send({ email: "nope", location: "", responseSla: "", availabilityLabel: "" });
    expect(bad.status).toBe(400);
  });

  it("PUT contact changes only the fields sent", async () => {
    const before = (await authed("get", "")).body.data.contact;
    const res = await authed("put", "/contact").send({ location: "Rangpur, Bangladesh", mapUrl: "https://www.google.com/maps/@25.7,88.8,85m" });
    expect(res.status).toBe(200);
    expect(res.body.data).toMatchObject({ location: "Rangpur, Bangladesh", email: before.email, responseSla: before.responseSla, availabilityLabel: before.availabilityLabel });
    expect((await authed("put", "/contact").send({ location: "" })).status).toBe(400);
  });

  it("only Facebook, LinkedIn and GitHub are kept as social links", async () => {
    const res = await authed("put", "").send({
      ...validUpdate,
      socials: { facebook: "https://facebook.com/me", linkedin: "https://linkedin.com/in/me", github: "https://github.com/me", youtube: "https://youtube.com/@me", x: "https://x.com/me" },
    });
    expect(res.status).toBe(200);
    expect(Object.keys(res.body.data.socials).sort()).toEqual(["facebook", "github", "linkedin"]);
  });

  it("POST reset restores defaults and cleans up media", async () => {
    await authed("put", "").send({ ...validUpdate, brandLogo: logo("zz") });
    await authed("patch", "/sections").send({ key: "blog", visible: false });
    destroyMedia.mockClear();
    const res = await authed("post", "/reset");
    expect(res.status).toBe(200);
    expect(res.body.data.availableForWork).toBe(true);
    expect(res.body.data.sections.blog).toBe(true);
    expect(res.body.data.brandLogo).toBeNull();
    expect(destroyMedia).toHaveBeenCalledWith("zz");
    expect(revalidate).toHaveBeenCalledWith(["settings", "home"]);
  });
});
