# ⚙️ Server — Node.js + Express 5 + MongoDB

পোর্টফোলিওর REST API: পাবলিক কনটেন্ট, অ্যাডমিন CRUD, অথেন্টিকেশন, সোশ্যাল ইমপোর্ট, Claude AI এজেন্ট, ও cron জব।

---

## 1. 🚀 সেটআপ

```bash
cd server
npm init -y
npm i express mongoose zod jsonwebtoken bcrypt cookie-parser helmet cors express-rate-limit hpp \
      multer cloudinary @anthropic-ai/sdk adm-zip cheerio papaparse node-cron resend pino pino-http slugify
npm i -D typescript tsx @types/node @types/express @types/jsonwebtoken @types/bcrypt \
      @types/cookie-parser @types/cors @types/multer @types/adm-zip @types/papaparse @types/hpp vitest supertest @types/supertest
npx tsc --init
```

```json
{
  "scripts": {
    "dev": "tsx watch src/server.ts",
    "build": "tsc -p .",
    "start": "node dist/server.js",
    "seed": "tsx src/scripts/seed.ts",
    "test": "vitest"
  }
}
```
Env ভ্যারিয়েবলের পুরো লিস্ট রুট [`README.md`](../README.md#environment-variables)-এ।

---

## 2. 📁 স্ট্রাকচার

```
server/src/
├── server.ts                 # bootstrap: db connect → app.listen → cron start
├── app.ts                    # express app, middleware, routes, error handler
├── config/                   # env.ts (zod-validated), db.ts, cloudinary.ts, logger.ts
├── middleware/               # auth.ts, validate.ts, rateLimit.ts, upload.ts, error.ts
├── models/                   # নিচে বিস্তারিত
├── routes/
│   ├── public.routes.ts      # /api/v1/public/*
│   ├── auth.routes.ts        # /api/v1/auth/*
│   └── admin/*.routes.ts     # /api/v1/admin/*
├── controllers/
├── services/                 # business logic (posts.service.ts, revalidate.service.ts ...)
├── importers/
│   ├── archive/facebook.ts  instagram.ts  linkedin.ts
│   ├── link.ts               # URL → platform detect → OG meta
│   ├── facebookGraph.ts      # auto-sync
│   ├── instagramGraph.ts     # auto-sync (Creator/Business only)
│   └── pipeline.ts           # raw item → dedupe → AI → media rehost → Inbox
├── ai/
│   ├── claude.ts             # Anthropic client + normalizeSocialPost()
│   └── prompts.ts            # system prompt (নিচে)
├── jobs/                     # sync.job.ts, tokenRefresh.job.ts
├── utils/                    # crypto.ts (AES-GCM token encrypt), slug.ts, fixFbEncoding.ts
└── scripts/seed.ts
```

---

## 3. 🗄️ ডাটাবেস মডেল (Mongoose)

> সব মডেলে `timestamps: true`। লিস্ট-টাইপ মডেলে `order: number` আর `isVisible: boolean` আছে যাতে ড্যাশবোর্ড থেকে সাজানো/লুকানো যায়।

### 3.1 Admin
```ts
Admin { email: string (unique), passwordHash: string, name: string,
        lastLoginAt?: Date, twoFactorSecret?: string }
```

### 3.2 SiteSettings (singleton — একটাই ডকুমেন্ট)
```ts
SiteSettings {
  siteName: "Rohanul Haque Rohan", siteNameBn: "রোহানুল হক রোহান",
  tagline: string, url: string, email: string, phone?: string, city: string, country: "Bangladesh",
  avatar: Media, logo?: Media, resumeUrl?: string,
  socials: { facebook, linkedin, instagram, github, youtube, x? : string },
  nav: [{ label: string, href: string, order: number }],
  sections: [{ key: "hero"|"counter"|"about"|"skills"|"journey"|"projects"|"team"|"blog"|"videos"|"contact",
               title: string, subtitle?: string, isVisible: boolean, order: number }],
  seo: { defaultTitle, titleTemplate, description, keywords: string[],
         alternateNames: string[], ogImage?: Media,
         googleVerification?: string, bingVerification?: string },
  footer: { text: string, copyright: string },
  availableForWork: boolean
}
```

### 3.3 Section models
```ts
Hero      { greeting, name, roles: string[] /* typing effect */, intro, image: Media,
            primaryCta: {label, href}, secondaryCta: {label, href}, techMarquee: string[] }
Counter   { label, value: number, suffix?: "+"|"%"|..., icon?: string,
            autoSource?: "posts"|"videos"|"projects"|null, order, isVisible }
About     { heading, bio: string /* markdown */, image: Media,
            personalInfo: [{ label, value }], interests: string[], resumeUrl }
Skill     { name, category: "frontend"|"backend"|"database"|"devops"|"tools"|"other",
            icon?: string, level?: number /* 0-100, ঐচ্ছিক */, order, isVisible }
Timeline  { type: "education"|"experience", title /* degree বা role */,
            organization, location?, startDate, endDate?: Date|null /* null = Present */,
            description: string, highlights: string[], logo?: Media, order, isVisible }
TeamMember{ name, role, photo: Media, bio?, socials: {...}, order, isVisible }
```

### 3.4 Project
```ts
Project { title, slug (unique), summary, description /* markdown */,
          coverImage: Media, gallery: Media[], techStack: string[],
          category: "fullstack"|"frontend"|"backend"|"other",
          liveUrl?, repoUrl?, role?, duration?, featured: boolean,
          status: "draft"|"published", order, seo?: SeoFields }
```

### 3.5 Post (ব্লগ) ⭐
```ts
Post {
  title, slug (unique), excerpt, body /* markdown */, coverImage?: Media,
  tags: string[], language: "en"|"bn"|"mixed", readingTime: number,
  origin: {
    platform: "manual"|"facebook"|"linkedin"|"instagram",
    method:   "manual"|"archive"|"link"|"api"|"bookmarklet",
    externalId?: string,        // প্ল্যাটফর্মের post id
    url?: string,               // অরিজিনাল পোস্টের লিংক
    postedAt?: Date,
    rawText?: string            // AI এর আগে আসল টেক্সট (রেফারেন্স)
  },
  ai?: { suggestedAction: "publish"|"skip", relevance: number, reason: string, model: string },
  status: "pending"|"approved"|"rejected"|"draft",
  featured: boolean, publishedAt?: Date, seo?: SeoFields
}
// index: { "origin.platform": 1, "origin.externalId": 1 } unique+sparse  → ডুপ্লিকেট ইমপোর্ট বন্ধ
// index: { status: 1, publishedAt: -1 }
```

### 3.6 Video ⭐
```ts
Video {
  title, description?, platform: "facebook"|"instagram"|"linkedin"|"youtube",
  url, embedUrl, thumbnail: Media, duration?: number, tags: string[],
  origin: { method, externalId?, postedAt? },
  ai?: {...}, status: "pending"|"approved"|"rejected", featured: boolean, order
}
```

### 3.7 বাকি মডেল
```ts
SocialSource   { platform: "facebook"|"instagram", accountName, accountId,
                 accessTokenEnc: string /* AES-256-GCM */, tokenExpiresAt: Date,
                 autoSync: boolean, lastSyncedAt?: Date, lastError?: string }
ImportJob      { method, platform, status: "queued"|"running"|"done"|"failed",
                 total, created, duplicates, failed, log: string[] }
ContactMessage { name, email, subject, message, isRead, ip?, userAgent? }
Media          { url, publicId, width, height, format, alt? }   // Cloudinary
SeoFields      { title?, description?, ogImage?: Media, noindex?: boolean }  // embedded
```

---

## 4. 🌐 API এন্ডপয়েন্ট

Base: `/api/v1` · Response ফরম্যাট সব জায়গায় একই:
```json
{ "success": true, "data": {}, "meta": { "page": 1, "limit": 10, "total": 42 } }
{ "success": false, "error": { "code": "VALIDATION_ERROR", "message": "...", "details": [] } }
```

### 4.1 Public (no auth, শুধু visible/approved/published ডাটা)
| Method | Path | কাজ |
|---|---|---|
| GET | `/public/home` | settings + hero + counters (auto মানসহ) + about + skills + timeline + featured projects + team + latest 3 posts + latest 4 videos — **এক কলে** |
| GET | `/public/settings` | সাইট সেটিংস, nav, socials, seo |
| GET | `/public/about` | about + skills + timeline + team |
| GET | `/public/projects` | `?category=&featured=` |
| GET | `/public/projects/:slug` | |
| GET | `/public/posts` | `?page=&limit=&source=&tag=&q=` |
| GET | `/public/posts/:slug` | |
| GET | `/public/posts/slugs` | sitemap এর জন্য `{slug, updatedAt}[]` |
| GET | `/public/videos` | `?page=&platform=` |
| POST | `/public/contact` | rate-limited (5/ঘণ্টা/IP), honeypot ফিল্ড, zod validation → DB + ইমেইল |

### 4.2 Auth
| Method | Path | কাজ |
|---|---|---|
| POST | `/auth/login` | rate-limited (5/15মিনিট) → `token` httpOnly cookie |
| POST | `/auth/logout` | cookie clear |
| GET | `/auth/me` | বর্তমান অ্যাডমিন |
| PATCH | `/auth/password` | পাসওয়ার্ড পরিবর্তন |

### 4.3 Admin (সব রুটে `requireAuth`)
| রিসোর্স | এন্ডপয়েন্ট |
|---|---|
| Settings | `GET/PUT /admin/settings` |
| Hero / About | `GET/PUT /admin/hero`, `GET/PUT /admin/about` |
| Counters, Skills, Timeline, Team | `GET/POST /admin/:resource`, `PUT/DELETE /admin/:resource/:id`, `PATCH /admin/:resource/reorder` (`{ ids: [] }`) |
| Projects | CRUD `/admin/projects` + `/reorder` |
| Posts | CRUD `/admin/posts` (`?status=&platform=&q=`) |
| Videos | CRUD `/admin/videos` |
| **Inbox** | `GET /admin/inbox?type=post\|video&status=pending&platform=` · `PATCH /admin/inbox/:type/:id` (`{status, ...edits}`) · `POST /admin/inbox/bulk` (`{type, ids, action: "approve"\|"reject"}`) |
| **Import** | `POST /admin/import/archive` (multipart ZIP, `platform`) · `POST /admin/import/link` (`{url, text?, kind?}`) · `GET /admin/import/jobs` · `GET /admin/import/jobs/:id` |
| **Sources** | `GET /admin/sources` · `GET /admin/sources/facebook/connect` → OAuth · `GET /admin/sources/facebook/callback` · একইভাবে instagram · `POST /admin/sources/:platform/sync` · `PATCH /admin/sources/:platform` (`{autoSync}`) · `DELETE /admin/sources/:platform` |
| Messages | `GET /admin/messages`, `PATCH /admin/messages/:id` (read), `DELETE` |
| Media | `POST /admin/media` (upload), `GET`, `DELETE /admin/media/:id` |
| Stats | `GET /admin/stats` (counts, pending, unread, last sync) |
| Bookmarklet | `POST /admin/import/bookmarklet` — header `x-import-key` (আলাদা লং-লিভড কী) |

### 4.4 রিভ্যালিডেশন হুক
প্রতিটা অ্যাডমিন write এর পর `services/revalidate.service.ts`:
```ts
export async function revalidate(tags: string[]) {
  await fetch(env.NEXT_REVALIDATE_URL, {
    method: "POST",
    headers: { "content-type": "application/json", "x-revalidate-secret": env.REVALIDATE_SECRET },
    body: JSON.stringify({ tags }),
  }).catch((e) => logger.warn({ e }, "revalidate failed"));
}
// উদাহরণ: post approve → revalidate(["posts", `post:${slug}`, "home"])
```

---

## 5. 🔐 Auth ও সিকিউরিটি

- পাসওয়ার্ড `bcrypt` (cost 12)। প্রথম অ্যাডমিন শুধু `seed` স্ক্রিপ্ট দিয়ে — কোনো পাবলিক register রুট নেই।
- JWT → cookie: `httpOnly; Secure; SameSite=Lax; domain=.yourdomain.com; maxAge=7d`।
- `helmet`, `hpp`, CORS শুধু `CLIENT_URL` + `credentials: true`।
- `express-rate-limit`: login, contact, import/link।
- সব ইনপুট `zod` দিয়ে ভ্যালিডেট (`validate(schema)` middleware)।
- সোশ্যাল access token DB তে **AES-256-GCM এনক্রিপ্টেড** (`ENCRYPTION_KEY`)।
- আপলোড: শুধু image/* ও zip, সাইজ লিমিট (ইমেজ 5MB, ZIP 500MB — ZIP ডিস্কে stream করুন, মেমরিতে না)।
- মার্কডাউন বডি ফ্রন্টএন্ডে `react-markdown` দিয়ে রেন্ডার (raw HTML disabled) → XSS নিরাপদ।

---

## 6. 📥 Social Import System

### 6.0 মূল নীতি
1. **কিছুই অটো-পাবলিশ হবে না।** সব ইমপোর্ট `status: "pending"` হিসেবে Inbox-এ যায়।
2. **ডুপ্লিকেট হবে না** — `(platform, externalId)` ইউনিক; externalId না থাকলে নরমালাইজড URL এর hash।
3. **মিডিয়া রি-হোস্ট** — FB/IG CDN URL কিছুদিন পর এক্সপায়ার হয়, তাই থাম্বনেইল/কভার Cloudinary-তে আপলোড।
4. **AI শুধু সাজায়, বানায় না** — Claude টাইটেল/সামারি/ট্যাগ দেয়, কিন্তু মূল টেক্সটের বাইরে তথ্য যোগ করে না।

```
raw item ─▶ dedupe check ─▶ Claude normalize ─▶ media rehost ─▶ save (pending) ─▶ ImportJob log
```

### 6.1 Archive Import (সব পুরনো পোস্ট একবারে) — তিন প্ল্যাটফর্মেই কাজ করে
| প্ল্যাটফর্ম | কোথা থেকে ডাউনলোড | ফরম্যাট | পার্সার নোট |
|---|---|---|---|
| Facebook | Settings → Accounts Center → *Your information and permissions* → **Download your information** → Format: **JSON**, Media quality: Medium | ZIP → `.../posts/your_posts*.json` | ফোল্ডার নাম বদলায়, তাই রিকার্সিভলি `your_posts*.json` খুঁজুন। ⚠️ **বাংলা টেক্সট mojibake হয়ে আসে** — ঠিক করতে: `Buffer.from(str, "latin1").toString("utf8")` (`utils/fixFbEncoding.ts`) |
| Instagram | Accounts Center → Download your information → **JSON** | ZIP → `.../content/posts_1.json`, `reels.json` + মিডিয়া ফাইল | মিডিয়া ZIP এর ভেতরেই থাকে → সরাসরি Cloudinary-তে; একই mojibake ফিক্স |
| LinkedIn | Settings → Data privacy → **Get a copy of your data** → "Posts/Shares" সিলেক্ট | ZIP → `Shares.csv` | কলাম: `Date, ShareLink, ShareCommentary, SharedUrl, MediaUrl, Visibility`। `papaparse` দিয়ে পড়ুন। ভিডিও পোস্ট: `MediaUrl` থাকলে video হিসেবে ট্যাগ |

> এক্সপোর্ট ফাইলের স্ট্রাকচার প্ল্যাটফর্ম মাঝে মাঝে বদলায়। পার্সারে প্রথমে স্যাম্পল ZIP দিয়ে টেস্ট করুন এবং অজানা ফিল্ড পেলে স্কিপ না করে `rawText` এ রাখুন।

### 6.2 Smart Link Import (নতুন পোস্টের জন্য প্রতিদিনের পথ)
ড্যাশবোর্ডে URL পেস্ট (+ ঐচ্ছিকভাবে পোস্টের টেক্সট পেস্ট):
1. URL থেকে প্ল্যাটফর্ম ও আইডি বের করা (`linkedin.com/posts/...activity-123`, `facebook.com/.../posts/...`, `fb.watch`, `instagram.com/p|reel/...`, `youtube.com`)।
2. `cheerio` দিয়ে পাবলিক পেজের Open Graph মেটা (`og:title`, `og:description`, `og:image`, `og:video`) পড়ার চেষ্টা।
   - LinkedIn পাবলিক পোস্ট সাধারণত OG মেটা দেয়।
   - Facebook/Instagram প্রায়ই লগইন-ওয়াল দেখায় → তখন **ইউজারের পেস্ট করা টেক্সট** ব্যবহার হবে (UI তে বলে দেবে "Couldn't read the post, paste the text")।
3. টেক্সট + মেটা → Claude → Inbox।
4. ভিডিও হলে `embedUrl` জেনারেট (FB video plugin / IG `/embed` / LinkedIn `/embed/feed/update/urn:li:...` / YouTube nocookie)।

### 6.3 Facebook Auto-Sync (পার্সোনাল প্রোফাইল)
- [developers.facebook.com](https://developers.facebook.com) এ একটা অ্যাপ বানান (Use case: *Authenticate and request data from users with Facebook Login*)। অ্যাপ **Development mode** এ রাখুন — আপনি নিজে Admin, তাই `user_posts`, `user_videos` রিভিউ ছাড়াই পাবেন (শুধু আপনার জন্য)।
- OAuth scopes: `public_profile,user_posts,user_videos`
- Short-lived token → long-lived token (≈৬০ দিন) এক্সচেঞ্জ:
  `GET https://graph.facebook.com/{ver}/oauth/access_token?grant_type=fb_exchange_token&client_id=…&client_secret=…&fb_exchange_token=…`
- ফেচ:
  ```
  GET /me/posts?fields=id,message,created_time,permalink_url,full_picture,status_type,
                      attachments{media_type,url,title,description,media,subattachments}&limit=50
  GET /me/videos?type=uploaded&fields=id,title,description,created_time,permalink_url,picture,length
  ```
- `since` = `lastSyncedAt` দিয়ে শুধু নতুনগুলো; cursor pagination।
- ⚠️ ইউজার টোকেন রিফ্রেশ করা যায় না — মেয়াদ শেষের ৭ দিন আগে ড্যাশবোর্ডে "Reconnect Facebook" ব্যানার দেখাবে (`tokenRefresh.job.ts`)। Meta পলিসি বদলালে এই পথ বন্ধ হতে পারে — তখন Link/Archive ইমপোর্ট চলবেই।
- Graph API ভার্সন env এ রাখুন: `META_GRAPH_VERSION=v26.0` (সর্বশেষ ভার্সন ডক থেকে মিলিয়ে নিন)।

### 6.4 Instagram Auto-Sync (শুধু Creator/Business হলে)
আপনার IG এখন পার্সোনাল → অফিসিয়াল API তে পাওয়া যাবে না। **Settings → Account type → Switch to professional → Creator** (ফ্রি, যেকোনো সময় ফেরানো যায়) করলে:
- **Instagram API with Instagram Login** (Facebook Page লাগে না), scope `instagram_business_basic`
- `GET https://graph.instagram.com/me/media?fields=id,caption,media_type,media_url,thumbnail_url,permalink,timestamp`
- Long-lived token ৬০ দিন, `GET /refresh_access_token?grant_type=ig_refresh_token` দিয়ে রিফ্রেশ করা যায় → `tokenRefresh.job.ts` প্রতি সপ্তাহে রিফ্রেশ।
- `media_type` = `VIDEO` / Reels → Video, বাকি → (ক্যাপশন লম্বা হলে) Post।

### 6.5 LinkedIn
পার্সোনাল পোস্ট পড়ার permission (`r_member_social`) LinkedIn-এর restricted পারমিশন — তাই **অটো-সিঙ্ক নেই**। পথ: Archive (6.1) + Link Import (6.2) + Bookmarklet (6.6)।

### 6.6 Bookmarklet (Phase 2, ঐচ্ছিক)
যেকোনো পোস্টে থাকা অবস্থায় টেক্সট সিলেক্ট করে বুকমার্কে ক্লিক → `location.href` + `getSelection()` আপনার API তে যায়। Settings থেকে জেনারেট হওয়া `x-import-key` ব্যবহার করে (JWT নয়)।
```js
javascript:(()=>{fetch('https://api.yourdomain.com/api/v1/admin/import/bookmarklet',{method:'POST',headers:{'content-type':'application/json','x-import-key':'YOUR_KEY'},body:JSON.stringify({url:location.href,text:String(getSelection())})}).then(r=>alert(r.ok?'Sent to inbox ✅':'Failed ❌'))})()
```

---

## 7. 🤖 Claude AI Agent

কাজ: একটা কাঁচা সোশ্যাল পোস্টকে **স্ট্রাকচার্ড ব্লগ/ভিডিও এন্ট্রিতে** রূপান্তর, এবং প্রফেশনাল কিনা সেটা সাজেস্ট করা (পার্সোনাল প্রোফাইলে জন্মদিন/ফ্যামিলি পোস্টও থাকে — ওগুলো `skip` সাজেশন পাবে, তবু আপনি দেখে সিদ্ধান্ত নেবেন)।

নির্ভরযোগ্য JSON পেতে **tool use + forced `tool_choice`** ব্যবহার:

```ts
// ai/claude.ts
import Anthropic from "@anthropic-ai/sdk";
import { SYSTEM_PROMPT } from "./prompts";
const client = new Anthropic({ apiKey: env.ANTHROPIC_API_KEY });

const saveTool = {
  name: "save_content_item",
  description: "Save the normalized portfolio content item.",
  input_schema: {
    type: "object",
    properties: {
      kind: { type: "string", enum: ["blog", "video"] },
      suggestedAction: { type: "string", enum: ["publish", "skip"] },
      relevance: { type: "number", minimum: 0, maximum: 1 },
      reason: { type: "string", description: "One short sentence explaining the suggestion." },
      language: { type: "string", enum: ["en", "bn", "mixed"] },
      title: { type: "string", maxLength: 90 },
      slug: { type: "string", pattern: "^[a-z0-9]+(?:-[a-z0-9]+)*$" },
      excerpt: { type: "string", maxLength: 180 },
      bodyMarkdown: { type: "string" },
      tags: { type: "array", items: { type: "string" }, minItems: 1, maxItems: 6 },
      seoTitle: { type: "string", maxLength: 60 },
      seoDescription: { type: "string", maxLength: 160 },
      sensitive: { type: "boolean", description: "True if it names private people, family, health, phone numbers, etc." }
    },
    required: ["kind","suggestedAction","relevance","reason","language","title","slug","excerpt","bodyMarkdown","tags","seoTitle","seoDescription","sensitive"]
  }
} as const;

export async function normalizeSocialPost(input: {
  platform: string; url?: string; postedAt?: string; text: string;
  hasVideo: boolean; ogTitle?: string; ogDescription?: string;
}) {
  const msg = await client.messages.create({
    model: env.CLAUDE_MODEL,            // e.g. claude-haiku-5-5
    max_tokens: 2000,
    system: SYSTEM_PROMPT,
    tools: [saveTool],
    tool_choice: { type: "tool", name: "save_content_item" },
    messages: [{ role: "user", content: `<post>\n${JSON.stringify(input, null, 2)}\n</post>` }],
  });
  const block = msg.content.find((b) => b.type === "tool_use");
  if (!block || block.type !== "tool_use") throw new Error("AI returned no tool call");
  return AiResultSchema.parse(block.input);   // zod দিয়ে আবার ভ্যালিডেট
}
```

### 7.1 System Prompt (`ai/prompts.ts`)

```text
You are the content editor for the personal portfolio website of Rohanul Haque Rohan
(রোহানুল হক রোহান), a MERN stack developer from Bangladesh. You receive ONE raw social
media post (Facebook, LinkedIn or Instagram) inside <post> tags and must call
save_content_item exactly once.

RULES
1. Never invent facts, numbers, links, names, or opinions that are not in the post.
   You may only reorganize, lightly fix typos, and add Markdown structure.
2. Keep the post's original language. If it is Bangla, write title/excerpt/body in Bangla.
   If mixed, keep it mixed. Do NOT translate.
3. slug: always lowercase ASCII, hyphen-separated, max 8 words. Transliterate Bangla to
   Latin (e.g. "রিয়্যাক্ট শেখার গাইড" -> "react-shekhar-guide").
4. kind = "video" if hasVideo is true or the post is mainly a video/reel; otherwise "blog".
5. title: specific and descriptive, max ~70 characters, no clickbait, no emojis.
6. excerpt: 1–2 sentences summarizing the post, max 160 characters.
7. bodyMarkdown: the full post content as clean Markdown — paragraphs, bullet lists for
   enumerations, fenced code blocks (with language) for code, keep hashtags out of the body
   (turn the meaningful ones into tags). Do not add a heading that repeats the title.
8. tags: 1–6 short lowercase topic tags (e.g. "react", "career", "mongodb", "bangla-tutorial").
9. suggestedAction / relevance:
   - "publish" with relevance 0.6–1.0 for posts about programming, web development, tech,
     career, learning, projects, freelancing, productivity, or professional events.
   - "skip" with relevance 0–0.4 for personal life (family, birthdays, food, travel without
     a tech angle), politics, religion, memes without context, short reactions, or shares
     with no original text.
   - reason: one short sentence in English.
10. sensitive = true if the post includes private individuals' names in a personal context,
    phone numbers, addresses, health or family matters.
11. seoTitle (<= 60 chars) and seoDescription (<= 160 chars) should naturally include the
    main topic; seoDescription may mention "Rohanul Haque Rohan" once when it reads naturally.
```

### 7.2 খরচ ও লিমিট
- ডিফল্ট মডেল `claude-haiku-5-5` (দ্রুত, সস্তা); লম্বা টিউটোরিয়াল-টাইপ পোস্টে `claude-sonnet-5-5` ব্যবহার করতে `CLAUDE_MODEL` বদলান।
- Archive import এ শত শত পোস্ট থাকলে কিউ করে চালান (একসাথে ৩–৫টা concurrency), ছোট পোস্ট (< ৪০ অক্ষর, শুধু লিংক/ইমোজি) AI তে পাঠানোর আগেই অটো-`skip`।
- AI ফেইল করলে আইটেম তবুও Inbox-এ যায় (`ai: null`, title = প্রথম লাইন) — ইমপোর্ট কখনো হারাবে না।

---

## 8. ⏰ Cron Jobs (`node-cron`)
| Job | সময় | কাজ |
|---|---|---|
| `sync.job` | প্রতি ৬ ঘণ্টা | `autoSync: true` সোর্সগুলো থেকে নতুন পোস্ট/ভিডিও টানা |
| `tokenRefresh.job` | প্রতিদিন | IG টোকেন রিফ্রেশ; FB টোকেন এক্সপায়ারি চেক → ড্যাশবোর্ড ওয়ার্নিং |
| `cleanup.job` | সাপ্তাহিক | ৯০ দিনের পুরনো `rejected` আইটেম ও অপ্রয়োজনীয় Cloudinary ফাইল মুছে ফেলা |

> Render ফ্রি টিয়ারে সার্ভার স্লিপ করে, তখন cron চলবে না। বিকল্প: paid instance / VPS, অথবা GitHub Actions schedule দিয়ে `POST /admin/sources/:platform/sync` কল (সিক্রেট হেডার সহ)।

---

## 9. 🧪 টেস্ট
- `vitest` + `supertest` — auth, public রুট শুধু approved ডাটা দেয় কিনা, inbox approve → revalidate কল হয় কিনা।
- Importer গুলোর জন্য `__fixtures__/` এ ছোট স্যাম্পল JSON/CSV (আসল এক্সপোর্ট থেকে নাম/ব্যক্তিগত তথ্য মুছে)।
- Claude কল টেস্টে mock করুন।

## 10. ✅ Definition of Done (ব্যাকএন্ড)
- [ ] পাবলিক API কখনো `pending`/`rejected`/`draft` কনটেন্ট দেয় না
- [ ] একই পোস্ট দুইবার ইমপোর্ট হয় না
- [ ] সব ইমপোর্টেড ইমেজ Cloudinary URL এ
- [ ] টোকেন DB তে এনক্রিপ্টেড; `.env` git এ নেই
- [ ] প্রতিটা write → সঠিক tag রিভ্যালিডেট
- [ ] বাংলা টেক্সট (FB/IG export) সঠিকভাবে দেখায়
