export const CONTENT_STATUS = ["draft", "published"] as const;
export const PROJECT_CATEGORIES = ["fullstack", "frontend", "backend"] as const;
export const POST_SOURCES = ["original", "linkedin", "facebook"] as const;
export const POST_LANGUAGES = ["en", "bn", "mixed"] as const;
export const VIDEO_PLATFORMS = [
  "youtube",
  "facebook",
  "linkedin",
  "instagram",
  "vimeo",
  "other",
] as const;
export const VIDEO_CATEGORIES = [
  "nextjs-react",
  "mongodb-backend",
  "nodejs-systems",
  "ui-tailwind",
] as const;
export const SKILL_CATEGORIES = [
  "frontend",
  "backend",
  "database",
  "tools",
] as const;
export const TIMELINE_TYPES = ["experience", "education"] as const;
export const COUNTER_SOURCES = ["posts", "videos", "projects"] as const;
export const MESSAGE_SUBJECTS = [
  "project",
  "job",
  "collaboration",
  "other",
] as const;
export const MESSAGE_BUDGETS = ["1k-3k", "3k-8k", "8k-plus"] as const;
export const SUBJECT_LABELS: Record<(typeof MESSAGE_SUBJECTS)[number], string> = {
  project: "Project inquiry",
  job: "Job opportunity",
  collaboration: "Collaboration",
  other: "Other",
};
export const BUDGET_LABELS: Record<(typeof MESSAGE_BUDGETS)[number], string> = {
  "1k-3k": "$1k – $3k",
  "3k-8k": "$3k – $8k",
  "8k-plus": "$8k+",
};
export const MESSAGE_STATUS = [
  "unread",
  "read",
  "replied",
  "archived",
] as const;
export const SECTION_KEYS = [
  "hero",
  "stats",
  "about",
  "skills",
  "journey",
  "projects",
  "team",
  "blog",
  "videos",
  "contact",
] as const;
export const UPLOAD_FOLDERS = [
  "hero",
  "about",
  "projects",
  "team",
  "posts",
  "videos",
  "settings",
  "cv",
] as const;

export const CACHE_TAGS = {
  settings: "settings",
  home: "home",
  hero: "hero",
  marquee: "marquee",
  counters: "counters",
  about: "about",
  skills: "skills",
  timeline: "timeline",
  team: "team",
  projects: "projects",
  posts: "posts",
  videos: "videos",
} as const;

export const projectTag = (slug: string): string => `project:${slug}`;
export const postTag = (slug: string): string => `post:${slug}`;

export const MARQUEE_DIRECTIONS = ["left", "right"] as const;
export const COUNTER_SUFFIXES = ["+", "%", ""] as const;
export const COUNTER_COLORS = ["main", "yellow", "pink", "green"] as const;
export const MAX_COUNTERS = 6;
