import mongoose from "mongoose";
import { MongoMemoryServer } from "mongodb-memory-server";
import request from "supertest";
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

const sendMail = vi.hoisted(() => vi.fn());
vi.mock("@/services/mail.service", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/services/mail.service")>()),
  sendMail,
}));

import { app } from "@/app";
import { ContactMessage } from "@/models/ContactMessage";
import { seedAdmin } from "@/scripts/seed";

const ORIGIN = "http://localhost:3000";
let mongod: MongoMemoryServer;
let cookie = "";
let ipCounter = 0;

const admin = (method: "get" | "post" | "patch" | "delete", path = "") =>
  request(app)[method](`/api/v1/admin/messages${path}`).set("Origin", ORIGIN).set("Cookie", cookie);
const valid = (extra: object = {}) => ({
  name: "Jane Doe",
  email: "Jane@Example.com",
  subject: "project",
  budget: "3k-8k",
  message: "Hello, I would like to work with you.",
  ...extra,
});
const send = (body: object, ip = `10.9.${++ipCounter}.1`) =>
  request(app).post("/api/v1/public/contact").set("X-Forwarded-For", ip).set("User-Agent", "vitest").send(body);
const seed = (extra: object = {}) =>
  ContactMessage.create({ name: "Seeded", email: "s@example.com", subject: "job", message: "Seeded message body", ...extra });
const flush = () => new Promise((r) => setTimeout(r, 20));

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
  await ContactMessage.deleteMany({});
  sendMail.mockReset();
  sendMail.mockResolvedValue(undefined);
});

describe("POST /public/contact", () => {
  it("saves the message (hashed IP, lowercased email), 201, and notifies CONTACT_TO_EMAIL with replyTo the visitor", async () => {
    const res = await send(valid({ pageUrl: "http://localhost:3000/contact" }), "203.0.113.9");
    expect(res.status).toBe(201);
    const doc = await ContactMessage.findOne().lean();
    expect(doc).toMatchObject({ name: "Jane Doe", email: "jane@example.com", status: "unread", subject: "project", budget: "3k-8k" });
    expect(doc?.meta?.ipHash).toMatch(/^[0-9a-f]{64}$/);
    expect(doc?.meta?.ipHash).not.toContain("203.0.113.9");
    expect(doc?.meta?.userAgent).toBe("vitest");
    await flush();
    expect(sendMail).toHaveBeenCalledTimes(1);
    expect(sendMail.mock.calls[0]![0]).toMatchObject({ to: "a@example.com", replyTo: "jane@example.com" });
    expect(sendMail.mock.calls[0]![0].subject).toContain("Project inquiry");
  });

  it("escapes user input in the notification HTML and keeps the subject on one line", async () => {
    await send(valid({ name: "Eve\r\nBcc: x@y.z", message: "<script>alert(1)</script> hello there" }));
    await flush();
    const mail = sendMail.mock.calls[0]![0];
    expect(mail.html).not.toContain("<script>");
    expect(mail.html).toContain("&lt;script&gt;");
    expect(mail.subject).not.toMatch(/[\r\n]/);
  });

  it("honeypot filled → 201 but nothing saved or sent", async () => {
    const res = await send(valid({ website: "http://spam.example" }));
    expect(res.status).toBe(201);
    expect(await ContactMessage.countDocuments()).toBe(0);
    await flush();
    expect(sendMail).not.toHaveBeenCalled();
  });

  it("a failing notification does not fail the request", async () => {
    sendMail.mockRejectedValue(new Error("resend down"));
    const res = await send(valid());
    expect(res.status).toBe(201);
    await flush();
    expect(await ContactMessage.countDocuments()).toBe(1);
  });

  it("validates fields → 400", async () => {
    for (const bad of [
      valid({ name: "J" }),
      valid({ email: "nope" }),
      valid({ subject: "spam" }),
      valid({ budget: "1m" }),
      valid({ message: "short" }),
      valid({ message: "x".repeat(1001) }),
    ]) {
      expect((await send(bad)).status).toBe(400);
    }
    expect(await ContactMessage.countDocuments()).toBe(0);
  });

  it("6th submission within an hour from one IP → 429", async () => {
    const ip = "198.51.100.7";
    for (let i = 0; i < 5; i++) expect((await send(valid(), ip)).status).toBe(201);
    const sixth = await send(valid(), ip);
    expect(sixth.status).toBe(429);
    expect(sixth.body.error.code).toBe("RATE_LIMITED");
    expect((await send(valid(), "198.51.100.8")).status).toBe(201);
  });
});

