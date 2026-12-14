import type {
  About,
  Hero,
  PostDetail,
  ProjectDetail,
  Settings,
  Timeline,
  VideoCard,
} from "@/types/api";
import type { Metadata } from "next";

/** Absolute URL on the canonical domain. */
export function absoluteUrl(
  settings: Pick<Settings, "canonicalUrl">,
  path = "/",
): string {
  return new URL(path, settings.canonicalUrl).toString();
}

/** "https://x.com/rohan" → "@rohan" (used for the Twitter card creator). */
function xHandle(url?: string): string | undefined {
  if (!url) return undefined;
  try {
    const first = new URL(url).pathname.split("/").filter(Boolean)[0];
    return first ? `@${first}` : undefined;
  } catch {
    return undefined;
  }
}

/** "Rohanul Haque Rohan" → { firstName: "Rohanul Haque", lastName: "Rohan" }. */
function splitName(fullName: string) {
  const parts = fullName.trim().split(/\s+/);
  return {
    firstName: parts.slice(0, -1).join(" ") || fullName,
    lastName: parts.at(-1) ?? "",
  };
}

/** The generated share image (app/opengraph-image.tsx). Pages that define their own `openGraph` must list it, since Next does not inherit it then. */
export const DEFAULT_OG_IMAGE = {
  url: "/opengraph-image",
  width: 1200,
  height: 630,
  alt: "Rohanul Haque Rohan — MERN Stack Developer",
} as const;

/** Root `generateMetadata()` — everything comes from Site Settings (seo.md §2). */
export function buildRootMetadata(settings: Settings): Metadata {
  const { seo } = settings;
  const { firstName, lastName } = splitName(settings.siteName);
  const google =
    seo.googleVerification || process.env.GOOGLE_SITE_VERIFICATION || undefined;
  const bing =
    seo.bingVerification || process.env.BING_SITE_VERIFICATION || undefined;
  const ogImages = seo.ogImage
    ? [
        {
          url: seo.ogImage.url,
          width: seo.ogImage.width,
          height: seo.ogImage.height,
          alt: seo.ogImage.alt || settings.siteName,
        },
      ]
    : undefined;

  return {
    metadataBase: new URL(settings.canonicalUrl),
    title: {
      default: settings.siteTitle,
      template: `%s | ${settings.siteName}`,
    },
    description: seo.metaDescription,
    applicationName: settings.siteName,
    authors: [{ name: settings.siteName, url: settings.canonicalUrl }],
    creator: settings.siteName,
    keywords: [
      ...new Set(
        [...seo.keywords, ...seo.alternateNames, settings.siteNameBn].filter(
          Boolean,
        ),
      ),
    ],
    alternates: { canonical: "/" },
    openGraph: {
      type: "profile",
      firstName,
      lastName,
      siteName: settings.siteName,
      title: settings.siteTitle,
      description: seo.metaDescription,
      url: "/",
      locale: "en_US",
      alternateLocale: ["bn_BD"],
      // No `images` key when none is set, so the generated app/opengraph-image is used.
      ...(ogImages ? { images: ogImages } : {}),
    },
    twitter: {
      card: "summary_large_image",
      title: settings.siteTitle,
      description: seo.metaDescription,
      creator: xHandle(settings.socials.x),
      ...(seo.ogImage ? { images: [seo.ogImage.url] } : {}),
    },
    robots: {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
        "max-image-preview": "large",
        "max-snippet": -1,
      },
    },
    verification: {
      google,
      other: bing ? { "msvalidate.01": bing } : undefined,
    },
  };
}

/** Used when the API is unreachable, so one outage doesn't take every page (and the dashboard) down. */
export const FALLBACK_METADATA: Metadata = {
  title: {
    default: "Rohanul Haque Rohan",
    template: "%s | Rohanul Haque Rohan",
  },
  description: "MERN Stack Developer from Dhaka, Bangladesh.",
};

const personId = (settings: Settings) =>
  `${settings.canonicalUrl.replace(/\/$/, "")}/#person`;
const websiteId = (settings: Settings) =>
  `${settings.canonicalUrl.replace(/\/$/, "")}/#website`;

/**
 * Person + WebSite JSON-LD graph (seo.md §3). Every value comes from the database;
 * anything missing (a hidden section, an empty field) is simply left out.
 */
export function buildPersonGraph(
  settings: Settings,
  hero: Hero | null,
  about: About | null,
  timeline: Timeline | null,
) {
  const experience = timeline?.experience ?? [];
  const current =
    experience.find((e) => /present|current/i.test(e.period)) ?? experience[0];
  const alumni = timeline?.education[0];
  // "Dhaka, Bangladesh (GMT+6)" → locality "Dhaka", country "Bangladesh"
  const [locality, rawCountry] = settings.contact.location
    .split(",")
    .map((p) => p.replace(/\(.*?\)/g, "").trim());
  const sameAs = Object.values(settings.socials).filter(
    (u): u is string => !!u,
  );
  const image =
    hero?.image?.url ?? about?.image?.url ?? settings.seo.ogImage?.url;
  const alternateName = [
    ...new Set(
      [...settings.seo.alternateNames, settings.siteNameBn].filter(Boolean),
    ),
  ];

  const person = {
    "@type": "Person",
    "@id": personId(settings),
    name: settings.siteName,
    ...(alternateName.length && { alternateName }),
    url: settings.canonicalUrl,
    ...(image && { image }),
    ...(hero?.roles[0] && { jobTitle: hero.roles[0] }),
    description: settings.seo.metaDescription,
    ...(current && {
      worksFor: { "@type": "Organization", name: current.organization },
    }),
    ...(alumni && {
      alumniOf: {
        "@type": "EducationalOrganization",
        name: alumni.organization,
      },
    }),
    ...(locality && {
      address: {
        "@type": "PostalAddress",
        addressLocality: locality,
        ...(rawCountry && { addressCountry: rawCountry }),
      },
    }),
    email: `mailto:${settings.contact.email}`,
    ...(hero?.techMarquee.length && { knowsAbout: hero.techMarquee }),
    ...(sameAs.length && { sameAs }),
  };

  const website = {
    "@type": "WebSite",
    "@id": websiteId(settings),
    url: settings.canonicalUrl,
    name: settings.siteName,
    publisher: { "@id": personId(settings) },
    inLanguage: ["en", "bn"],
  };

  return { "@context": "https://schema.org", "@graph": [person, website] };
}

