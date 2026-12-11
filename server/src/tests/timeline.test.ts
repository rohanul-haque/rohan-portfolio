import mongoose from "mongoose";
import { MongoMemoryServer } from "mongodb-memory-server";
import request from "supertest";
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

const revalidate = vi.hoisted(() => vi.fn());
vi.mock("@/services/revalidate.service", () => ({ revalidate }));

import { app } from "@/app";
import { Timeline } from "@/models/Timeline";
import { seedAdmin } from "@/scripts/seed";
import { listPublic } from "@/services/timeline.service";

const ORIGIN = "http://localhost:3000";
let mongod: MongoMemoryServer;
let cookie = "";

const api = (method: "get" | "post" | "put" | "patch" | "delete", path = "") =>
  request(app)[method](`/api/v1/admin/timeline${path}`).set("Origin", ORIGIN).set("Cookie", cookie);
const entry = (title: string, type = "experience", extra: object = {}) => ({
  type,
  period: "2023 — Present",
  title,
  organization: "TechCraft BD",
  ...extra,
});
const create = async (title: string, type = "experience", extra: object = {}) =>
  (await api("post").send(entry(title, type, extra))).body.data as { _id: string };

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
  await Timeline.deleteMany({});
  revalidate.mockClear();
});

describe("timeline", () => {
  it("requires auth", async () => {
    expect((await request(app).get("/api/v1/admin/timeline")).status).toBe(401);
  });

  it("create → 201; revalidates timeline, home and about", async () => {
    const res = await api("post").send(entry("Senior Developer", "experience", { highlights: ["Cut latency 42%"], locationLabel: "Dhaka • Full-Time" }));
    expect(res.status).toBe(201);
    expect(res.body.data).toMatchObject({ type: "experience", order: 0, isVisible: true, highlights: ["Cut latency 42%"] });
    expect(revalidate).toHaveBeenCalledWith(["timeline", "home", "about"]);
  });

  it("create validation errors → 400 with field errors", async () => {
    const res = await api("post").send({ type: "nope", period: "", title: "", organization: "" });
    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe("VALIDATION_ERROR");
    expect(Object.keys(res.body.error.details.fieldErrors)).toEqual(expect.arrayContaining(["type", "period", "title", "organization"]));
    const nine = Array.from({ length: 9 }, (_, i) => `h${i}`);
    expect((await api("post").send(entry("x", "experience", { highlights: nine }))).status).toBe(400);
    expect((await api("post").send(entry("x", "experience", { highlights: ["y".repeat(201)] }))).status).toBe(400);
    expect((await api("post").send(entry("x", "experience", { summary: "s".repeat(401) }))).status).toBe(400);
  });

  it("admin GET returns { experience, education } including hidden entries", async () => {
    await create("Dev", "experience");
    await create("Hidden job", "experience", { isVisible: false });
    await create("B.Sc.", "education");
    const res = await api("get");
    expect(res.status).toBe(200);
    expect(res.body.data.experience.map((e: { title: string }) => e.title)).toEqual(["Dev", "Hidden job"]);
    expect(res.body.data.education.map((e: { title: string }) => e.title)).toEqual(["B.Sc."]);
  });

  it("update, switching type moves to the end of the other list, 404, delete", async () => {
    await create("Cert", "education");
    const e = await create("Course", "experience");
    const up = await api("put", `/${e._id}`).send(entry("Course", "education", { period: "2022" }));
    expect(up.status).toBe(200);
    expect(up.body.data).toMatchObject({ type: "education", period: "2022", order: 1 });

    expect((await api("put", `/${"a".repeat(24)}`).send(entry("x"))).status).toBe(404);
    expect((await api("delete", `/${e._id}`)).status).toBe(204);
    expect((await api("delete", `/${e._id}`)).status).toBe(404);
  });

  it("reorder persists order = index within a type", async () => {
    const a = await create("A");
    const b = await create("B");
    const c = await create("C");
    const edu = await create("Edu", "education");
    const res = await api("patch", "/reorder").send({ ids: [c._id, a._id, b._id] });
    expect(res.status).toBe(200);
    expect(res.body.data.experience.map((e: { title: string }) => e.title)).toEqual(["C", "A", "B"]);
    expect((await Timeline.findById(edu._id).lean())!.order).toBe(0);
  });

  it("reorder rejects partial lists, duplicates, mixed types and unknown ids", async () => {
    const a = await create("A");
    const b = await create("B");
    const x = await create("X", "education");
    expect((await api("patch", "/reorder").send({ ids: [a._id] })).status).toBe(400);
    expect((await api("patch", "/reorder").send({ ids: [a._id, a._id] })).status).toBe(400);
    expect((await api("patch", "/reorder").send({ ids: [a._id, x._id] })).status).toBe(400);
    expect((await api("patch", "/reorder").send({ ids: ["b".repeat(24)] })).status).toBe(400);
    expect((await api("patch", "/reorder").send({ ids: [b._id, a._id] })).status).toBe(200);
  });

  it("listPublic excludes hidden entries, sorts by order and hides internal fields", async () => {
    await create("Second");
    await create("Hidden", "experience", { isVisible: false });
    const first = await create("First");
    await create("Degree", "education");
    const hidden = (await Timeline.findOne({ title: "Hidden" }).lean())!;
    const second = (await Timeline.findOne({ title: "Second" }).lean())!;
    await api("patch", "/reorder").send({ ids: [first._id, hidden._id.toString(), second._id.toString()] });

    const pub = await listPublic();
    expect(pub.experience.map((e) => e.title)).toEqual(["First", "Second"]);
    expect(pub.education.map((e) => e.title)).toEqual(["Degree"]);
    expect(pub.experience[0]).not.toHaveProperty("_id");
    expect(pub.experience[0]).not.toHaveProperty("isVisible");
  });
});
