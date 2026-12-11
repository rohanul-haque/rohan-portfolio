type Cat = "nextjs-react" | "mongodb-backend" | "nodejs-systems" | "ui-tailwind";
export type VideoSeed = {
  title: string; url: string; duration: string; publishedAt: string; category: Cat; views: number;
  featured?: boolean; featuredOrder?: number;
};

const yt = (id: string) => `https://www.youtube.com/watch?v=${id}`;
const li = (n: number) => `https://www.linkedin.com/feed/update/urn:li:activity:7100000000000000${String(n).padStart(3, "0")}`;
const fb = (n: number) => `https://www.facebook.com/example/videos/10000000${String(n).padStart(2, "0")}`;

// Links are placeholders — replace them in the dashboard with real videos.
export const VIDEOS: VideoSeed[] = [
  { title: "Next.js 15 Server Actions in 12 Mins", url: yt("aaaaaaaaa01"), duration: "12:40", publishedAt: "2026-12-02", category: "nextjs-react", views: 8200, featured: true, featuredOrder: 0 },
  { title: "MongoDB Compound Indexes Explained", url: li(1), duration: "08:15", publishedAt: "2026-11-24", category: "mongodb-backend", views: 5400, featured: true, featuredOrder: 1 },
  { title: "Neo-Brutalism with Tailwind v4", url: fb(1), duration: "15:05", publishedAt: "2026-11-11", category: "ui-tailwind", views: 3900 },
  { title: "Building a Bilingual CMS with Next.js", url: yt("aaaaaaaaa02"), duration: "18:22", publishedAt: "2026-11-03", category: "nextjs-react", views: 6100 },
  { title: "Atomic Transactions in MongoDB", url: yt("aaaaaaaaa03"), duration: "14:10", publishedAt: "2026-10-28", category: "mongodb-backend", views: 4700 },
  { title: "Production Express API Checklist", url: li(2), duration: "10:45", publishedAt: "2026-10-19", category: "nodejs-systems", views: 3300 },
  { title: "Next.js App Router Caching Deep Dive", url: yt("aaaaaaaaa04"), duration: "16:30", publishedAt: "2026-10-12", category: "nextjs-react", views: 7200 },
  { title: "Idempotent bKash Payment Webhooks", url: fb(2), duration: "11:18", publishedAt: "2026-10-04", category: "nodejs-systems", views: 2800 },
  { title: "Redis Rate Limiting in Node.js", url: li(3), duration: "09:50", publishedAt: "2026-09-27", category: "nodejs-systems", views: 2500 },
  { title: "JWT Refresh Token Rotation", url: yt("aaaaaaaaa05"), duration: "13:20", publishedAt: "2026-09-18", category: "nodejs-systems", views: 4100 },
  { title: "End-to-End Type Safety with Zod", url: fb(3), duration: "07:45", publishedAt: "2026-09-09", category: "nextjs-react", views: 2200 },
  { title: "Dockerizing MERN Stack Apps", url: yt("aaaaaaaaa06"), duration: "19:05", publishedAt: "2026-08-30", category: "nodejs-systems", views: 5000 },
];
