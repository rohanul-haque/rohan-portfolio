import { SECTION_KEYS, TIMELINE_TYPES, type ContentPerMonthQuery } from "@/shared";
import { trusted, type PipelineStage } from "mongoose";
import { ContactMessage } from "@/models/ContactMessage";
import { Post } from "@/models/Post";
import { Project } from "@/models/Project";
import { TeamMember } from "@/models/TeamMember";
import { Timeline } from "@/models/Timeline";
import { Video } from "@/models/Video";
import { getMarquee } from "@/services/marquee.service";
import { getAdminSettings } from "@/services/settings.service";

const TZ = "Asia/Dhaka";
/** Dhaka has no DST, so its offset from UTC is a constant +6h. */
const DHAKA_OFFSET_MS = 6 * 3_600_000;

/** Year/month (0-based) of `date` as seen in Dhaka. */
function dhakaYearMonth(date: Date): { y: number; m: number } {
  const d = new Date(date.getTime() + DHAKA_OFFSET_MS);
  return { y: d.getUTCFullYear(), m: d.getUTCMonth() };
}

/** The instant a Dhaka calendar month begins, as a UTC Date. */
function dhakaMonthStart(y: number, m: number): Date {
  return new Date(Date.UTC(y, m, 1) - DHAKA_OFFSET_MS);
}

const monthKey = (y: number, m: number) => `${new Date(Date.UTC(y, m, 1)).toISOString().slice(0, 7)}`;

/** Everything the Overview page shows apart from the chart. Counts are the same totals the list pages show. */
export async function summary(now = new Date()) {
  const { y, m } = dhakaYearMonth(now);
  const monthStart = dhakaMonthStart(y, m);

  const [
    projectsTotal,
    projectsNew,
    postsTotal,
    postsPublished,
    videosTotal,
    videoViews,
    teamTotal,
    teamActive,
    unread,
    experience,
    education,
    settings,
    marquee,
    recent,
  ] = await Promise.all([
    Project.countDocuments({}),
    Project.countDocuments({ status: "published", publishedAt: trusted({ $gte: monthStart }) }),
    Post.countDocuments({}),
    Post.countDocuments({ status: "published" }),
    Video.countDocuments({}),
    Video.aggregate<{ total: number }>([{ $group: { _id: null, total: { $sum: "$views" } } }]),
    TeamMember.countDocuments({}),
    TeamMember.countDocuments({ isVisible: true }),
    ContactMessage.countDocuments({ status: "unread" }),
    Timeline.countDocuments({ type: TIMELINE_TYPES[0] }),
    Timeline.countDocuments({ type: TIMELINE_TYPES[1] }),
    getAdminSettings(),
    getMarquee(),
    ContactMessage.find({}).sort({ createdAt: -1, _id: -1 }).limit(5).select("name email subject status message createdAt").lean(),
  ]);

  // The marquee has its own on/off switch (not a section key); it counts as live when it is on and has words.
  const flags = {
    ...(Object.fromEntries(SECTION_KEYS.map((key) => [key, settings.sections?.[key] !== false])) as Record<(typeof SECTION_KEYS)[number], boolean>),
    marquee: marquee.isVisible && marquee.items.length > 0,
  };

  return {
    projects: { total: projectsTotal, newThisMonth: projectsNew },
    posts: { total: postsTotal, published: postsPublished },
    videos: { total: videosTotal, totalViews: videoViews[0]?.total ?? 0 },
    team: { total: teamTotal, active: teamActive },
    messages: { unread },
    timeline: { experience, education },
    sections: { visible: Object.values(flags).filter(Boolean).length, total: Object.keys(flags).length, flags },
    recentMessages: recent.map((r) => ({
      _id: String(r._id),
      name: r.name,
      email: r.email,
      subject: r.subject,
      status: r.status,
      /** First 80 characters on one line, for the Overview table. */
      preview: r.message.replace(/\s+/g, " ").trim().slice(0, 80),
      createdAt: r.createdAt,
    })),
  };
}

type MonthRow = { _id: string; n: number };

type Aggregate = (pipeline: PipelineStage[]) => Promise<MonthRow[]>;

/**
 * Published items per Dhaka calendar month, keyed "YYYY-MM". Counted by `createdAt` (when it was added in the
 * dashboard), not `publishedAt`: the editor lets the owner back-date a post, and a back-dated one would otherwise
 * fall outside the window and the chart would look like nothing was added.
 */
async function countByMonth(aggregate: Aggregate, since: Date): Promise<Map<string, number>> {
  const rows = await aggregate([
    { $match: { status: "published", createdAt: { $gte: since } } },
    { $group: { _id: { $dateToString: { format: "%Y-%m", date: "$createdAt", timezone: TZ } }, n: { $sum: 1 } } },
  ]);
  return new Map(rows.map((r) => [r._id, r.n]));
}

/** Oldest first, zero-filled, ending with the current Dhaka month. */
export async function contentPerMonth({ months }: ContentPerMonthQuery, now = new Date()) {
  const { y, m } = dhakaYearMonth(now);
  const keys = Array.from({ length: months }, (_, i) => {
    const d = new Date(Date.UTC(y, m - (months - 1 - i), 1));
    return { key: monthKey(d.getUTCFullYear(), d.getUTCMonth()), y: d.getUTCFullYear(), m: d.getUTCMonth() };
  });
  const first = keys[0]!;
  const since = dhakaMonthStart(first.y, first.m);

  const [posts, videos, projects] = await Promise.all([
    countByMonth((p) => Post.aggregate<MonthRow>(p), since),
    countByMonth((p) => Video.aggregate<MonthRow>(p), since),
    countByMonth((p) => Project.aggregate<MonthRow>(p), since),
  ]);

  return keys.map(({ key }) => ({
    month: key,
    posts: posts.get(key) ?? 0,
    videos: videos.get(key) ?? 0,
    projects: projects.get(key) ?? 0,
  }));
}
