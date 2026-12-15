import mongoose from "mongoose";
import { MongoMemoryServer } from "mongodb-memory-server";
import request from "supertest";
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

const revalidate = vi.hoisted(() => vi.fn());
const destroyMedia = vi.hoisted(() => vi.fn());
vi.mock("@/services/revalidate.service", () => ({ revalidate }));
vi.mock("@/services/media.service", () => ({ destroyMedia, uploadMedia: vi.fn() }));

import { app } from "@/app";
import { Hero } from "@/models/Hero";
import { seedAdmin } from "@/scripts/seed";
import { ensureHero } from "@/services/hero.service";

const ORIGIN = "http://localhost:3000";
let mongod: MongoMemoryServer;
let cookie = "";

const valid = {
  greeting: "Hello, I'm",
  name: "Rohanul Haque Rohan",
  nameBn: "রোহানুল হক রোহান",
  roles: ["MERN Stack Developer", "Next.js Engineer"],
  intro: "I build fast, scalable full-stack web applications from Dhaka.",
  primaryCta: { label: "Download CV", href: "#about" },
  secondaryCta: { label: "Contact Me", href: "https://example.com/contact" },
};
const img = (id: string) => ({ url: `https://res.cloudinary.com/demo/image/upload/${id}.png`, publicId: id, alt: "" });
const hero = (method: "get" | "put", body?: unknown) => {
  const r = request(app)[method]("/api/v1/admin/hero").set("Origin", ORIGIN).set("Cookie", cookie);
  return body === undefined ? r : r.send(body as object);
};

beforeAll(async () => {
  mongod = await MongoMemoryServer.create();
  await mongoose.connect(mongod.getUri());
  await seedAdmin("admin@example.com", "correct-horse-battery");
  const res = await request(app).post("/api/v1/auth/login").set("Origin", ORIGIN).set("X-Forwarded-For", "10.7.7.7")
    .send({ email: "admin@example.com", password: "correct-horse-battery" });
  cookie = (res.headers["set-cookie"] as unknown as string[])[0]!.split(";")[0]!;
}, 120_000);

afterAll(async () => {
  await mongoose.disconnect();
  await mongod.stop();
});

beforeEach(async () => {
  await Hero.deleteMany({});
  revalidate.mockClear();
  destroyMedia.mockClear();
});

describe("admin hero", () => {
  it("requires auth", async () => {
    expect((await request(app).get("/api/v1/admin/hero")).status).toBe(401);
  });

  it("GET creates and returns the default singleton", async () => {
    const res = await hero("get");
    expect(res.status).toBe(200);
    expect(res.body.data.name).toBe("Rohanul Haque Rohan");
    expect(res.body.data.roles.length).toBeGreaterThan(0);
    await ensureHero();
    expect(await Hero.countDocuments()).toBe(1);
  });

  it("PUT updates and revalidates hero + home", async () => {
    const res = await hero("put", valid);
    expect(res.status).toBe(200);
    expect(res.body.data.roles).toEqual(valid.roles);
    expect(res.body.data.secondaryCta.href).toBe("https://example.com/contact");
    expect(revalidate).toHaveBeenCalledWith(["hero", "home"]);
  });

  it("PUT with a 10-char intro → 400 with a field error on intro", async () => {
    const res = await hero("put", { ...valid, intro: "too short!" });
    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe("VALIDATION_ERROR");
    expect(res.body.error.details.fieldErrors.intro[0]).toMatch(/20/);
    expect(revalidate).not.toHaveBeenCalled();
  });

  it("PUT rejects >5 roles and bad hrefs", async () => {
    const six = ["a", "b", "c", "d", "e", "f"];
    expect((await hero("put", { ...valid, roles: six })).status).toBe(400);
    expect((await hero("put", { ...valid, primaryCta: { label: "Go", href: "javascript:alert(1)" } })).status).toBe(400);
    expect((await hero("put", { ...valid, primaryCta: { label: "Go", href: "//evil.example" } })).status).toBe(400);
    expect((await hero("put", { ...valid, primaryCta: { label: "Go", href: "/about" } })).status).toBe(200);
  });

  it("replacing the image destroys the old one; keeping or omitting it does not", async () => {
    await hero("put", { ...valid, image: img("one") });
    expect(destroyMedia).not.toHaveBeenCalled();
    await hero("put", { ...valid, image: img("one") });
    await hero("put", valid); // omitted = keep
    expect(destroyMedia).not.toHaveBeenCalled();
    expect((await hero("get")).body.data.image.publicId).toBe("one");

    await hero("put", { ...valid, image: img("two") });
    expect(destroyMedia).toHaveBeenCalledWith("one");
    await hero("put", { ...valid, image: null });
    expect(destroyMedia).toHaveBeenCalledWith("two");
    expect((await hero("get")).body.data.image).toBeNull();
  });

  it("the three image cards default to 3, can be edited, and must stay 3 with text", async () => {
    const defaults = (await hero("get")).body.data.floatCards as Array<{ icon: string; text: string; visible: boolean }>;
    expect(defaults).toHaveLength(3);
    const cards = [
      { icon: "🚀", text: "Open to work", visible: true },
      { icon: "", text: "5 years of experience", visible: false },
      { icon: "⚡", text: "Fast replies", visible: true },
    ];
    const saved = await hero("put", { ...valid, floatCards: cards });
    expect(saved.status).toBe(200);
    expect(saved.body.data.floatCards).toEqual(cards);
    // omitted = keep
    await hero("put", valid);
    expect((await hero("get")).body.data.floatCards).toEqual(cards);
    // wrong count / empty text → 400
    expect((await hero("put", { ...valid, floatCards: cards.slice(0, 2) })).status).toBe(400);
    expect((await hero("put", { ...valid, floatCards: [cards[0], { ...cards[1], text: " " }, cards[2]] })).status).toBe(400);
  });
});
