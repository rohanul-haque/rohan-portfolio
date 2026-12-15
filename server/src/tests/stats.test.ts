import mongoose from "mongoose";
import { MongoMemoryServer } from "mongodb-memory-server";
import request from "supertest";
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("@/services/revalidate.service", () => ({ revalidate: vi.fn() }));
vi.mock("@/services/media.service", () => ({ destroyMedia: vi.fn(), uploadMedia: vi.fn() }));

import { app } from "@/app";
import { ContactMessage } from "@/models/ContactMessage";
import { Marquee } from "@/models/Marquee";
import { Post } from "@/models/Post";
import { Project } from "@/models/Project";
import { SiteSettings } from "@/models/SiteSettings";
import { TeamMember } from "@/models/TeamMember";
import { Timeline } from "@/models/Timeline";
import { Video } from "@/models/Video";
import { seedAdmin } from "@/scripts/seed";
import { contentPerMonth, summary } from "@/services/stats.service";

const ORIGIN = "http://localhost:3000";
let mongod: MongoMemoryServer;
let cookie = "";

const get = (path: string) => request(app).get(`/api/v1/admin/stats${path}`).set("Origin", ORIGIN).set("Cookie", cookie);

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
  await Promise.all([
    Project.deleteMany({}),
    Post.deleteMany({}),
    Video.deleteMany({}),
    TeamMember.deleteMany({}),
    Timeline.deleteMany({}),
    ContactMessage.deleteMany({}),
  ]);
});

const NOW = new Date("2026-12-14T08:00:00Z"); // 14 Dec, Dhaka
/** `publishedAt` doubles as the creation date: the chart counts by `createdAt`, so the helpers set both. */
const project = (slug: string, publishedAt: Date | undefined, status: "draft" | "published" = "published") =>
  Project.create({ title: slug, slug, category: "fullstack", summary: "s", status, publishedAt, createdAt: publishedAt, techStack: [] });
const post = (slug: string, publishedAt: Date | undefined, status: "draft" | "published" = "published") =>
  Post.create({ title: slug, slug, excerpt: "e", contentHtml: "<p>x</p>", contentText: "x", status, publishedAt, createdAt: publishedAt });
const video = (n: string, publishedAt: Date | undefined, views = 0, status: "draft" | "published" = "published") =>
  Video.create({ title: n, url: "https://youtu.be/abc123def45", platform: "youtube", status, publishedAt, createdAt: publishedAt, views });

describe("auth", () => {
  it("requires a login", async () => {
    expect((await request(app).get("/api/v1/admin/stats/summary")).status).toBe(401);
    expect((await request(app).get("/api/v1/admin/stats/content-per-month")).status).toBe(401);
  });
});

describe("summary", () => {
  it("returns zeros and a full sections block on an empty database", async () => {
    const res = await get("/summary");
    expect(res.status).toBe(200);
    expect(res.body.data).toMatchObject({
      projects: { total: 0, newThisMonth: 0 },
      posts: { total: 0, published: 0 },
      videos: { total: 0, totalViews: 0 },
      team: { total: 0, active: 0 },
      messages: { unread: 0 },
      timeline: { experience: 0, education: 0 },
      sections: { visible: 11, total: 11, flags: { marquee: true } },
      recentMessages: [],
    });
  });

  it("counts everything the list pages count (drafts included in totals)", async () => {
    await project("p1", new Date("2026-12-02T10:00:00Z"));
    await project("p2", new Date("2026-11-20T10:00:00Z"));
    await project("p3", undefined, "draft");
    await post("a", new Date("2026-12-01T10:00:00Z"));
    await post("b", undefined, "draft");
    await video("v1", new Date("2026-12-01T10:00:00Z"), 120);
    await video("v2", undefined, 30, "draft");
    await TeamMember.create([{ name: "A B", role: "r" }, { name: "C D", role: "r", isVisible: false }]);
    await Timeline.create([
      { type: "experience", period: "2020", title: "t", organization: "o" },
      { type: "experience", period: "2021", title: "t", organization: "o" },
      { type: "education", period: "2018", title: "t", organization: "o" },
    ]);
    await ContactMessage.create([
      { name: "N1", email: "a@b.co", subject: "project", message: "hello there" },
      { name: "N2", email: "c@d.co", subject: "job", message: "hello again", status: "read" },
    ]);

    const data = await summary(NOW);
    expect(data.projects).toEqual({ total: 3, newThisMonth: 1 });
    expect(data.posts).toEqual({ total: 2, published: 1 });
    expect(data.videos).toEqual({ total: 2, totalViews: 150 });
    expect(data.team).toEqual({ total: 2, active: 1 });
    expect(data.messages.unread).toBe(1);
    expect(data.timeline).toEqual({ experience: 2, education: 1 });
    expect(data.recentMessages.map((m) => m.name)).toEqual(["N2", "N1"]);
    expect(data.recentMessages[0]).toMatchObject({ preview: "hello again", status: "read", subject: "job" });
    expect(data.recentMessages[0]).not.toHaveProperty("message");
  });

  it("limits recent messages to 5 and reflects hidden sections", async () => {
    await ContactMessage.create(Array.from({ length: 7 }, (_, i) => ({ name: `M${i}`, email: "a@b.co", subject: "other" as const, message: "hi there" })));
    await get("/summary"); // makes sure the settings singleton exists
    await SiteSettings.updateOne({ key: "global" }, { $set: { "sections.blog": false, "sections.videos": false } });
    const { body } = await get("/summary");
    expect(body.data.recentMessages).toHaveLength(5);
    expect(body.data.sections).toMatchObject({ visible: 9, total: 11, flags: { blog: false, videos: false, hero: true, marquee: true } });
  });
});

