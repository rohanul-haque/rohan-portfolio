import mongoose from "mongoose";
import { MongoMemoryServer } from "mongodb-memory-server";
import request from "supertest";
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

const revalidate = vi.hoisted(() => vi.fn());
const destroyMedia = vi.hoisted(() => vi.fn());
vi.mock("@/services/revalidate.service", () => ({ revalidate }));
vi.mock("@/services/media.service", () => ({ destroyMedia, uploadMedia: vi.fn() }));

import { app } from "@/app";
import { initialsOf, TeamMember } from "@/models/TeamMember";
import { seedAdmin } from "@/scripts/seed";
import { listPublic } from "@/services/team.service";

const ORIGIN = "http://localhost:3000";
let mongod: MongoMemoryServer;
let cookie = "";

const api = (method: "get" | "post" | "put" | "patch" | "delete", path = "") =>
  request(app)[method](`/api/v1/admin/team${path}`).set("Origin", ORIGIN).set("Cookie", cookie);
const member = (name: string, extra: object = {}) => ({ name, role: "Frontend Engineer", ...extra });
const create = async (name: string, extra: object = {}) => (await api("post").send(member(name, extra))).body.data as { _id: string };
const photo = (id: string) => ({ url: `https://res.cloudinary.com/demo/image/upload/${id}.png`, publicId: id, alt: "" });

beforeAll(async () => {
  mongod = await MongoMemoryServer.create();
  await mongoose.connect(mongod.getUri());
  await seedAdmin("admin@example.com", "correct-horse-battery");
  const res = await request(app).post("/api/v1/auth/login").set("Origin", ORIGIN).set("X-Forwarded-For", "10.2.2.2")
    .send({ email: "admin@example.com", password: "correct-horse-battery" });
  cookie = (res.headers["set-cookie"] as unknown as string[])[0]!.split(";")[0]!;
}, 120_000);

afterAll(async () => {
  await mongoose.disconnect();
  await mongod.stop();
});

beforeEach(async () => {
  await TeamMember.deleteMany({});
  revalidate.mockClear();
  destroyMedia.mockClear();
});

describe("initialsOf", () => {
  it("uses the first letters of the first two words, uppercase", () => {
    expect(initialsOf("Farhan Sadik")).toBe("FS");
    expect(initialsOf("farhan")).toBe("F");
    expect(initialsOf("  Md  Rohan  Haque ")).toBe("MR");
  });
});

describe("team", () => {
  it("requires auth", async () => {
    expect((await request(app).get("/api/v1/admin/team")).status).toBe(401);
  });

  it("create without a photo returns initials 'FS' for Farhan Sadik; revalidates team + home", async () => {
    const res = await api("post").send(member("Farhan Sadik", { bio: "Builds UIs", socials: { github: "https://github.com/f" } }));
    expect(res.status).toBe(201);
    expect(res.body.data).toMatchObject({ name: "Farhan Sadik", initials: "FS", order: 0, isVisible: true, photo: null });
    expect(res.body.data).not.toHaveProperty("id");
    expect(revalidate).toHaveBeenCalledWith(["team", "home"]);
    const list = await api("get");
    expect(list.body.data[0].initials).toBe("FS");
  });

  it("create validation errors → 400 with field errors", async () => {
    const res = await api("post").send({ name: "A", role: "" });
    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe("VALIDATION_ERROR");
    expect(Object.keys(res.body.error.details.fieldErrors)).toEqual(expect.arrayContaining(["name", "role"]));
    expect((await api("post").send(member("Valid Name", { role: "r".repeat(41) }))).status).toBe(400);
    expect((await api("post").send(member("Valid Name", { bio: "b".repeat(141) }))).status).toBe(400);
    expect((await api("post").send(member("Valid Name", { socials: { github: "not a url" } }))).status).toBe(400);
  });

  it("update replacing/removing the photo destroys the old one; omitting keeps it", async () => {
    const m = await create("Farhan Sadik", { photo: photo("p1") });
    await api("put", `/${m._id}`).send(member("Farhan Sadik")); // omitted = keep
    expect(destroyMedia).not.toHaveBeenCalled();
    expect((await api("get")).body.data[0].photo.publicId).toBe("p1");

    await api("put", `/${m._id}`).send(member("Farhan Sadik", { photo: photo("p2") }));
    expect(destroyMedia).toHaveBeenCalledWith("p1");
    await api("put", `/${m._id}`).send(member("Farhan Sadik", { photo: null }));
    expect(destroyMedia).toHaveBeenCalledWith("p2");
  });

  it("update returns initials; 404 on unknown id", async () => {
    const m = await create("Old Name");
    const res = await api("put", `/${m._id}`).send(member("Nusrat Jahan"));
    expect(res.status).toBe(200);
    expect(res.body.data.initials).toBe("NJ");
    expect((await api("put", `/${"a".repeat(24)}`).send(member("Nobody Here"))).status).toBe(404);
  });

  it("delete destroys the photo; 404 afterwards", async () => {
    const m = await create("Farhan Sadik", { photo: photo("gone") });
    expect((await api("delete", `/${m._id}`)).status).toBe(204);
    expect(destroyMedia).toHaveBeenCalledWith("gone");
    expect((await api("delete", `/${m._id}`)).status).toBe(404);
  });

  it("reorder persists order = array index and rejects bad id lists", async () => {
    const a = await create("Aaa Aaa");
    const b = await create("Bbb Bbb");
    const c = await create("Ccc Ccc");
    const res = await api("patch", "/reorder").send({ ids: [c._id, a._id, b._id] });
    expect(res.status).toBe(200);
    const saved = await TeamMember.find().sort({ order: 1 }).lean();
    expect(saved.map((x) => [x.name, x.order])).toEqual([["Ccc Ccc", 0], ["Aaa Aaa", 1], ["Bbb Bbb", 2]]);

    expect((await api("patch", "/reorder").send({ ids: [a._id] })).status).toBe(400);
    expect((await api("patch", "/reorder").send({ ids: [a._id, a._id, b._id] })).status).toBe(400);
    expect((await api("patch", "/reorder").send({ ids: [a._id, b._id, "d".repeat(24)] })).status).toBe(400);
  });

  it("listPublic returns only visible members sorted by order, with initials and no internal fields", async () => {
    const second = await create("Second Member");
    const hidden = await create("Hidden Member", { isVisible: false });
    const first = await create("First Member");
    await api("patch", "/reorder").send({ ids: [first._id, hidden._id, second._id] });

    const items = await listPublic();
    expect(items.map((i) => i.name)).toEqual(["First Member", "Second Member"]);
    expect(items[0]!.initials).toBe("FM");
    expect(items[0]).not.toHaveProperty("_id");
    expect(items[0]).not.toHaveProperty("isVisible");
  });
});
