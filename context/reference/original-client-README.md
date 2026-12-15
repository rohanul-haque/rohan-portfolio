# 🎨 Client — Next.js 16 + TypeScript + neobrutalism.dev

পোর্টফোলিওর পাবলিক সাইট **এবং** প্রাইভেট ড্যাশবোর্ড — দুটোই এই Next.js অ্যাপে।
ডিজাইন সিস্টেম: **[neobrutalism.dev](https://www.neobrutalism.dev)** এর ডিফল্ট কম্পোনেন্ট ও ডিফল্ট স্টাইলিং (shadcn/ui + Base UI ভিত্তিক, Tailwind v4)।

---

## 1. ⚙️ প্রজেক্ট তৈরি ও neobrutalism সেটআপ

```bash
# 1) Next.js অ্যাপ (TypeScript, Tailwind v4, App Router, src/ dir)
npx create-next-app@latest client --ts --tailwind --app --src-dir --eslint --import-alias "@/*"
cd client

# 2) neobrutalism styling init — components.json, globals.css tokens, Button যোগ করবে
npx shadcn@latest init https://neobrutalism.dev/r/styling/blue.json
#   palette বদলাতে চাইলে /styling পেজ থেকে অন্য রঙের json URL নিন
```

### 1.1 সব ডিফল্ট কম্পোনেন্ট ইনস্টল

neobrutalism.dev-এ বর্তমানে ৬৪টা কম্পোনেন্ট আছে। প্রতিটা কম্পোনেন্টের CLI কমান্ডের ফরম্যাট:
`npx shadcn@latest add https://neobrutalism.dev/r/<component>.json`

`scripts/add-neo-components.sh`:

```bash
#!/usr/bin/env bash
# neobrutalism.dev এর সব কম্পোনেন্ট এক এক করে ইনস্টল করে।
# কোনোটা ফেইল করলে লিস্টে নাম রেখে দেয় — ওগুলো সাইট থেকে Manual ভাবে কপি করুন।
COMPONENTS=(
  accordion alert-dialog alert attachment avatar badge breadcrumb bubble button button-group
  calendar card carousel chart checkbox collapsible combobox command context-menu date-picker
  data-table dialog direction drawer dropdown-menu empty field form hover-card image-card
  input-group input-otp input item kbd label marker marquee menubar message message-scroller
  native-select navigation-menu pagination popover progress questionnaire radio-group resizable
  scroll-area select sheet sidebar skeleton slider spinner switch table tabs textarea toast
  toggle toggle-group tooltip
)
FAILED=()
for c in "${COMPONENTS[@]}"; do
  echo "▶ adding $c"
  npx shadcn@latest add "https://neobrutalism.dev/r/$c.json" --yes --overwrite || FAILED+=("$c")
done
echo "✅ done. Manual install needed for: ${FAILED[*]:-none}"
```

> 📝 `date-picker`, `data-table`, `form` এর মতো কিছু কম্পোনেন্ট আসলে "রেসিপি" — এদের পেজে CLI কমান্ড না থাকলে পেজের কোড `components/ui/` তে কপি করুন (neobrutalism docs-এর *Installation → Manually* অংশ দেখুন)।

### 1.2 ডিজাইন সিস্টেম রুলস (কঠোরভাবে মানবেন)

1. **`components/ui/*` ফাইল হাতে এডিট করবেন না।** এগুলো লাইব্রেরির ডিফল্ট। দরকার হলে `components/sections/` বা `components/dashboard/` এ **কম্পোজ** করুন।
2. **হার্ডকোড রঙ/শ্যাডো নয়।** `globals.css`-এ init যেসব টোকেন লিখেছে সেগুলোই ব্যবহার করুন (যেমন `bg-main`, `text-main-foreground`, `bg-background`, `bg-secondary-background`, `text-foreground`, `border-border`, `shadow-shadow`, `rounded-base`)। আপনার জেনারেট হওয়া `globals.css` খুলে আসল নামগুলো মিলিয়ে নিন।
3. **রেট্রো ফিল আনার উপায় (কাস্টম কম্পোনেন্ট ছাড়া):** মোটা বর্ডার + হার্ড অফসেট শ্যাডো (লাইব্রেরি নিজেই দেয়), বড় বোল্ড টাইপোগ্রাফি, `Marquee`, `Badge` স্টিকার-লুক, গ্রিড/ডট ব্যাকগ্রাউন্ড (শুধু Tailwind ইউটিলিটি দিয়ে), সামান্য `rotate-[-2deg]` টিল্ট।
4. **ফন্ট:** neobrutalism `/styling` পেজ থেকে একটা ফন্ট বেছে `next/font/google` দিয়ে লোড করুন। (রেট্রো লুকের জন্য ভালো অপশন: *Space Grotesk*, *Archivo*, *Public Sans* — হেডিং-এ heavy weight।) বাংলা টেক্সটের জন্য ফলব্যাক: *Hind Siliguri* বা *Noto Sans Bengali*।
5. **Dark mode:** `next-themes` দিয়ে `class` স্ট্র্যাটেজি; init-এর `.dark` টোকেনগুলোই কাজ করবে। Navbar-এ `Toggle`/`Switch` দিয়ে টগল।

---

## 2. 🗂️ ফোল্ডার ও রাউট

```
client/src/
├── app/
│   ├── (site)/
│   │   ├── layout.tsx              # Navbar + Footer + Toaster
│   │   ├── page.tsx                # Home (সব সেকশন, SiteSettings.sections অর্ডারে)
│   │   ├── about/page.tsx
│   │   ├── projects/page.tsx
│   │   ├── projects/[slug]/page.tsx
│   │   ├── blog/page.tsx           # ?source=facebook|linkedin|manual &tag= &page=
│   │   ├── blog/[slug]/page.tsx
│   │   ├── videos/page.tsx         # ?platform=
│   │   ├── contact/page.tsx
│   │   └── not-found.tsx
│   ├── dashboard/
│   │   ├── login/page.tsx
│   │   ├── layout.tsx              # Sidebar layout, robots noindex
│   │   ├── page.tsx                # Overview
│   │   ├── inbox/page.tsx          # ⭐ Content Inbox
│   │   ├── import/page.tsx         # Archive / Link / Sources
│   │   ├── blog/page.tsx  blog/new/page.tsx  blog/[id]/page.tsx
│   │   ├── videos/page.tsx
│   │   ├── projects/page.tsx  projects/[id]/page.tsx
│   │   ├── sections/[section]/page.tsx   # hero|counter|about|skills|journey|team|contact
│   │   ├── messages/page.tsx
│   │   ├── media/page.tsx
│   │   └── settings/page.tsx       # site, seo, socials, section order, account
│   ├── api/revalidate/route.ts
│   ├── layout.tsx                  # root: fonts, ThemeProvider, base metadata, Person JSON-LD
│   ├── sitemap.ts  robots.ts  manifest.ts
│   └── opengraph-image.tsx
├── components/
│   ├── ui/                         # neobrutalism (auto-generated)
│   ├── sections/                   # Navbar, Hero, Counter, About, Skills, Journey,
│   │                               # Projects, Team, BlogPreview, VideoPreview, Contact, Footer
│   ├── blog/  video/  project/     # cards, filters, embeds
│   ├── dashboard/                  # AppSidebar, DataTables, editors, InboxCard ...
│   └── seo/JsonLd.tsx
├── lib/
│   ├── api.ts                      # public fetchers (server-side, tagged)
│   ├── admin-api.ts                # dashboard client (credentials: 'include')
│   ├── seo.ts                      # metadata helpers, JSON-LD builders
│   ├── embed.ts                    # platform URL → embed URL
│   └── utils.ts
├── types/                          # shared TS types (Post, Video, Project ...)
└── proxy.ts                        # Next.js 16 (আগের middleware.ts) — /dashboard গার্ড
```

---

## 3. 🧩 সেকশন → neobrutalism কম্পোনেন্ট ম্যাপ

| সেকশন | ব্যবহৃত কম্পোনেন্ট | ডাইনামিক ডাটা (API) |
|---|---|---|
| **Navbar** | `Navigation Menu` (ডেস্কটপ), `Sheet` (মোবাইল মেনু), `Button` ("Hire Me"), `Toggle` (থিম), `Avatar` (লোগো) | `settings.nav`, `settings.siteName` |
| **Hero** | `Badge` ("Available for work"), `Button` ×2 (Resume / Contact), `Image Card` (ছবি), `Marquee` (টেক-স্ট্যাক), `Tooltip` | `hero` |
| **Counter** | `Card` ×4–5 (বড় সংখ্যা + লেবেল), `Badge` | `counters` (+ auto: blogs, videos, projects) |
| **About** | `Image Card`, `Card`, `Tabs` (Bio / Personal Info / Interests), `Button` (Download CV), `Item` | `about` |
| **Skills** | `Tabs` (Frontend / Backend / Database / Tools), `Badge` grid, `Hover Card` (স্কিল ডিটেইল), `Progress` (ঐচ্ছিক level) | `skills` |
| **Education & Experience** | `Tabs` (Education / Experience), `Card` টাইমলাইন, `Accordion` (রেসপনসিবিলিটি), `Badge` (সাল) | `timeline?type=` |
| **Projects** | `Toggle Group` (ফিল্টার), `Card` + `Image Card`, `Badge` (টেক), `Button` (Live / GitHub), `Carousel` (ডিটেইলে গ্যালারি), `Dialog` (কুইক ভিউ) | `projects` |
| **Team** | `Card`, `Avatar`, `Hover Card` (বায়ো), `Tooltip` (সোশ্যাল আইকন) | `team` |
| **Blog preview** | `Card` / `Image Card`, `Badge` (সোর্স: FB / LinkedIn / Manual), `Button` ("All posts") | `posts?limit=3` |
| **Blog list** | `Input` (সার্চ), `Toggle Group` (সোর্স), `Badge` (ট্যাগ), `Pagination`, `Skeleton`, `Empty` | `posts?…` |
| **Blog detail** | `Breadcrumb`, `Badge`, `Card` (Original post link), `Scroll Area` (TOC), `Button` (Share) | `posts/:slug` |
| **Videos** | `Image Card` (থাম্বনেইল facade), `Dialog` (প্লেয়ার iframe), `Toggle Group` (প্ল্যাটফর্ম), `Badge`, `Pagination`, `Empty` | `videos` |
| **Contact** | `Form` + `Field` + `Input` + `Textarea` + `Select` (বিষয়), `Button`, `Toast` (success), `Alert` (error), `Card` (ইনফো), `Spinner` | `POST /contact`, `settings.contact` |
| **Footer** | `Marquee` (টপ বর্ডার স্ট্রিপ), `Button` (লিংক), `Tooltip`, `Kbd` (মজার "⌘K" হিন্ট) | `settings` |
| **404** | `Empty`, `Button` | — |

### ভিডিও এমবেড (performance-friendly "facade")
ভারী iframe পেজ লোডে বসাবেন না। থাম্বনেইল (`Image Card`) দেখান → ক্লিক করলে `Dialog` খুলে iframe লোড।

```ts
// lib/embed.ts
export function toEmbedUrl(platform: string, url: string): string | null {
  const u = encodeURIComponent(url);
  switch (platform) {
    case "facebook":  return `https://www.facebook.com/plugins/video.php?href=${u}&show_text=false`;
    case "instagram": { const m = url.match(/instagram\.com\/(?:p|reel)\/([^/?#]+)/); return m ? `https://www.instagram.com/p/${m[1]}/embed` : null; }
    case "linkedin":  { const m = url.match(/urn:li:(?:activity|ugcPost|share):\d+/); return m ? `https://www.linkedin.com/embed/feed/update/${m[0]}` : null; }
    case "youtube":   { const m = url.match(/(?:v=|youtu\.be\/|shorts\/)([\w-]{11})/); return m ? `https://www.youtube-nocookie.com/embed/${m[1]}` : null; }
    default: return null;
  }
}
```
> সার্ভার ইমপোর্টের সময়ই `embedUrl` বানিয়ে DB তে রাখে; এই ফাংশন ম্যানুয়াল প্রিভিউর জন্য।
> শুধু **Public** পোস্টই এমবেড হয় — প্রাইভেসি "Friends" হলে iframe খালি দেখাবে।

---

## 4. 🔄 ডাটা ফেচিং ও ক্যাশ

পাবলিক পেজ **Server Components**; প্রতিটা fetch-এ **tag** থাকে, ড্যাশবোর্ডে সেভ হলে ওই tag রিভ্যালিডেট হয়।

```ts
// lib/api.ts
const API = process.env.NEXT_PUBLIC_API_URL!;

export async function api<T>(path: string, tags: string[]): Promise<T> {
  const res = await fetch(`${API}/public${path}`, {
    next: { tags, revalidate: 3600 }, // ১ ঘণ্টা ফলব্যাক
  });
  if (!res.ok) throw new Error(`API ${path} → ${res.status}`);
  return (await res.json()).data as T;
}

export const getHome     = () => api<HomeData>("/home", ["home", "settings"]);
export const getPosts    = (q = "") => api<Paginated<Post>>(`/posts${q}`, ["posts"]);
export const getPost     = (slug: string) => api<Post>(`/posts/${slug}`, ["posts", `post:${slug}`]);
export const getVideos   = (q = "") => api<Paginated<Video>>(`/videos${q}`, ["videos"]);
export const getProjects = () => api<Project[]>("/projects", ["projects"]);
export const getProject  = (slug: string) => api<Project>(`/projects/${slug}`, ["projects", `project:${slug}`]);
```

```ts
// app/api/revalidate/route.ts
import { revalidateTag } from "next/cache";
import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  if (req.headers.get("x-revalidate-secret") !== process.env.REVALIDATE_SECRET)
    return NextResponse.json({ ok: false }, { status: 401 });
  const { tags } = (await req.json()) as { tags: string[] };
  tags.forEach((t) => revalidateTag(t, "max"));
  return NextResponse.json({ ok: true, tags });
}
```
> Next.js 16-এ `revalidateTag` এর দ্বিতীয় আর্গুমেন্ট (cache profile) লাগে; আপনার ইনস্টল করা ভার্সনের ডক মিলিয়ে নিন।

**ড্যাশবোর্ড** ক্লায়েন্ট সাইডে `@tanstack/react-query` + `admin-api.ts` (`credentials: "include"`) ব্যবহার করে।

---

## 5. 🔐 ড্যাশবোর্ড Auth (ফ্রন্টএন্ড অংশ)

- লগইন → Express `httpOnly` cookie (`token`) সেট করে।
- `proxy.ts` শুধু চেক করে cookie আছে কিনা; না থাকলে `/dashboard/login`-এ রিডাইরেক্ট। আসল ভেরিফিকেশন সার্ভারে প্রতিটা `/admin` রিকোয়েস্টে।

```ts
// src/proxy.ts  (Next.js 16 — আগে middleware.ts নামে ছিল)
import { NextResponse, type NextRequest } from "next/server";

export function proxy(req: NextRequest) {
  const isLogin = req.nextUrl.pathname.startsWith("/dashboard/login");
  const hasToken = req.cookies.has("token");
  if (!hasToken && !isLogin) return NextResponse.redirect(new URL("/dashboard/login", req.url));
  if (hasToken && isLogin)  return NextResponse.redirect(new URL("/dashboard", req.url));
  return NextResponse.next();
}
export const config = { matcher: ["/dashboard/:path*"] };
```

---

## 6. 🖥️ ড্যাশবোর্ড স্ক্রিন → কম্পোনেন্ট

| স্ক্রিন | কম্পোনেন্ট |
|---|---|
| Layout | `Sidebar` (collapsible), `Breadcrumb`, `Dropdown Menu` (প্রোফাইল), `Command` (⌘K কুইক নেভ), `Kbd`, `Toggle` (থিম) |
| Login | `Card`, `Form`, `Field`, `Input`, `Button`, `Alert`, `Spinner` |
| Overview | `Card` (KPI), `Chart` (ভিজিট/পোস্ট ট্রেন্ড), `Item` লিস্ট (লেটেস্ট মেসেজ), `Badge`, `Button` |
| **Content Inbox** | `Tabs` (Pending / Approved / Rejected / All), `Toggle Group` (প্ল্যাটফর্ম), `Data Table` (row select → bulk Approve/Reject), `Sheet` (রিভিউ প্যানেল: প্রিভিউ + এডিট ফর্ম), `Badge`, `Alert Dialog`, `Toast`, `Empty`, `Skeleton` |
| Import | `Tabs` (Archive / Link / Sources), `Attachment` (ZIP আপলোড), `Progress`, `Input Group` (URL + Import বাটন), `Textarea` (ঐচ্ছিক পোস্ট টেক্সট), `Card` (সোর্স স্ট্যাটাস), `Switch` (auto-sync on/off), `Button` |
| Blog editor | `Resizable` (Markdown ↔ Preview), `Textarea`, `Input`, `Combobox` (ট্যাগ), `Select` (স্ট্যাটাস), `Date Picker` (publish date), `Switch` (featured), `Collapsible` (SEO ফিল্ড) |
| Videos | `Data Table`, `Dialog` (যোগ/এডিট), `Native Select`, `Image Card` |
| Projects | `Data Table` (drag order ঐচ্ছিক), ফর্ম পেজ: `Field`, `Input`, `Textarea`, `Combobox`, `Attachment` (গ্যালারি), `Switch` |
| Sections | প্রতিটার নিজস্ব `Form`; লিস্ট-টাইপ (skills, timeline, team, counters) এর জন্য `Table` + `Dialog` |
| Messages | `Data Table`, `Sheet` (মেসেজ ডিটেইল), `Badge` (unread), `Button` (Reply via email) |
| Media | গ্রিড `Image Card`, `Attachment`, `Context Menu` (copy URL / delete), `Alert Dialog` |
| Settings | `Tabs` (General / SEO / Socials / Sections / Account), `Field`, `Input`, `Switch` (সেকশন show/hide), `Table` (সেকশন অর্ডার), `Input Otp` (ঐচ্ছিক 2FA) |

---

## 7. 🔎 SEO (ফুল সেটআপ)

### 7.1 Root metadata

```ts
// app/layout.tsx (অংশ)
import type { Metadata } from "next";
const SITE = process.env.NEXT_PUBLIC_SITE_URL!;

export const metadata: Metadata = {
  metadataBase: new URL(SITE),
  title: {
    default: "Rohanul Haque Rohan — MERN Stack Developer",
    template: "%s | Rohanul Haque Rohan",
  },
  description:
    "Rohanul Haque Rohan (রোহানুল হক রোহান) is a MERN Stack Developer from Bangladesh building fast, modern web apps with Next.js, Node.js, Express and MongoDB.",
  applicationName: "Rohanul Haque Rohan",
  authors: [{ name: "Rohanul Haque Rohan", url: SITE }],
  creator: "Rohanul Haque Rohan",
  keywords: [
    "Rohanul Haque Rohan", "Rohanul Haque", "Rohan", "রোহানুল হক রোহান", "রোহান",
    "MERN Stack Developer", "Next.js Developer Bangladesh", "Full Stack Developer Bangladesh",
  ],
  alternates: { canonical: "/" },
  openGraph: {
    type: "profile", url: SITE, siteName: "Rohanul Haque Rohan",
    title: "Rohanul Haque Rohan — MERN Stack Developer",
    description: "Portfolio, projects, blogs and videos of Rohanul Haque Rohan.",
    firstName: "Rohanul Haque", lastName: "Rohan", locale: "en_US",
  },
  twitter: { card: "summary_large_image", title: "Rohanul Haque Rohan", creator: "@yourhandle" },
  robots: { index: true, follow: true, googleBot: { "max-image-preview": "large" } },
  verification: { google: "GSC_TOKEN", other: { "msvalidate.01": "BING_TOKEN" } },
};
```
> বাস্তবে এই মানগুলো `SiteSettings.seo` থেকে `generateMetadata()` দিয়ে লোড করুন, যাতে ড্যাশবোর্ড থেকে বদলানো যায়।

### 7.2 Person JSON-LD (সবচেয়ে গুরুত্বপূর্ণ — নাম চেনানোর জন্য)

```tsx
// components/seo/JsonLd.tsx
export function PersonJsonLd({ s }: { s: SiteSettings }) {
  const data = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Person",
        "@id": `${s.url}/#person`,
        name: "Rohanul Haque Rohan",
        alternateName: ["Rohanul Haque", "Rohan", "রোহানুল হক রোহান", "রোহান", "Rohanul Hoque Rohan"],
        givenName: "Rohanul Haque", familyName: "Rohan",
        jobTitle: "MERN Stack Developer",
        url: s.url, image: s.avatarUrl, email: `mailto:${s.email}`,
        address: { "@type": "PostalAddress", addressCountry: "BD", addressLocality: s.city },
        knowsAbout: ["MongoDB", "Express.js", "React", "Next.js", "Node.js", "TypeScript"],
        sameAs: [s.socials.facebook, s.socials.linkedin, s.socials.instagram, s.socials.github, s.socials.youtube].filter(Boolean),
      },
      {
        "@type": "WebSite", "@id": `${s.url}/#website`, url: s.url,
        name: "Rohanul Haque Rohan", alternateName: "রোহানুল হক রোহান",
        publisher: { "@id": `${s.url}/#person` }, inLanguage: ["en", "bn"],
      },
    ],
  };
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }} />;
}
```

পেজ-ভিত্তিক স্কিমা:
| পেজ | Schema |
|---|---|
| `/about` | `ProfilePage` (mainEntity → Person) |
| `/blog/[slug]` | `BlogPosting` (author → Person, `isBasedOn` → অরিজিনাল FB/LinkedIn URL) + `BreadcrumbList` |
| `/videos` | প্রতিটা ভিডিও `VideoObject` (name, thumbnailUrl, uploadDate, embedUrl) |
| `/projects/[slug]` | `CreativeWork` / `SoftwareApplication` + `BreadcrumbList` |

### 7.3 Dynamic metadata (Next 16 — `params` এখন Promise)

```ts
// app/(site)/blog/[slug]/page.tsx (অংশ)
export async function generateMetadata(
  { params }: { params: Promise<{ slug: string }> }
): Promise<Metadata> {
  const { slug } = await params;
  const post = await getPost(slug);
  return {
    title: post.seo?.title ?? post.title,
    description: post.seo?.description ?? post.excerpt,
    alternates: { canonical: `/blog/${slug}` },
    openGraph: { type: "article", images: [post.coverImage], publishedTime: post.publishedAt, authors: ["Rohanul Haque Rohan"] },
  };
}
```

### 7.4 sitemap, robots, OG image

```ts
// app/sitemap.ts
import type { MetadataRoute } from "next";
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const SITE = process.env.NEXT_PUBLIC_SITE_URL!;
  const [posts, projects] = await Promise.all([getAllPostSlugs(), getAllProjectSlugs()]);
  const statics = ["", "/about", "/projects", "/blog", "/videos", "/contact"].map((p) => ({
    url: `${SITE}${p}`, lastModified: new Date(), changeFrequency: "weekly" as const, priority: p === "" ? 1 : 0.8,
  }));
  return [
    ...statics,
    ...posts.map((p) => ({ url: `${SITE}/blog/${p.slug}`, lastModified: p.updatedAt, priority: 0.7 })),
    ...projects.map((p) => ({ url: `${SITE}/projects/${p.slug}`, lastModified: p.updatedAt, priority: 0.7 })),
  ];
}
```

```ts
// app/robots.ts
export default function robots() {
  const SITE = process.env.NEXT_PUBLIC_SITE_URL!;
  return { rules: [{ userAgent: "*", allow: "/", disallow: ["/dashboard", "/api"] }], sitemap: `${SITE}/sitemap.xml` };
}
```

`app/opengraph-image.tsx` → `next/og` এর `ImageResponse` দিয়ে নিও-ব্রুটাল স্টাইলের OG ইমেজ (হলুদ/মেইন ব্যাকগ্রাউন্ড, মোটা কালো বর্ডার, বড় করে "ROHANUL HAQUE ROHAN")। ব্লগ পোস্টের জন্য `blog/[slug]/opengraph-image.tsx`।

### 7.5 অন-পেজ নিয়ম
- Home-এ **একটাই `<h1>`**: "Rohanul Haque Rohan"। সাবটাইটেলে "MERN Stack Developer"। বাংলা নাম `<p lang="bn">রোহানুল হক রোহান</p>` হিসেবে দৃশ্যমান রাখুন।
- About পেজের প্রথম লাইন: *"I'm Rohanul Haque Rohan (রোহানুল হক রোহান), a MERN Stack Developer from …"*
- সব ছবিতে `alt` (যেমন "Rohanul Haque Rohan portrait"), `next/image` ব্যবহার।
- ইমপোর্ট করা ব্লগের **পুরো টেক্সট নিজের পেজে** রাখুন (শুধু এমবেড নয়) — নইলে Google কনটেন্ট দেখবে না। `canonical` আপনার নিজের URL, আর অরিজিনাল পোস্টের লিংক "Originally posted on LinkedIn" হিসেবে।
- Core Web Vitals: Server Components, `next/font`, ভিডিও facade, ইমেজ Cloudinary `f_auto,q_auto`।

### 7.6 অফ-সাইট চেকলিস্ট (এগুলো ছাড়া র‍্যাংক হবে না ✅)
- [ ] নিজস্ব ডোমেইন (যেমন `rohanulhaque.com` বা `.dev`) — নাম থাকা ডোমেইন সবচেয়ে কাজের
- [ ] **Google Search Console** — ডোমেইন ভেরিফাই, sitemap সাবমিট, URL Inspection দিয়ে হোমপেজ "Request indexing"
- [ ] **Bing Webmaster Tools** (Search Console থেকে ইমপোর্ট করা যায়)
- [ ] Facebook, LinkedIn, Instagram, GitHub, YouTube — **সব বায়োতে ওয়েবসাইট লিংক** + একই নামের বানান + একই প্রোফাইল ছবি
- [ ] GitHub প্রোফাইল README তে সাইটের লিংক; প্রতিটা রিপোর *Website* ফিল্ডে লিংক
- [ ] LinkedIn "Featured" সেকশনে পোর্টফোলিও
- [ ] dev.to / Medium / Hashnode এ লেখা ক্রস-পোস্ট করলে canonical আপনার সাইটে
- [ ] Google-এ নিজের নাম সার্চ করে Knowledge Panel দেখা দিলে "Claim this knowledge panel"
- [ ] নিয়মিত ব্লগ পাবলিশ (Inbox থেকে approve) — ফ্রেশ কনটেন্ট সাইটকে সক্রিয় রাখে

---

## 8. 📦 Scripts

```json
{
  "scripts": {
    "dev": "next dev",
    "build": "next build",
    "start": "next start",
    "lint": "eslint .",
    "typecheck": "tsc --noEmit",
    "ui:add-all": "bash scripts/add-neo-components.sh"
  }
}
```

## 9. ✅ Definition of Done (ফ্রন্টএন্ড)
- [ ] Lighthouse: Performance ≥ 90, SEO = 100, Accessibility ≥ 95
- [ ] সব সেকশন মোবাইল (360px) থেকে ডেস্কটপ পর্যন্ত রেসপনসিভ
- [ ] Dark mode এ সব কম্পোনেন্ট ঠিকঠাক
- [ ] কোনো হার্ডকোড কনটেন্ট নেই — সব API থেকে
- [ ] `/dashboard/*` এ `noindex` এবং robots.txt এ disallow
- [ ] Rich Results Test এ Person, BlogPosting, VideoObject ভ্যালিড
