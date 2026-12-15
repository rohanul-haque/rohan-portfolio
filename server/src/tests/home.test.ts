import mongoose from "mongoose";
import { MongoMemoryServer } from "mongodb-memory-server";
import request from "supertest";
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("@/services/revalidate.service", () => ({ revalidate: vi.fn() }));
vi.mock("@/services/media.service", () => ({ destroyMedia: vi.fn(), uploadMedia: vi.fn() }));

import { app } from "@/app";
import { Counter } from "@/models/Counter";
import { Post } from "@/models/Post";
import { Project } from "@/models/Project";
import { SiteSettings } from "@/models/SiteSettings";
import { Skill } from "@/models/Skill";
import { TeamMember } from "@/models/TeamMember";
import { Timeline } from "@/models/Timeline";
import { Video } from "@/models/Video";
import { ensureAbout } from "@/services/about.service";
import { ensureHero } from "@/services/hero.service";
import { ensureMarquee } from "@/services/marquee.service";
import { ensureSettings } from "@/services/settings.service";

let mongod: MongoMemoryServer;

const home = () => request(app).get("/api/v1/public/home");
const day = (n: number) => new Date(Date.now() - n * 86_400_000);
const base = { status: "published" } as const;

const project = (n: number, extra: object = {}) =>
  Project.create({ title: `Project ${n}`, slug: `project-${n}`, category: "fullstack", summary: "A summary long enough to pass.", techStack: ["x"], order: n, publishedAt: day(n), ...base, ...extra });
const post = (n: number, extra: object = {}) =>
  Post.create({ title: `Post number ${n}`, slug: `post-${n}`, contentHtml: "<p>x</p>", contentText: "x", publishedAt: day(n), ...base, ...extra });
const video = (n: number, extra: object = {}) =>
  Video.create({ title: `Video ${n}`, url: "https://youtu.be/abc123def45", platform: "youtube", publishedAt: day(n), ...base, ...extra });

async function hide(key: string) {
  await SiteSettings.updateOne({ key: "global" }, { $set: { [`sections.${key}`]: false } });
}

beforeAll(async () => {
  mongod = await MongoMemoryServer.create();
  await mongoose.connect(mongod.getUri());
}, 120_000);

afterAll(async () => {
  await mongoose.disconnect();
  await mongod.stop();
});

beforeEach(async () => {
  await Promise.all([
    Counter.deleteMany({}), Post.deleteMany({}), Project.deleteMany({}), Skill.deleteMany({}),
    TeamMember.deleteMany({}), Timeline.deleteMany({}), Video.deleteMany({}), SiteSettings.deleteMany({}),
  ]);
  await Promise.all([ensureSettings(), ensureHero(), ensureMarquee(), ensureAbout()]);
});

