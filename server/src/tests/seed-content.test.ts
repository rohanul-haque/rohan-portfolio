import mongoose from "mongoose";
import { MongoMemoryServer } from "mongodb-memory-server";
import request from "supertest";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import {
  contactSchema, counterSchema, projectCreateSchema, skillSchema, teamMemberSchema, timelineSchema, videoCreateSchema,
} from "@rohan/shared";

vi.mock("@/services/revalidate.service", () => ({ revalidate: vi.fn() }));

import { app } from "@/app";
import { Admin } from "@/models/Admin";
import { ContactMessage } from "@/models/ContactMessage";
import { Counter } from "@/models/Counter";
import { Post } from "@/models/Post";
import { Project } from "@/models/Project";
import { SiteSettings } from "@/models/SiteSettings";
import { Video } from "@/models/Video";
import { MESSAGES } from "@/scripts/seed-data/messages";
import { PROJECTS } from "@/scripts/seed-data/projects";
import { COUNTERS, SKILLS, TEAM, TIMELINE } from "@/scripts/seed-data/site";
import { VIDEOS } from "@/scripts/seed-data/videos";
import { seedAdmin, seedContent } from "@/scripts/seed";

let mongod: MongoMemoryServer;

beforeAll(async () => {
  mongod = await MongoMemoryServer.create();
  await mongoose.connect(mongod.getUri());
  await seedAdmin("admin@example.com", "correct-horse-battery");
}, 120_000);

afterAll(async () => {
  await mongoose.disconnect();
  await mongod.stop();
});

const counts = async () => ({
  projects: await Project.countDocuments(),
  posts: await Post.countDocuments(),
  videos: await Video.countDocuments(),
  messages: await ContactMessage.countDocuments(),
});

describe("seed data matches the shared schemas", () => {
  it("every item passes the same validation as the dashboard", () => {
    for (const p of PROJECTS) {
      expect(projectCreateSchema.safeParse({ ...p, status: "published", coverImage: { url: "https://x.test/a.png", publicId: "a" } }).success, p.title).toBe(true);
    }
    for (const v of VIDEOS) expect(videoCreateSchema.safeParse({ ...v }).success, v.title).toBe(true);
    for (const c of COUNTERS) expect(counterSchema.safeParse(c).success, c.label).toBe(true);
    for (const s of SKILLS) expect(skillSchema.safeParse(s).success, s.name).toBe(true);
    for (const t of TIMELINE) expect(timelineSchema.safeParse(t).success, t.title).toBe(true);
    for (const m of TEAM) expect(teamMemberSchema.safeParse(m).success, m.name).toBe(true);
    for (const m of MESSAGES) expect(contactSchema.safeParse(m).success, m.name).toBe(true);
  });
});

describe("seedContent", () => {
  it("creates the sample content and is idempotent", async () => {
    const first = await seedContent();
    expect(first).toMatchObject({ counters: 4, skills: 8, timeline: 4, team: 4, projects: 12, posts: 14, videos: 12, messages: 4 });
    expect(await counts()).toEqual({ projects: 12, posts: 14, videos: 12, messages: 4 });

    const second = await seedContent();
    expect(second).toEqual({});
    expect(await counts()).toEqual({ projects: 12, posts: 14, videos: 12, messages: 4 });
    expect(await Counter.countDocuments()).toBe(4);
  });

  it("does not overwrite dashboard edits on re-run", async () => {
    await Project.updateOne({ slug: "dhakamart-e-commerce" }, { $set: { summary: "Edited in the dashboard, long enough." } });
    await SiteSettings.updateOne({ key: "global" }, { $set: { "contact.phone": "+880 1999-999999" } });
    await seedContent();
    expect((await Project.findOne({ slug: "dhakamart-e-commerce" }).lean())?.summary).toBe("Edited in the dashboard, long enough.");
    expect((await SiteSettings.findOne({ key: "global" }).lean())?.contact?.phone).toBe("+880 1999-999999");
  });

  it("seeds the documented content: 2 Bangla posts, featured items, DhakaMart case study, derived video fields", async () => {
    expect(await Post.countDocuments({ language: "bn" })).toBe(2);
    expect(await Post.countDocuments({ featured: true })).toBe(1);
    const dhakamart = await Project.findOne({ slug: "dhakamart-e-commerce" }).lean();
    expect(dhakamart).toMatchObject({ featured: true, status: "published" });
    expect(dhakamart?.features).toHaveLength(4);
    expect(dhakamart?.problem).toBeTruthy();
    expect(dhakamart?.coverImage ?? null).toBeNull();
    const yt = await Video.findOne({ title: "Next.js 15 Server Actions in 12 Mins" }).lean();
    expect(yt).toMatchObject({ platform: "youtube", embedUrl: expect.stringContaining("youtube-nocookie.com/embed/"), featured: true });
    const platforms = new Set((await Video.find().select("platform").lean()).map((v) => v.platform));
    expect([...platforms].sort()).toEqual(["facebook", "linkedin", "youtube"]);
    expect(await ContactMessage.countDocuments({ status: "unread" })).toBe(3);
  });

  it("public endpoints serve the seeded content", async () => {
    const home = (await request(app).get("/api/v1/public/home")).body.data;
    expect(home.counters.map((c: { label: string }) => c.label)).toEqual(["Years Experience", "Projects Shipped", "Happy Clients", "Blog Posts"]);
    expect(home.skills.frontend.map((s: { name: string }) => s.name)).toEqual(["React.js", "Next.js 15", "TypeScript", "Tailwind CSS"]);
    expect(home.timeline.experience).toHaveLength(2);
    expect(home.projects).toHaveLength(8);
    expect(home.projects[0].title).toBe("DhakaMart E-Commerce");
    expect(home.posts).toHaveLength(4);
    expect(home.videos).toHaveLength(4);
    expect(home.team).toHaveLength(4);
    expect(home.settings.socials.github).toBeTruthy();
    const detail = await request(app).get("/api/v1/public/projects/dhakamart-e-commerce");
    expect(detail.body.data.related).toHaveLength(3);
    const posts = (await request(app).get("/api/v1/public/posts")).body.data;
    expect(posts.featured.title).toContain("Aggregation Pipelines");
    expect(posts.items).toHaveLength(12);
  });

  it("--reset drops content first but never the Admin", async () => {
    await Project.create({ title: "Stray", slug: "stray", category: "frontend", summary: "A stray project to be wiped." });
    await seedContent({ reset: true });
    expect(await Project.countDocuments()).toBe(12);
    expect(await Project.exists({ slug: "stray" })).toBeNull();
    expect(await Admin.countDocuments({ email: "admin@example.com" })).toBe(1);
  });
});
