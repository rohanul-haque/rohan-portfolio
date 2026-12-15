import type {
  COUNTER_COLORS,
  COUNTER_SOURCES,
  COUNTER_SUFFIXES,
  MediaRef,
  POST_LANGUAGES,
  POST_SOURCES,
  PROJECT_CATEGORIES,
  SECTION_KEYS,
  SKILL_CATEGORIES,
  TIMELINE_TYPES,
  VIDEO_PLATFORMS,
} from "@/shared";

export type { MediaRef };
type Member<T extends readonly string[]> = T[number];
// Dates travel as ISO strings in JSON.
type IsoDate = string;

/** `{ success: true, data, meta? }` — what every public endpoint returns. */
export type PageMeta = { page: number; limit: number; total: number; totalPages: number };
export type ApiEnvelope<T> = { success: true; data: T; meta?: PageMeta };
/** A page of cards, with the paging meta alongside. */
export type Paginated<T> = { items: T[]; meta: PageMeta };

// ---------- settings ----------
export type SectionKey = Member<typeof SECTION_KEYS>;
export type Settings = {
  siteTitle: string;
  brandLabel: string;
  brandLogo: MediaRef | null;
  siteName: string;
  siteNameBn: string;
  canonicalUrl: string;
  seo: {
    metaDescription: string;
    keywords: string[];
    alternateNames: string[];
    ogImage: MediaRef | null;
    googleVerification?: string;
    bingVerification?: string;
  };
  footer: { bio: string; copyright: string };
  availableForWork: boolean;
  socials: Partial<Record<"facebook" | "linkedin" | "github", string>>;
  sections: Record<SectionKey, boolean>;
  contact: {
    email: string;
    phone?: string;
    location: string;
    timezoneLabel?: string;
    responseSla: string;
    availabilityLabel: string;
    bookingUrl?: string;
    /** Google Maps link shown as a map in the Contact section. */
    mapUrl?: string;
  };
};

// ---------- home / about parts ----------
export type Cta = { label: string; href: string };
export type Hero = {
  greeting: string;
  name: string;
  nameBn?: string;
  roles: string[];
  intro: string;
  primaryCta: Cta;
  secondaryCta: Cta;
  image: MediaRef | null;
  /** Cards over the portrait, in slot order; absent on heroes saved before the cards became editable. */
  floatCards?: { icon: string; text: string; visible: boolean }[];
};
/** The scrolling technology strip under the hero. `null` in HomeData = switched off or empty. */
export type MarqueeData = { items: string[]; speed: number; direction: "left" | "right"; pauseOnHover: boolean; separator: string };
export type About = {
  heading: string;
  paragraphs: string[];
  image: MediaRef | null;
  cv: { url: string; publicId?: string; fileName?: string } | null;
  seeWorkHref: string;
};
export type Counter = {
  label: string;
  /** Already resolved for counters with an `autoSource`. */
  value: number;
  suffix: Member<typeof COUNTER_SUFFIXES>;
  icon?: string;
  autoSource: Member<typeof COUNTER_SOURCES> | null;
  color: Member<typeof COUNTER_COLORS>;
  order: number;
};
export type Skill = { name: string; category: Member<typeof SKILL_CATEGORIES>; /** react-icons component name, e.g. "SiExpress". */ icon?: string; /** #RRGGBB */ color?: string; order: number };
export type SkillsByCategory = Record<Member<typeof SKILL_CATEGORIES>, Skill[]>;
export type TimelineEntry = {
  type: Member<typeof TIMELINE_TYPES>;
  period: string;
  locationLabel?: string;
  title: string;
  organization: string;
  summary?: string;
  highlights: string[];
  order: number;
};
export type Timeline = { experience: TimelineEntry[]; education: TimelineEntry[] };
export type TeamMember = {
  name: string;
  role: string;
  bio?: string;
  photo: MediaRef | null;
  /** Omitted by the API when no profile is filled in. */
  socials?: Partial<Record<"facebook" | "linkedin" | "github", string>>;
  order: number;
  /** "FS" — shown when there is no photo. */
  initials: string;
};

// ---------- projects ----------
export type SeoFields = { title?: string; description?: string; ogImage?: MediaRef | null; noindex?: boolean };
export type ProjectCard = {
  title: string;
  slug: string;
  category: Member<typeof PROJECT_CATEGORIES>;
  summary: string;
  techStack: string[];
  coverImage: MediaRef | null;
  liveUrl?: string;
  repoUrl?: string;
  featured: boolean;
  publishedAt: IsoDate;
  order: number;
};

// ---------- posts ----------
export type PostCard = {
  title: string;
  slug: string;
  excerpt: string;
  coverImage: MediaRef | null;
  source: Member<typeof POST_SOURCES>;
  tags: string[];
  language: Member<typeof POST_LANGUAGES>;
  readingTime: number;
  featured: boolean;
  publishedAt: IsoDate;
  views: number;
};
export type PostDetail = PostCard & {
  /** Sanitised on the server. */
  contentHtml: string;
  originalUrl?: string;
  share: { facebook: boolean; instagram: boolean; linkedin: boolean };
  seo?: SeoFields;
  createdAt: IsoDate;
  updatedAt: IsoDate;
  related: PostCard[];
};
/** `featured` is only set on page 1 of the unfiltered list; it is not repeated in `items`. */
export type PostsPage = Paginated<PostCard> & { featured: PostCard | null };

// ---------- videos ----------
export type VideoCard = {
  title: string;
  description?: string;
  url: string;
  platform: Member<typeof VIDEO_PLATFORMS>;
  embedUrl?: string;
  thumbnail: MediaRef | null;
  /** Auto thumbnail (YouTube). The uploaded `thumbnail` wins when both exist. */
  thumbnailUrl?: string;
  duration?: string;
  category?: string;
  isReel: boolean;
  featured: boolean;
  featuredOrder?: number;
  publishedAt: IsoDate;
  views: number;
};

// ---------- aggregates ----------
export type HomeData = {
  settings: Settings;
  /** `null` = the section is hidden in the dashboard. */
  hero: Hero | null;
  marquee: MarqueeData | null;
  /** `null` = the Stats section is hidden in the dashboard. */
  counters: Counter[] | null;
  about: About | null;
  skills: SkillsByCategory | null;
  timeline: Timeline | null;
  projects: ProjectCard[] | null;
  team: TeamMember[] | null;
  posts: PostCard[] | null;
  videos: VideoCard[] | null;
};
export type AboutData = {
  settings: Settings;
  about: About | null;
  skills: SkillsByCategory | null;
  timeline: Timeline | null;
  team: TeamMember[] | null;
};

export type SlugEntry = { slug: string; updatedAt: IsoDate };