describe("admin messages", () => {
  it("requires auth", async () => {
    expect((await request(app).get("/api/v1/admin/messages")).status).toBe(401);
    expect((await request(app).get("/api/v1/admin/messages/unread-count")).status).toBe(401);
  });

  it("list has counts per status, filter, search and no replies / meta", async () => {
    await seed();
    await seed({ status: "read", name: "Reader" });
    await seed({ status: "replied" });
    const all = await admin("get");
    expect(all.body.meta).toMatchObject({ total: 3, counts: { all: 3, unread: 1, read: 1, replied: 1, archived: 0 } });
    expect(all.body.data[0]).not.toHaveProperty("meta");
    expect((await admin("get", "?status=read")).body.data).toHaveLength(1);
    expect((await admin("get", "?q=reader")).body.data).toHaveLength(1);
    expect((await admin("get", "?status=bogus")).status).toBe(400);
  });

  it("unread-count", async () => {
    await seed();
    await seed();
    await seed({ status: "read" });
    expect((await admin("get", "/unread-count")).body.data).toEqual({ count: 2 });
  });

  it("opening a message marks it read; ipHash is not exposed", async () => {
    const m = await seed({ meta: { ipHash: "abc" } });
    const res = await admin("get", `/${m._id}`);
    expect(res.body.data).toMatchObject({ status: "read" });
    expect(res.body.data.readAt).toBeTruthy();
    expect(res.body.data.meta).not.toHaveProperty("ipHash");
    expect((await admin("get", `/${new mongoose.Types.ObjectId()}`)).status).toBe(404);
    // opening a replied message does not downgrade it
    const replied = await seed({ status: "replied" });
    expect((await admin("get", `/${replied._id}`)).body.data.status).toBe("replied");
  });

  it("PATCH status", async () => {
    const m = await seed();
    expect((await admin("patch", `/${m._id}`).send({ status: "archived" })).body.data.status).toBe("archived");
    expect((await admin("patch", `/${m._id}`).send({ status: "nope" })).status).toBe(400);
  });

  it("reply emails the visitor (replyTo admin, 'Re: <label>'), stores it and sets replied", async () => {
    const m = await seed({ email: "visitor@example.com", subject: "project" });
    const res = await admin("post", `/${m._id}/reply`).send({ body: "Thanks <b>for</b> writing!" });
    expect(res.status).toBe(200);
    expect(res.body.data.status).toBe("replied");
    expect(res.body.data.replies).toHaveLength(1);
    expect(res.body.data.replies[0].body).toBe("Thanks <b>for</b> writing!");
    const mail = sendMail.mock.calls[0]![0];
    expect(mail).toMatchObject({ to: "visitor@example.com", subject: "Re: Project inquiry", replyTo: "a@example.com" });
    expect(mail.html).not.toContain("<b>");
  });

  it("reply failure → 502 UPSTREAM_ERROR and the message is left unchanged", async () => {
    sendMail.mockRejectedValue(new Error("resend down"));
    const m = await seed();
    const res = await admin("post", `/${m._id}/reply`).send({ body: "Hello there" });
    expect(res.status).toBe(502);
    expect(res.body.error.code).toBe("UPSTREAM_ERROR");
    const after = await ContactMessage.findById(m._id).lean();
    expect(after?.status).toBe("unread");
    expect(after?.replies).toHaveLength(0);
  });

  it("reply validates the body", async () => {
    const m = await seed();
    expect((await admin("post", `/${m._id}/reply`).send({ body: " " })).status).toBe(400);
    expect(sendMail).not.toHaveBeenCalled();
  });

  it("mark-all-read only touches unread messages", async () => {
    await seed();
    await seed();
    await seed({ status: "replied" });
    const res = await admin("post", "/mark-all-read");
    expect(res.body.data).toEqual({ modified: 2 });
    expect((await admin("get", "/unread-count")).body.data.count).toBe(0);
    expect(await ContactMessage.countDocuments({ status: "replied" })).toBe(1);
  });

  it("delete", async () => {
    const m = await seed();
    expect((await admin("delete", `/${m._id}`)).status).toBe(204);
    expect((await admin("delete", `/${m._id}`)).status).toBe(404);
  });
});
