import { SECTION_KEYS, SKILL_CATEGORIES } from "@/shared";
import * as aboutService from "@/services/about.service";
import * as counterService from "@/services/counter.service";
import * as heroService from "@/services/hero.service";
import * as marqueeService from "@/services/marquee.service";
import * as postService from "@/services/post.service";
import * as projectService from "@/services/project.service";
import * as settingsService from "@/services/settings.service";
import * as skillService from "@/services/skill.service";
import * as teamService from "@/services/team.service";
import * as timelineService from "@/services/timeline.service";
import * as videoService from "@/services/video.service";

type SectionKey = (typeof SECTION_KEYS)[number];
type Settings = Awaited<ReturnType<typeof settingsService.getPublicSettings>>;

const HOME_PROJECTS = 4;
const HOME_POSTS = 4;
const HOME_VIDEOS = 4;

/** Runs `load` only when the section is switched on in the dashboard; hidden sections are `null`. */
function section<T>(settings: Settings, key: SectionKey, load: () => Promise<T>): Promise<T | null> {
  return settings.sections?.[key] !== false ? load() : Promise.resolve(null);
}

/** `{ frontend: [], backend: [], database: [], tools: [] }` — every category is present, even when empty. */
async function skillsByCategory() {
  const groups = await skillService.listPublic();
  return Object.fromEntries(
    SKILL_CATEGORIES.map((c) => [c, groups.find((g) => g.category === c)?.skills ?? []]),
  ) as Record<(typeof SKILL_CATEGORIES)[number], Awaited<ReturnType<typeof skillService.listPublic>>[number]["skills"]>;
}

/** Counters with an `autoSource` show the live number of published items instead of the stored value. */
async function resolveCounters() {
  const counters = await counterService.listPublic();
  const needed = new Set(counters.map((c) => c.autoSource).filter((s): s is NonNullable<typeof s> => !!s));
  const auto: Record<string, number> = {};
  await Promise.all(
    [...needed].map(async (source) => {
      auto[source] =
        source === "projects"
          ? await projectService.countPublished()
          : source === "posts"
            ? await postService.countPublished()
            : await videoService.countPublished();
    }),
  );
  return counters.map((c) => ({ ...c, value: c.autoSource ? (auto[c.autoSource] ?? 0) : c.value }));
}

export async function getHome() {
  const settings = await settingsService.getPublicSettings();
  const [hero, marquee, counters, about, skills, timeline, projects, team, posts, videos] = await Promise.all([
    section(settings, "hero", heroService.getPublicHero),
    marqueeService.getPublicMarquee(),
    section(settings, "stats", resolveCounters),
    section(settings, "about", aboutService.getPublicAbout),
    section(settings, "skills", skillsByCategory),
    section(settings, "journey", timelineService.listPublic),
    section(settings, "projects", async () => {
      // The projects marked "Featured on Home" (at most four). Until any are chosen, the newest ones fill in.
      const featured = (await projectService.listPublic({ page: 1, limit: HOME_PROJECTS, sort: "featured", featured: true })).items;
      return featured.length > 0 ? featured : (await projectService.listPublic({ page: 1, limit: HOME_PROJECTS, sort: "newest" })).items;
    }),
    section(settings, "team", teamService.listPublic),
    section(settings, "blog", () => postService.listLatest(HOME_POSTS)),
    section(settings, "videos", () => videoService.listHome(HOME_VIDEOS)),
  ]);
  return { settings, hero, marquee, counters, about, skills, timeline, projects, team, posts, videos };
}

export async function getAboutPage() {
  const settings = await settingsService.getPublicSettings();
  const [about, skills, timeline, team] = await Promise.all([
    section(settings, "about", aboutService.getPublicAbout),
    section(settings, "skills", skillsByCategory),
    section(settings, "journey", timelineService.listPublic),
    section(settings, "team", teamService.listPublic),
  ]);
  return { settings, about, skills, timeline, team };
}