describe("summary: marquee", () => {
  it("counts as a live section only while it is on and has words", async () => {
    await get("/summary"); // creates the marquee singleton with its default words
    expect((await get("/summary")).body.data.sections.flags.marquee).toBe(true);
    await Marquee.updateOne({ key: "global" }, { $set: { isVisible: false } });
    const off = (await get("/summary")).body.data.sections;
    expect(off.flags.marquee).toBe(false);
    expect(off.visible).toBe(Object.values(off.flags).filter(Boolean).length); // the headline count follows the flags
    await Marquee.updateOne({ key: "global" }, { $set: { isVisible: true, items: [] } });
    expect((await get("/summary")).body.data.sections.flags.marquee).toBe(false);
  });
});

describe("content-per-month", () => {
  it("zero-fills six months, oldest first, ending in the current Dhaka month", async () => {
    const rows = await contentPerMonth({ months: 6 }, NOW);
    expect(rows.map((r) => r.month)).toEqual(["2026-07", "2026-08", "2026-09", "2026-10", "2026-11", "2026-12"]);
    expect(rows.every((r) => r.posts === 0 && r.videos === 0 && r.projects === 0)).toBe(true);
  });

  it("groups published items by the month they were added (Dhaka) and ignores drafts and older months", async () => {
    await post("a", new Date("2026-12-01T10:00:00Z"));
    await post("b", new Date("2026-12-10T10:00:00Z"));
    await post("c", new Date("2026-10-05T10:00:00Z"));
    await post("d", undefined, "draft");
    await video("v", new Date("2026-11-30T10:00:00Z"));
    await project("p", new Date("2026-12-13T10:00:00Z"));
    await post("old", new Date("2025-01-05T10:00:00Z"));
    const rows = Object.fromEntries((await contentPerMonth({ months: 6 }, NOW)).map((r) => [r.month, r]));
    expect(rows["2026-12"]).toEqual({ month: "2026-12", posts: 2, videos: 0, projects: 1 });
    expect(rows["2026-11"]).toEqual({ month: "2026-11", posts: 0, videos: 1, projects: 0 });
    expect(rows["2026-10"]!.posts).toBe(1);
  });

  it("counts a back-dated post in the month it was added, not the month it claims", async () => {
    await Post.create({
      title: "back", slug: "back", excerpt: "e", contentHtml: "<p>x</p>", contentText: "x", status: "published",
      publishedAt: new Date("2025-11-27T00:00:00Z"), createdAt: new Date("2026-12-14T10:00:00Z"),
    });
    const rows = Object.fromEntries((await contentPerMonth({ months: 6 }, NOW)).map((r) => [r.month, r]));
    expect(rows["2026-12"]!.posts).toBe(1);
  });

  it("uses Dhaka time at month boundaries", async () => {
    // 23:30 UTC on 30 Nov is 05:30 on 1 Dec in Dhaka.
    await post("edge", new Date("2026-11-30T23:30:00Z"));
    const rows = Object.fromEntries((await contentPerMonth({ months: 2 }, NOW)).map((r) => [r.month, r]));
    expect(rows["2026-12"]!.posts).toBe(1);
    expect(rows["2026-11"]!.posts).toBe(0);
  });

  it("works through the route and validates ?months", async () => {
    const ok = await get("/content-per-month?months=3");
    expect(ok.status).toBe(200);
    expect(ok.body.data).toHaveLength(3);
    expect((await get("/content-per-month")).body.data).toHaveLength(6);
    expect((await get("/content-per-month?months=0")).status).toBe(400);
    expect((await get("/content-per-month?months=99")).status).toBe(400);
  });
});
