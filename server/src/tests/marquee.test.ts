import mongoose from "mongoose";
import { MongoMemoryServer } from "mongodb-memory-server";
import request from "supertest";
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

const revalidate = vi.hoisted(() => vi.fn());
vi.mock("@/services/revalidate.service", () => ({ revalidate }));

import { app } from "@/app";
import { Hero } from "@/models/Hero";
import { Marquee } from "@/models/Marquee";
import { seedAdmin } from "@/scripts/seed";
import { getPublicMarquee } from "@/services/marquee.service";

const ORIGIN = "http://localhost:3000";
let mongod: MongoMemoryServer;
let cookie = "";

const api = (method: "get" | "put") => request(app)[method]("/api/v1/admin/marquee").set("Origin", ORIGIN).set("Cookie", cookie);
const valid = { items: ["React", "Node.js"], speed: 5, direction: "right", pauseOnHover: true, separator: "•", isVisible: true };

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
  await Promise.all([Marquee.deleteMany({}), Hero.deleteMany({})]);
  revalidate.mockClear();
});

describe("admin marquee", () => {
  it("requires auth", async () => {
    expect((await request(app).get("/api/v1/admin/marquee")).status).toBe(401);
    expect((await request(app).put("/api/v1/admin/marquee").send(valid)).status).toBe(401);
  });

  it("GET creates the defaults on first read", async () => {
    const res = await api("get");
    expect(res.status).toBe(200);
    expect(res.body.data).toMatchObject({ speed: 3, direction: "left", pauseOnHover: false, separator: "✱", isVisible: true });
    expect(res.body.data.items.length).toBeGreaterThan(0);
  });

  it("carries the old Hero.techMarquee list over when the marquee is first created", async () => {
    await Hero.collection.insertOne({ key: "global", greeting: "x", name: "n", intro: "i", techMarquee: ["Vue", "Svelte"] });
    expect((await api("get")).body.data.items).toEqual(["Vue", "Svelte"]);
  });

  it("the old Hero.techMarquee field is not exposed by the hero endpoint any more", async () => {
    await Hero.collection.insertOne({ key: "global", greeting: "x", name: "n", intro: "i", primaryCta: { label: "a", href: "#a" }, secondaryCta: { label: "b", href: "#b" }, techMarquee: ["Vue"] });
    const res = await request(app).get("/api/v1/admin/hero").set("Origin", ORIGIN).set("Cookie", cookie);
    expect(res.body.data).not.toHaveProperty("techMarquee");
  });

  it("PUT saves every setting and revalidates marquee + home", async () => {
    const res = await api("put").send(valid);
    expect(res.status).toBe(200);
    expect(res.body.data).toMatchObject(valid);
    expect(revalidate).toHaveBeenCalledWith(["marquee", "home"]);
    expect((await api("get")).body.data).toMatchObject(valid);
  });

  it("PUT validates items, speed, direction and separator", async () => {
    const bad = (extra: object) => api("put").send({ ...valid, ...extra });
    expect((await bad({ items: Array.from({ length: 31 }, (_, i) => `t${i}`) })).status).toBe(400);
    expect((await bad({ items: ["x".repeat(25)] })).status).toBe(400);
    expect((await bad({ items: [""] })).status).toBe(400);
    expect((await bad({ speed: 0 })).status).toBe(400);
    expect((await bad({ speed: 11 })).status).toBe(400);
    expect((await bad({ speed: 2.5 })).status).toBe(400);
    expect((await bad({ direction: "up" })).status).toBe(400);
    expect((await bad({ separator: "abcd" })).status).toBe(400);
    expect((await bad({ items: [], separator: "" })).status).toBe(200); // empty is allowed
  });

  it("public marquee is null when switched off or empty, otherwise the display settings", async () => {
    await api("put").send(valid);
    expect(await getPublicMarquee()).toEqual({ items: ["React", "Node.js"], speed: 5, direction: "right", pauseOnHover: true, separator: "•" });
    await api("put").send({ ...valid, isVisible: false });
    expect(await getPublicMarquee()).toBeNull();
    await api("put").send({ ...valid, items: [] });
    expect(await getPublicMarquee()).toBeNull();
  });
});