/** `ProfilePage` + `BreadcrumbList` for /about; `mainEntity` points at the Person node from the root layout. */
export function buildAboutGraph(settings: Settings) {
  const base = settings.canonicalUrl.replace(/\/$/, "");
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "ProfilePage",
        "@id": `${base}/about#profilepage`,
        url: `${base}/about`,
        name: `About ${settings.siteName}`,
        isPartOf: { "@id": `${base}/#website` },
        mainEntity: { "@id": `${base}/#person` },
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: `${base}/` },
          {
            "@type": "ListItem",
            position: 2,
            name: "About",
            item: `${base}/about`,
          },
        ],
      },
    ],
  };
}

/** `CreativeWork` + `BreadcrumbList` for a project case study; the author points at the Person node from the root layout. */
export function buildProjectGraph(settings: Settings, project: ProjectDetail) {
  const base = settings.canonicalUrl.replace(/\/$/, "");
  const url = `${base}/projects/${project.slug}`;
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "CreativeWork",
        "@id": `${url}#project`,
        url,
        name: project.title,
        description: project.summary,
        image: project.coverImage?.url,
        keywords: project.techStack.join(", "),
        datePublished: project.publishedAt,
        dateModified: project.updatedAt,
        author: { "@id": `${base}/#person` },
        isPartOf: { "@id": `${base}/#website` },
        inLanguage: "en",
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: `${base}/` },
          {
            "@type": "ListItem",
            position: 2,
            name: "Projects",
            item: `${base}/projects`,
          },
          { "@type": "ListItem", position: 3, name: project.title, item: url },
        ],
      },
    ],
  };
}

/** `BlogPosting` (+ `isBasedOn` for cross-posted articles) and `BreadcrumbList` for an article. */
export function buildPostGraph(settings: Settings, post: PostDetail) {
  const base = settings.canonicalUrl.replace(/\/$/, "");
  const url = `${base}/blog/${post.slug}`;
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "BlogPosting",
        "@id": `${url}#post`,
        mainEntityOfPage: url,
        url,
        headline: post.title,
        description: post.excerpt,
        image: post.coverImage?.url,
        keywords: post.tags.join(", "),
        datePublished: post.publishedAt,
        dateModified: post.updatedAt,
        author: { "@id": `${base}/#person` },
        publisher: { "@id": `${base}/#person` },
        isPartOf: { "@id": `${base}/#website` },
        inLanguage: post.language,
        timeRequired: `PT${post.readingTime}M`,
        ...(post.originalUrl ? { isBasedOn: post.originalUrl } : {}),
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: `${base}/` },
          {
            "@type": "ListItem",
            position: 2,
            name: "Blog",
            item: `${base}/blog`,
          },
          { "@type": "ListItem", position: 3, name: post.title, item: url },
        ],
      },
    ],
  };
}

/** "12:40" → "PT12M40S", "1:02:03" → "PT1H2M3S". Unparseable input → undefined. */
export function isoDuration(value: string | undefined): string | undefined {
  if (!value) return undefined;
  const parts = value.split(":").map((n) => Number.parseInt(n, 10));
  if (
    parts.length < 2 ||
    parts.length > 3 ||
    parts.some((n) => !Number.isFinite(n) || n < 0)
  )
    return undefined;
  const [h, m, s] = parts.length === 3 ? parts : [0, parts[0]!, parts[1]!];
  return `PT${h ? `${h}H` : ""}${m}M${s}S`;
}

/** `ItemList` of `VideoObject`s for the videos page, plus its `BreadcrumbList`. */
export function buildVideosGraph(settings: Settings, videos: VideoCard[]) {
  const base = settings.canonicalUrl.replace(/\/$/, "");
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "ItemList",
        itemListElement: videos.map((v, i) => ({
          "@type": "ListItem",
          position: i + 1,
          item: {
            "@type": "VideoObject",
            name: v.title,
            description: v.description || v.title,
            thumbnailUrl: v.thumbnail?.url ?? v.thumbnailUrl,
            uploadDate: v.publishedAt,
            contentUrl: v.url,
            embedUrl: v.embedUrl,
            duration: isoDuration(v.duration),
          },
        })),
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: `${base}/` },
          {
            "@type": "ListItem",
            position: 2,
            name: "Videos",
            item: `${base}/videos`,
          },
        ],
      },
    ],
  };
}
