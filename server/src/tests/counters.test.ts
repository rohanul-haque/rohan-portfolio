import mongoose from "mongoose";
import { MongoMemoryServer } from "mongodb-memory-server";
import request from "supertest";
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

const revalidate = vi.hoisted(() => vi.fn());
vi.mock("@/services/revalidate.service", () => ({ revalidate }));

import { app } from "@/app";
import { Counter } from "@/models/Counter";
import { seedAdmin } from "@/scripts/seed";
import { listPublic } from "@/services/counter.service";

const ORIGIN = "http://localhost:3000";
let mongod: MongoMemoryServer;
let cookie = "";

const api = (method: "get" | "post" | "put" | "patch" | "delete", path = "") =>
  request(app)[method](`/api/v1/admin/counters${path}`).set("Origin", ORIGIN).set("Cookie", cookie);
const make = (label: string, extra: object = {}) => ({ label, value: 3, suffix: "+", ...extra });
const create = async (label: string, extra: object = {}) => (await api("post").send(make(label, extra))).body.data as { _id: string };

beforeAll(async () => {
  mongod = await MongoMemoryServer.create();
  await mongoose.connect(mongod.getUri());
  await seedAdmin("admin@example.com", "correct-horse-battery");
  const res = await request(app).post("/api/v1/auth/login").set("Origin", ORIGIN).set("X-Forwarded-For", "10.6.6.6")
    .send({ email: "admin@example.com", password: "correct-horse-battery" });
  cookie = (res.headers["set-cookie"] as unknown as string[])[0]!.split(";")[0]!;
}, 120_000);

afterAll(async () => {
  await mongoose.disconnect();
  await mongod.stop();
});

beforeEach(async () => {
  await Counter.deleteMany({});
  revalidate.mockClear();
});

describe("counters", () => {
  it("requires auth", async () => {
    expect((await request(app).get("/api/v1/admin/counters")).status).toBe(401);
  });

  it("create → 201, appended in order, revalidates counters + home", async () => {
    const a = await api("post").send(make("Years Experience"));
    expect(a.status).toBe(201);
    expect(a.body.data).toMatchObject({ label: "Years Experience", suffix: "+", color: "main", isVisible: true, order: 0 });
    await create("Projects Shipped");
    const list = await api("get");
    expect(list.body.data.map((c: { order: number }) => c.order)).toEqual([0, 1]);
    expect(revalidate).toHaveBeenCalledWith(["counters", "home"]);
  });

  it("create validation errors → 400 with field errors", async () => {
    const res = await api("post").send({ label: "", value: -1, suffix: "x" });
    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe("VALIDATION_ERROR");
    expect(Object.keys(res.body.error.details.fieldErrors)).toEqual(expect.arrayContaining(["label", "value", "suffix"]));
    expect((await api("post").send(make("x".repeat(31)))).status).toBe(400);
  });

  it("a 7th counter → 400", async () => {
    for (let i = 0; i < 6; i++) expect((await api("post").send(make(`C${i}`))).status).toBe(201);
    const res = await api("post").send(make("C6"));
    expect(res.status).toBe(400);
    expect(res.body.error.message).toMatch(/6/);
    expect(await Counter.countDocuments()).toBe(6);
  });

  it("update, 404 on unknown id, delete", async () => {
    const c = await create("Old");
    const up = await api("put", `/${c._id}`).send(make("New", { autoSource: "projects", color: "yellow" }));
    expect(up.status).toBe(200);
    expect(up.body.data).toMatchObject({ label: "New", autoSource: "projects", color: "yellow" });

    const missing = "a".repeat(24);
    expect((await api("put", `/${missing}`).send(make("x"))).status).toBe(404);
    expect((await api("put", "/not-an-id").send(make("x"))).status).toBe(400);

    expect((await api("delete", `/${c._id}`)).status).toBe(204);
    expect((await api("delete", `/${c._id}`)).status).toBe(404);
  });

  it("reorder persists order = array index", async () => {
    const a = await create("A");
    const b = await create("B");
    const c = await create("C");
    const res = await api("patch", "/reorder").send({ ids: [c._id, a._id, b._id] });
    expect(res.status).toBe(200);
    expect(res.body.data.map((x: { label: string }) => x.label)).toEqual(["C", "A", "B"]);
    const saved = await Counter.find().sort({ order: 1 }).lean();
    expect(saved.map((x) => [x.label, x.order])).toEqual([["C", 0], ["A", 1], ["B", 2]]);
  });

  it("reorder rejects missing, duplicate and unknown ids", async () => {
    const a = await create("A");
    const b = await create("B");
    expect((await api("patch", "/reorder").send({ ids: [a._id] })).status).toBe(400);
    expect((await api("patch", "/reorder").send({ ids: [a._id, a._id] })).status).toBe(400);
    expect((await api("patch", "/reorder").send({ ids: [a._id, "b".repeat(24)] })).status).toBe(400);
    expect((await api("patch", "/reorder").send({ ids: [b._id, a._id] })).status).toBe(200);
  });

  it("listPublic returns only visible counters sorted by order, without internal fields", async () => {
    const second = await create("Second");
    await create("Hidden", { isVisible: false });
    const first = await create("First");
    const hidden = (await Counter.findOne({ label: "Hidden" }).lean())!;
    await api("patch", "/reorder").send({ ids: [first._id, hidden._id.toString(), second._id] });

    const items = await listPublic();
    expect(items.map((i) => i.label)).toEqual(["First", "Second"]);
    expect(items[0]).not.toHaveProperty("_id");
    expect(items[0]).not.toHaveProperty("isVisible");
  });
});
