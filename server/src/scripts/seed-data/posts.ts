type Source = "original" | "linkedin" | "facebook";
export type PostSeed = {
  title: string; slug?: string; excerpt: string; source: Source; views: number; publishedAt: string; tags: string[];
  body: string[]; featured?: boolean; readingTime?: number;
};

export const POSTS: PostSeed[] = [
  {
    title: "Why MongoDB Aggregation Pipelines Still Beat App-Side Joins", source: "linkedin", views: 1400, publishedAt: "2026-12-04", featured: true, readingTime: 6,
    excerpt: "Practical patterns for keeping Node.js memory flat when reporting on millions of orders across distributed collections.",
    tags: ["MongoDB", "Node.js", "Performance"],
    body: [
      "When an Express endpoint fetches 50,000 documents into Node.js just to group them by month, your event loop pays the price. Memory spikes, garbage collection stalls, and p95 latency climbs under even modest traffic.",
      "By chaining $match, $group, and $project, MongoDB streams only the aggregated summary back to Node.js. Always place $match and $sort first so they can hit your compound index before any grouping stage runs.",
    ],
  },
  {
    title: "Next.js ও MongoDB দিয়ে স্কেলেবল অ্যাপ", slug: "nextjs-mongodb-scalable-app-bangla", source: "facebook", views: 2100, publishedAt: "2026-11-28", tags: ["Next.js", "MongoDB", "বাংলা"],
    excerpt: "বাংলায় সার্ভার অ্যাকশন, ক্যাশিং এবং প্রোডাকশন ডেপ্লয়মেন্ট চেকলিস্ট।",
    body: [
      "একটি স্কেলেবল অ্যাপ বানাতে হলে শুরু থেকেই ডেটা মডেল, ইনডেক্স এবং ক্যাশিং নিয়ে পরিকল্পনা থাকা জরুরি। Next.js-এর সার্ভার অ্যাকশন ব্যবহার করলে ফর্ম মিউটেশন অনেক সহজ হয়ে যায়।",
      "ডেপ্লয় করার আগে এনভায়রনমেন্ট ভেরিয়েবল, ডাটাবেস ইনডেক্স এবং রেট লিমিটিং যাচাই করে নিন। এই চেকলিস্ট মেনে চললে প্রোডাকশনে অপ্রত্যাশিত সমস্যা অনেক কমে যায়।",
    ],
  },
  {
    title: "JWT Refresh Token Rotation in Express 5", source: "original", views: 980, publishedAt: "2026-11-15", tags: ["Express", "Security", "JWT"],
    excerpt: "Securing HTTP-only cookies without breaking multi-tab React sessions.",
    body: [
      "Short-lived access tokens limit the damage of a leak, but rotating refresh tokens is what keeps long sessions safe. Each refresh issues a new token and invalidates the previous one.",
      "The tricky part is multi-tab behaviour: two tabs refreshing at once can invalidate each other. A short grace window for the previous token keeps sessions stable without weakening reuse detection.",
    ],
  },
  {
    title: "Tailwind v4 Tokens Without the Bloat", source: "linkedin", views: 840, publishedAt: "2026-11-02", tags: ["Tailwind", "Design Systems"],
    excerpt: "Keeping neo-brutalist shadows and borders consistent across large teams.",
    body: [
      "Tailwind v4 moves theme tokens into CSS variables, which makes a design system far easier to share. Define colours, borders and shadows once and let every component read them.",
      "Avoid one-off values in markup. When a shadow or radius needs to change, you update a single token instead of hunting through hundreds of class lists.",
    ],
  },
  {
    title: "TypeScript Discriminated Unions in React", source: "original", views: 1100, publishedAt: "2026-10-25", tags: ["TypeScript", "React"],
    excerpt: "Eliminating impossible loading and error states with exhaustive pattern matching.",
    body: [
      "A component with isLoading, isError and data flags can represent states that should never exist. A discriminated union makes those states unrepresentable.",
      "Pair the union with an exhaustive switch and the compiler tells you whenever a new state is added but not handled.",
    ],
  },
  {
    title: "Idempotent bKash & SSLCommerz Webhooks", source: "linkedin", views: 1700, publishedAt: "2026-10-18", tags: ["Payments", "Node.js", "Webhooks"],
    excerpt: "Preventing duplicate order fulfillment under flaky mobile network retries.",
    body: [
      "Payment gateways retry webhooks when your server is slow or the network drops. Without idempotency, one payment can fulfil an order twice.",
      "Store the gateway transaction id with a unique index and make the handler a no-op when it has already been processed. Verify the signature before touching any data.",
    ],
  },
  {
    title: "Redis Caching Patterns for Next.js App Router", source: "facebook", views: 760, publishedAt: "2026-10-10", tags: ["Redis", "Next.js", "Caching"],
    excerpt: "Combining tag-based revalidation with Upstash Redis for sub-30ms TTFB.",
    body: [
      "Tag-based revalidation tells Next.js exactly which cached pages to rebuild after a write. Redis sits behind it to absorb repeated expensive queries.",
      "Keep cache keys predictable and expire them with the same tags you revalidate, so the two layers never disagree.",
    ],
  },
  {
    title: "Pairing Hind Siliguri with Space Grotesk", source: "original", views: 650, publishedAt: "2026-10-01", tags: ["Typography", "Bangla", "UI"],
    excerpt: "Balancing x-height and line-height for clean bilingual Bangla-English UIs.",
    body: [
      "Bangla glyphs are taller and denser than Latin ones, so mixing fonts needs care. Hind Siliguri pairs well with Space Grotesk when you tune line-height for the Bangla text.",
      "Test headings and body copy in both scripts side by side, and keep font weights limited to avoid layout shift on load.",
    ],
  },
  {
    title: "Zero-Downtime Node.js Deploys with PM2", source: "linkedin", views: 1300, publishedAt: "2026-09-22", tags: ["Node.js", "DevOps", "PM2"],
    excerpt: "Cluster mode reload strategies and Nginx upstream health checks on Ubuntu.",
    body: [
      "PM2 cluster mode lets you reload workers one at a time so the app never goes fully offline during a deploy.",
      "Add an Nginx upstream health check and a graceful shutdown handler, and a deploy becomes invisible to your users.",
    ],
  },
  {
    title: "এক্সপ্রেস এপিআই সিকিউরিটি বেস্ট প্র্যাকটিস", slug: "express-api-security-best-practices-bangla", source: "facebook", views: 1900, publishedAt: "2026-09-14", tags: ["Express", "Security", "বাংলা"],
    excerpt: "রেট লিমিটিং, হেলমেট এবং ইনপুট ভ্যালিডেশন নিয়ে সহজ বাংলা গাইড।",
    body: [
      "একটি এক্সপ্রেস এপিআই নিরাপদ রাখতে তিনটি জিনিস সবসময় থাকা উচিত: রেট লিমিটিং, হেলমেট দিয়ে সিকিউরিটি হেডার এবং প্রতিটি ইনপুটের ভ্যালিডেশন।",
      "লগইন এবং কন্টাক্ট ফর্মের মতো এন্ডপয়েন্টে কঠোর রেট লিমিট দিন এবং Zod দিয়ে সব ইনপুট যাচাই করুন। এতে বেশিরভাগ সাধারণ আক্রমণ আগেই থেমে যায়।",
    ],
  },
  {
    title: "Server Actions vs Route Handlers in Next 15", source: "original", views: 1500, publishedAt: "2026-09-05", tags: ["Next.js", "Architecture"],
    excerpt: "When to use form mutations versus REST endpoints for third-party webhooks.",
    body: [
      "Server Actions are ideal for form mutations that live inside your own UI. They remove boilerplate and keep validation next to the form.",
      "Route Handlers remain the right tool when an outside system, like a payment gateway, needs a stable public URL to call.",
    ],
  },
  {
    title: "End-to-End Type Safety with Zod & Mongoose", source: "linkedin", views: 920, publishedAt: "2026-08-27", tags: ["Zod", "Mongoose", "TypeScript"],
    excerpt: "Sharing validation schemas between React Hook Form and Express controllers.",
    body: [
      "Define a Zod schema once in a shared package and use it in both the browser form and the Express validation middleware. The client and server can never drift apart.",
      "Infer your TypeScript types from the schema, and let Mongoose handle persistence rules like indexes and defaults.",
    ],
  },
  {
    title: "The ESR Rule for MongoDB Compound Indexes", source: "original", views: 1200, publishedAt: "2026-08-15", tags: ["MongoDB", "Indexes"],
    excerpt: "Equality, Sort, Range ordering explained with real explain() query plans.",
    body: [
      "For a compound index, put equality fields first, then the sort field, then range fields. This ordering lets MongoDB satisfy the filter and the sort from the index alone.",
      "Run explain() before and after to confirm the plan switches from a collection scan to an index scan with no in-memory sort.",
    ],
  },
  {
    title: "Docker Compose for MERN Local Development", source: "original", views: 710, publishedAt: "2026-08-05", tags: ["Docker", "MERN", "DevOps"],
    excerpt: "One command to run MongoDB, the API and the client with hot reload.",
    body: [
      "A compose file with MongoDB, the API and the client gets a new teammate productive in minutes. Mount source folders as volumes so hot reload keeps working.",
      "Keep secrets in an env file that is never committed, and use named volumes so your local database survives container rebuilds.",
    ],
  },
];
