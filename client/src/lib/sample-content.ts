import type { Counter, HomeData, PostCard, PostDetail, ProjectCard, TeamMember, Timeline, VideoCard } from "@/types/api";

/**
 * TEMPORARY placeholder content for the home page while the dashboard has no data yet.
 * Each list is used only when the API returned nothing for that section; delete this file (and `withSamples`
 * in app/(site)/page.tsx) once real content is published from the dashboard.
 */

/** Fixed dates (no `Date.now()`): the page is prerendered, so the samples must be deterministic. */
const daysAgo = (n: number) => new Date(Date.UTC(2026, 11, 1) - n * 86_400_000).toISOString();

const counters: Counter[] = [
  { label: "Projects Built", value: 30, suffix: "+", autoSource: null, color: "main", order: 0 },
  { label: "Years Experience", value: 3, suffix: "+", autoSource: null, color: "yellow", order: 1 },
  { label: "Happy Clients", value: 20, suffix: "+", autoSource: null, color: "pink", order: 2 },
  { label: "Articles Written", value: 25, suffix: "+", autoSource: null, color: "green", order: 3 },
];

const timeline: Timeline = {
  experience: [
    {
      type: "experience", period: "2024 — Present", locationLabel: "Remote", title: "MERN Stack Developer", organization: "Freelance",
      summary: "Building full-stack SaaS dashboards, e-commerce marketplaces and developer tools for clients worldwide.",
      highlights: ["Shipped production apps with Next.js, Node.js and MongoDB", "Designed REST APIs, auth and payment flows", "Improved Core Web Vitals and SEO on client sites"], order: 0,
    },
    {
      type: "experience", period: "2022 — 2024", locationLabel: "Dhaka, Bangladesh", title: "Junior Web Developer", organization: "Software Agency",
      summary: "Worked on React front-ends and Express back-ends in an agile team.",
      highlights: ["Built reusable UI component libraries", "Integrated third-party APIs and Cloudinary media"], order: 1,
    },
  ],
  education: [
    {
      type: "education", period: "2020 — 2024", locationLabel: "Dhaka, Bangladesh", title: "B.Sc. in Computer Science & Engineering", organization: "University",
      summary: "Core CS subjects with a focus on web technologies and databases.", highlights: ["Final-year project: full-stack web platform"], order: 0,
    },
  ],
};

const projects: ProjectCard[] = [
  { title: "SaaS Analytics Dashboard", slug: "saas-analytics-dashboard", category: "fullstack", summary: "A multi-tenant analytics dashboard with role-based access, charts and CSV export.", techStack: ["Next.js", "Node.js", "MongoDB", "Tailwind CSS"], coverImage: null, liveUrl: "https://example.com", repoUrl: "https://github.com", featured: true, publishedAt: daysAgo(10), order: 0 },
  { title: "E-commerce Marketplace", slug: "ecommerce-marketplace", category: "fullstack", summary: "Marketplace with vendor dashboards, cart, checkout and order tracking.", techStack: ["React", "Express", "MongoDB"], coverImage: null, liveUrl: "https://example.com", repoUrl: "https://github.com", featured: true, publishedAt: daysAgo(30), order: 1 },
  { title: "Developer Portfolio Kit", slug: "developer-portfolio-kit", category: "frontend", summary: "A neobrutalist portfolio template with dark mode and blazing-fast pages.", techStack: ["Next.js", "TypeScript", "Tailwind CSS"], coverImage: null, liveUrl: "https://example.com", featured: true, publishedAt: daysAgo(60), order: 2 },
  { title: "Realtime Chat API", slug: "realtime-chat-api", category: "backend", summary: "WebSocket chat service with rooms, presence and message history.", techStack: ["Node.js", "Socket.io", "MongoDB"], coverImage: null, repoUrl: "https://github.com", featured: true, publishedAt: daysAgo(90), order: 3 },
];

const team: TeamMember[] = [
  { name: "Rohanul Haque Rohan", role: "Full-Stack Developer", bio: "Leads architecture and builds the product end to end.", photo: null, socials: { github: "https://github.com", linkedin: "https://linkedin.com" }, order: 0, initials: "RR" },
  { name: "Ayesha Rahman", role: "UI/UX Designer", bio: "Designs clean, accessible interfaces.", photo: null, socials: { linkedin: "https://linkedin.com" }, order: 1, initials: "AR" },
  { name: "Tanvir Ahmed", role: "Backend Engineer", bio: "APIs, databases and performance.", photo: null, socials: { github: "https://github.com" }, order: 2, initials: "TA" },
  { name: "Nusrat Jahan", role: "QA Engineer", bio: "Keeps releases stable and bug-free.", photo: null, socials: { facebook: "https://facebook.com" }, order: 3, initials: "NJ" },
];

const posts: PostCard[] = [
  { title: "Designing MongoDB Indexes That Actually Help", slug: "mongodb-indexes", excerpt: "How compound indexes, the ESR rule and explain() plans cut query time from seconds to milliseconds.", coverImage: null, source: "original", tags: ["MongoDB", "Performance"], language: "en", readingTime: 6, featured: true, publishedAt: daysAgo(5), views: 0 },
  { title: "Next.js Server Components in Practice", slug: "nextjs-server-components", excerpt: "What to render on the server, what to keep on the client, and how it affects SEO.", coverImage: null, source: "original", tags: ["Next.js", "React"], language: "en", readingTime: 5, featured: false, publishedAt: daysAgo(15), views: 0 },
  { title: "JWT Auth with httpOnly Cookies", slug: "jwt-httponly-cookies", excerpt: "A secure authentication setup for Express and Next.js without leaking tokens to JavaScript.", coverImage: null, source: "original", tags: ["Security", "Node.js"], language: "en", readingTime: 7, featured: false, publishedAt: daysAgo(25), views: 0 },
  { title: "Tailwind CSS v4: What Changed", slug: "tailwind-v4", excerpt: "CSS-first configuration, new engine and the features worth upgrading for.", coverImage: null, source: "original", tags: ["Tailwind CSS"], language: "en", readingTime: 4, featured: false, publishedAt: daysAgo(40), views: 0 },
];

