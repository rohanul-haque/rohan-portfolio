import mongoose from "mongoose";
import { MongoMemoryServer } from "mongodb-memory-server";
import request from "supertest";
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

const revalidate = vi.hoisted(() => vi.fn());
vi.mock("@/services/revalidate.service", () => ({ revalidate }));

import { app } from "@/app";
import { Skill } from "@/models/Skill";
import { seedAdmin } from "@/scripts/seed";
import { listPublic } from "@/services/skill.service";

const ORIGIN = "http://localhost:3000";
let mongod: MongoMemoryServer;
let cookie = "";

const api = (method: "get" | "post" | "put" | "patch" | "delete", path = "") =>
  request(app)[method](`/api/v1/admin/skills${path}`).set("Origin", ORIGIN).set("Cookie", cookie);
const create = async (name: string, category: string, extra: object = {}) =>
  (await api("post").send({ name, category, ...extra })).body.data as { _id: string };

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
  await Skill.deleteMany({});
  revalidate.mockClear();
});

describe("skills", () => {
  it("requires auth", async () => {
    expect((await request(app).get("/api/v1/admin/skills")).status).toBe(401);
  });

  it("create → 201, order is per category, revalidates skills + home", async () => {
    const a = await api("post").send({ name: "React", category: "frontend", icon: "SiReact", color: "#61DAFB" });
    expect(a.status).toBe(201);
    expect(a.body.data).toMatchObject({ name: "React", category: "frontend", icon: "SiReact", color: "#61DAFB", isVisible: true, order: 0 });
    await create("Next.js", "frontend");
    const node = await api("post").send({ name: "Node.js", category: "backend" });
    expect(node.body.data.order).toBe(0); // separate counter per category
    expect((await Skill.findOne({ name: "Next.js" }).lean())!.order).toBe(1);
    expect(revalidate).toHaveBeenCalledWith(["skills", "home"]);
  });

  it("icon must be a react-icons component name and colour a #RRGGBB hex (empty is allowed)", async () => {
    const bad = (extra: object) => api("post").send({ name: "X", category: "tools", ...extra });
    expect((await bad({ icon: "database" })).status).toBe(400); // old lucide-style name
    expect((await bad({ icon: "Si Express" })).status).toBe(400);
    expect((await bad({ color: "red" })).status).toBe(400);
    expect((await bad({ color: "#12345" })).status).toBe(400);
    expect((await bad({ icon: "", color: "" })).status).toBe(201);
    expect((await bad({ icon: "FaHtml5", color: "#e34f26" })).status).toBe(201);
  });

  it("public list exposes icon and colour", async () => {
    await create("Express", "backend", { icon: "SiExpress", color: "#000000" });
    const groups = await listPublic();
    expect(groups[0]!.skills[0]).toMatchObject({ name: "Express", icon: "SiExpress", color: "#000000" });
  });

  it("create validation errors → 400 with field errors", async () => {
    const res = await api("post").send({ name: "", category: "nope" });
    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe("VALIDATION_ERROR");
    expect(Object.keys(res.body.error.details.fieldErrors)).toEqual(expect.arrayContaining(["name", "category"]));
    expect((await api("post").send({ name: "x".repeat(31), category: "tools" })).status).toBe(400);
  });

  it("admin list is ordered frontend → backend → database → tools, then by order", async () => {
    await create("Git", "tools");
    await create("MongoDB", "database");
    await create("Express", "backend");
    await create("React", "frontend");
    const res = await api("get");
    expect(res.body.data.map((s: { name: string }) => s.name)).toEqual(["React", "Express", "MongoDB", "Git"]);
  });

  it("update, move category (goes to the end of the new group), 404, delete", async () => {
    await create("Express", "backend");
    const s = await create("Prisma", "backend");
    const t = await create("Mongoose", "database");
    expect(t).toBeTruthy();

    const up = await api("put", `/${s._id}`).send({ name: "Prisma ORM", category: "database" });
    expect(up.status).toBe(200);
    expect(up.body.data).toMatchObject({ name: "Prisma ORM", category: "database", order: 1 });

    expect((await api("put", `/${"a".repeat(24)}`).send({ name: "x", category: "tools" })).status).toBe(404);
    expect((await api("delete", `/${s._id}`)).status).toBe(204);
    expect((await api("delete", `/${s._id}`)).status).toBe(404);
  });

  it("reorder persists order = index within a category", async () => {
    const a = await create("A", "frontend");
    const b = await create("B", "frontend");
    const c = await create("C", "frontend");
    const other = await create("Other", "backend");
    const res = await api("patch", "/reorder").send({ ids: [c._id, a._id, b._id] });
    expect(res.status).toBe(200);
    const saved = await Skill.find({ category: "frontend" }).sort({ order: 1 }).lean();
    expect(saved.map((x) => [x.name, x.order])).toEqual([["C", 0], ["A", 1], ["B", 2]]);
    expect((await Skill.findById(other._id).lean())!.order).toBe(0);
  });

  it("reorder rejects partial lists, duplicates, mixed categories and unknown ids", async () => {
    const a = await create("A", "frontend");
    const b = await create("B", "frontend");
    const x = await create("X", "backend");
    expect((await api("patch", "/reorder").send({ ids: [a._id] })).status).toBe(400);
    expect((await api("patch", "/reorder").send({ ids: [a._id, a._id] })).status).toBe(400);
    expect((await api("patch", "/reorder").send({ ids: [a._id, x._id] })).status).toBe(400);
    expect((await api("patch", "/reorder").send({ ids: ["b".repeat(24)] })).status).toBe(400);
    expect((await api("patch", "/reorder").send({ ids: [b._id, a._id] })).status).toBe(200);
  });

  it("listPublic: only visible skills, grouped frontend → backend → database → tools, sorted by order", async () => {
    await create("Git", "tools");
    await create("Hidden", "frontend", { isVisible: false });
    await create("Express", "backend");
    const next = await create("Next.js", "frontend");
    const react = await create("React", "frontend");
    const hidden = (await Skill.findOne({ name: "Hidden" }).lean())!;
    await api("patch", "/reorder").send({ ids: [react._id, hidden._id.toString(), next._id] });

    const groups = await listPublic();
    expect(groups.map((g) => g.category)).toEqual(["frontend", "backend", "tools"]); // database empty → omitted
    expect(groups[0]!.skills.map((s) => s.name)).toEqual(["React", "Next.js"]);
    expect(groups[0]!.skills[0]).not.toHaveProperty("_id");
    expect(groups[0]!.skills[0]).not.toHaveProperty("isVisible");
  });
});