describe("GET /public/home", () => {
  it("returns every section in one call, with the documented shapes", async () => {
    await Skill.create([
      { name: "React", category: "frontend", order: 0 },
      { name: "Node", category: "backend", order: 0 },
    ]);
    await Timeline.create([
      { type: "experience", period: "2022", title: "Dev", organization: "Co", order: 0 },
      { type: "education", period: "2018", title: "BSc", organization: "Uni", order: 0 },
    ]);
    await TeamMember.create({ name: "Farhan Sadik", role: "Engineer", order: 0 });
    await project(1);
    await post(1);
    await video(1);

    const res = await home();
    expect(res.status).toBe(200);
    const d = res.body.data;
    expect(Object.keys(d).sort()).toEqual(["about", "counters", "hero", "marquee", "posts", "projects", "settings", "skills", "team", "timeline", "videos"]);
    expect(Object.keys(d.skills).sort()).toEqual(["backend", "database", "frontend", "tools"]);
    expect(d.skills.frontend[0].name).toBe("React");
    expect(d.skills.database).toEqual([]);
    expect(d.timeline.experience).toHaveLength(1);
    expect(d.timeline.education).toHaveLength(1);
    expect(d.team[0]).toMatchObject({ name: "Farhan Sadik", initials: "FS" });
    expect(d.projects).toHaveLength(1);
    expect(d.posts).toHaveLength(1);
    expect(d.videos).toHaveLength(1);
    expect(d.hero.name).toBeTruthy();
    for (const singleton of [d.hero, d.about]) for (const k of ["_id", "__v", "key", "createdAt", "updatedAt"]) expect(singleton).not.toHaveProperty(k);
  });

  it("a hidden section returns null", async () => {
    await project(1);
    await post(1);
    await hide("projects");
    await hide("blog");
    await hide("team");
    await hide("hero");
    const d = (await home()).body.data;
    expect(d.projects).toBeNull();
    expect(d.posts).toBeNull();
    expect(d.team).toBeNull();
    expect(d.hero).toBeNull();
    expect(d.videos).toEqual([]);
    expect(d.about).not.toBeNull();
  });

  it("counter autoSource equals the number of published items; manual counters keep their value", async () => {
    await Promise.all([project(1), project(2), project(3, { status: "draft" }), project(4, { publishedAt: new Date(Date.now() + 86_400_000) })]);
    await Promise.all([post(1), post(2, { status: "draft" })]);
    await video(1);
    await Counter.create([
      { label: "Projects", value: 99, autoSource: "projects", order: 0 },
      { label: "Posts", value: 99, autoSource: "posts", order: 1 },
      { label: "Videos", value: 99, autoSource: "videos", order: 2 },
      { label: "Years", value: 4, suffix: "+", order: 3 },
      { label: "Hidden", value: 1, isVisible: false, order: 4 },
    ]);
    const counters = (await home()).body.data.counters as Array<{ label: string; value: number }>;
    expect(counters.map((c) => [c.label, c.value])).toEqual([["Projects", 2], ["Posts", 1], ["Videos", 1], ["Years", 4]]);
  });

  it("hiding the stats section makes counters null; showing it again brings them back", async () => {
    await Counter.create({ label: "Years", value: 4, order: 0 });
    await hide("stats");
    expect((await home()).body.data.counters).toBeNull();
    await SiteSettings.updateOne({ key: "global" }, { $set: { "sections.stats": true } });
    expect(((await home()).body.data.counters as unknown[]).length).toBe(1);
  });

  it("a database created before the stats flag existed gets it filled in as visible", async () => {
    await SiteSettings.updateOne({ key: "global" }, { $unset: { "sections.stats": "" } });
    await ensureSettings();
    expect((await SiteSettings.findOne({ key: "global" }).lean())?.sections?.stats).toBe(true);
  });

  it("projects: only the featured ones (max 4), published only; the newest fill in while none is featured", async () => {
    for (let n = 1; n <= 6; n++) await project(n, { featured: n === 9 });
    expect(((await home()).body.data.projects as unknown[]).length).toBe(4); // none featured → the newest four
    await project(7, { featured: true });
    await project(8, { featured: true });
    await project(9, { status: "draft", featured: true });
    const projects = (await home()).body.data.projects as Array<{ slug: string; featured: boolean }>;
    expect(projects.map((p) => p.slug).sort()).toEqual(["project-7", "project-8"]);
    expect(projects.every((p) => p.featured)).toBe(true);
  });

  it("posts: latest 4 published, cards only (no body / contentText)", async () => {
    for (let n = 1; n <= 6; n++) await post(n);
    await post(7, { status: "draft", publishedAt: day(0) });
    const posts = (await home()).body.data.posts as Array<Record<string, unknown>>;
    expect(posts.map((p) => p.slug)).toEqual(["post-1", "post-2", "post-3", "post-4"]);
    for (const k of ["contentHtml", "contentText", "status", "_id"]) expect(posts[0]).not.toHaveProperty(k);
  });

  it("videos: featured (by featuredOrder) then latest, 4 total, published only", async () => {
    await video(1, { featured: true, featuredOrder: 1 });
    await video(2, { featured: true, featuredOrder: 0 });
    for (let n = 3; n <= 7; n++) await video(n);
    await video(8, { status: "draft" });
    const videos = (await home()).body.data.videos as Array<{ title: string }>;
    expect(videos.map((v) => v.title)).toEqual(["Video 2", "Video 1", "Video 3", "Video 4"]);
  });

  it("drafts and hidden items never leak; settings are public-safe", async () => {
    await TeamMember.create({ name: "Hidden Person", role: "x", isVisible: false });
    await Skill.create({ name: "Secret", category: "tools", isVisible: false });
    const d = (await home()).body.data;
    expect(d.team).toEqual([]);
    expect(d.skills.tools).toEqual([]);
    expect(d.settings).not.toHaveProperty("_id");
    expect(d.settings).not.toHaveProperty("key");
  });
});

describe("GET /public/about", () => {
  it("returns settings, about, skills, timeline and team", async () => {
    await TeamMember.create({ name: "Farhan Sadik", role: "Engineer", order: 0 });
    await Skill.create({ name: "React", category: "frontend", order: 0 });
    const res = await request(app).get("/api/v1/public/about");
    expect(res.status).toBe(200);
    expect(Object.keys(res.body.data).sort()).toEqual(["about", "settings", "skills", "team", "timeline"]);
    expect(res.body.data.team).toHaveLength(1);
    expect(res.body.data.skills.frontend).toHaveLength(1);
    expect(res.body.data.timeline).toEqual({ experience: [], education: [] });
    expect(res.body.data.about).not.toHaveProperty("_id");
  });

  it("hidden sections are null", async () => {
    await hide("about");
    await hide("journey");
    const d = (await request(app).get("/api/v1/public/about")).body.data;
    expect(d.about).toBeNull();
    expect(d.timeline).toBeNull();
    expect(d.skills).not.toBeNull();
  });
});