/** Placeholder article bodies, keyed by slug. Same lifetime as the cards above: delete with this file. */
const POST_BODIES: Record<string, string> = {
  "mongodb-indexes":
    "<p>A slow query is rarely a MongoDB problem; it is usually a missing or badly ordered index. Compound indexes follow the ESR rule: Equality fields first, then Sort, then Range.</p><h2>1. Read the explain() plan</h2><p>Run <code>explain(\"executionStats\")</code> and look for <code>IXSCAN</code> instead of <code>COLLSCAN</code>.</p><ul><li><strong>keysExamined</strong> close to <strong>nReturned</strong> means the index is selective.</li><li>A <code>SORT</code> stage in memory means the index does not cover the sort.</li></ul><blockquote>Put equality fields first, then the sort field, then ranges.</blockquote><h3>Example</h3><pre><code>db.orders.createIndex({ status: 1, createdAt: -1, amount: 1 });</code></pre>",
  "nextjs-server-components":
    "<p>Server Components render on the server and ship no JavaScript for themselves, which helps both speed and SEO.</p><h2>What to keep on the server</h2><ul><li>Data fetching and anything that needs secrets.</li><li>Static content such as article bodies and lists.</li></ul><h2>What needs the client</h2><p>Interactive islands only: forms, theme toggles, carousels. Mark them with <code>\"use client\"</code> and keep them small.</p>",
  "jwt-httponly-cookies":
    "<p>Storing a JWT in <code>localStorage</code> exposes it to any script on the page. An httpOnly cookie never reaches JavaScript.</p><h2>The setup</h2><ol><li>Sign the token on login and set it as an httpOnly, SameSite cookie.</li><li>Verify it in Express middleware on every request.</li><li>Rate-limit the login route.</li></ol><blockquote>If JavaScript can read the token, so can an attacker's script.</blockquote>",
  "tailwind-v4":
    "<p>Tailwind CSS v4 moves configuration into CSS and ships a much faster engine.</p><h2>What changed</h2><ul><li><strong>CSS-first config:</strong> define tokens with <code>@theme</code>.</li><li><strong>New engine:</strong> full builds and incremental rebuilds are dramatically faster.</li></ul><p>Most projects upgrade by running the official codemod and fixing a handful of renamed utilities.</p>",
};

const SAMPLE_DATE = daysAgo(0);

/** Cards for the /blog list while the dashboard has no published posts. */
export const samplePosts: PostCard[] = posts;

/** A full article for a placeholder slug, or `null` when the slug is not a placeholder. */
export function samplePostDetail(slug: string): PostDetail | null {
  const card = posts.find((p) => p.slug === slug);
  const contentHtml = POST_BODIES[slug];
  if (!card || !contentHtml) return null;
  return {
    ...card,
    contentHtml,
    share: { facebook: true, instagram: true, linkedin: true },
    createdAt: card.publishedAt,
    updatedAt: SAMPLE_DATE,
    related: posts.filter((p) => p.slug !== slug).slice(0, 3),
  };
}

const videos: VideoCard[] = [
  { title: "Build a Full-Stack App with Next.js & MongoDB", description: "Step-by-step walkthrough.", url: "https://www.youtube.com/watch?v=sample1", platform: "youtube", thumbnail: null, duration: "24:10", isReel: false, featured: true, publishedAt: daysAgo(7), views: 0 },
  { title: "Express.js REST API Best Practices", description: "Structure, validation and error handling.", url: "https://www.youtube.com/watch?v=sample2", platform: "youtube", thumbnail: null, duration: "18:42", isReel: false, featured: false, publishedAt: daysAgo(20), views: 0 },
  { title: "Tailwind CSS Tips in 60 Seconds", url: "https://www.youtube.com/watch?v=sample3", platform: "youtube", thumbnail: null, duration: "0:58", isReel: true, featured: false, publishedAt: daysAgo(35), views: 0 },
  { title: "MongoDB Aggregation Explained", description: "Pipelines made simple.", url: "https://www.youtube.com/watch?v=sample4", platform: "youtube", thumbnail: null, duration: "15:05", isReel: false, featured: false, publishedAt: daysAgo(50), views: 0 },
];

/** Cards for the /videos list while the dashboard has no published videos. */
export const sampleVideos: VideoCard[] = videos;

/** `null` means "hidden in the dashboard" and stays hidden; only a visible-but-empty list gets placeholders. */
const isEmpty = (v: unknown[] | null | undefined) => v !== null && (!v || v.length === 0);

/** Fills every empty home section with placeholder content. */
export function withSamples(home: HomeData): HomeData {
  const noTimeline = home.timeline !== null && (!home.timeline || (home.timeline.experience.length === 0 && home.timeline.education.length === 0));
  return {
    ...home,
    counters: isEmpty(home.counters) ? counters : home.counters,
    timeline: noTimeline ? timeline : home.timeline,
    projects: isEmpty(home.projects) ? projects : home.projects,
    team: isEmpty(home.team) ? team : home.team,
    posts: isEmpty(home.posts) ? posts : home.posts,
    videos: isEmpty(home.videos) ? videos : home.videos,
  };
}
