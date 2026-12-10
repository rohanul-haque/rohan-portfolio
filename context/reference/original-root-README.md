# 🟨 Rohanul Haque Rohan — Portfolio (MERN + Next.js)

> **Neo-brutalist / Retro** স্টাইলের একটি ফুল-স্ট্যাক, ফুল-ডাইনামিক, SEO-ফ্রেন্ডলি পার্সোনাল পোর্টফোলিও।
> সব কনটেন্ট একটা প্রাইভেট **Dashboard** থেকে কন্ট্রোল করা যাবে। Facebook, LinkedIn, Instagram থেকে পোস্ট ও ভিডিও **ইমপোর্ট → রিভিউ → Approve** করলে তবেই সাইটে দেখাবে।

| | |
|---|---|
| **Owner** | Rohanul Haque Rohan (রোহানুল হক রোহান) — MERN Stack Developer |
| **Frontend** | Next.js 16 (App Router) + TypeScript + Tailwind CSS v4 + [neobrutalism.dev](https://www.neobrutalism.dev) |
| **Backend** | Node.js + Express.js 5 + TypeScript + MongoDB (Mongoose) |
| **AI Agent** | Claude API (`@anthropic-ai/sdk`) — সোশ্যাল পোস্টকে ব্লগ/ভিডিও এন্ট্রিতে রূপান্তর |
| **Repo** | Monorepo — `client/` + `server/` |

> ⚠️ নামের ইংরেজি বানান এখানে **"Rohanul Haque Rohan"** ধরা হয়েছে। আপনার অফিসিয়াল বানান আলাদা হলে (যেমন *Hoque*) পুরো প্রজেক্টে একটাই বানান রাখুন — SEO-র জন্য এটা খুব গুরুত্বপূর্ণ।

---

## 📚 ডকুমেন্টেশন ম্যাপ

| ফাইল | কী আছে |
|---|---|
| `README.md` (এই ফাইল) | অ্যানালাইসিস, আর্কিটেকচার, সেকশন অর্ডার, সেটআপ, ডিপ্লয় |
| [`client/README.md`](client/README.md) | ফ্রন্টএন্ড: neobrutalism সেটআপ, প্রতিটা সেকশনের কম্পোনেন্ট ম্যাপ, রাউট, SEO কোড, ড্যাশবোর্ড UI |
| [`server/README.md`](server/README.md) | ব্যাকএন্ড: ডাটাবেস মডেল, API এন্ডপয়েন্ট, Auth, সোশ্যাল ইমপোর্ট, Claude AI এজেন্ট |
| [`docs/CLAUDE_DESIGN_PROMPTS.md`](docs/CLAUDE_DESIGN_PROMPTS.md) | Claude Design দিয়ে UI বানানোর জন্য প্রতিটা পেজ ও ড্যাশবোর্ড স্ক্রিনের প্রম্পট |

---

## 1. 🔍 অ্যানালাইসিস (Requirement → Decision)

### 1.1 আপনি যা চেয়েছেন

1. মডার্ন, রেট্রো/নিও-ব্রুটালিস্ট লুক — শুধু neobrutalism.dev-এর **ডিফল্ট কম্পোনেন্ট ও ডিফল্ট ডিজাইন সিস্টেম**, কোনো কাস্টম কম্পোনেন্ট লাইব্রেরি না।
2. সেকশন: Navbar, Hero, Counter, About, Skills, Education & Experience, Blogs, Videos, Team, Projects, Contact, Footer।
3. মেনু: Home, About, Blog, Video, Contact ইত্যাদি।
4. **সব কনটেন্ট ডাইনামিক** — আলাদা ড্যাশবোর্ড থেকে এডিট।
5. Facebook / LinkedIn / Instagram থেকে পোস্ট ও ভিডিও ড্যাশবোর্ডে আসবে, **শুধু Approved গুলো** সাইটে দেখাবে।
6. **ফুল SEO** — "Rohanul Haque Rohan" সার্চ করলে সাইট আসবে।

### 1.2 সেকশনগুলো সাজানো অর্ডার (Recommended)

রিক্রুটার/ক্লায়েন্ট সাধারণত প্রথম ১০ সেকেন্ডে দেখে "কে, কী পারে, কী বানিয়েছে"। তাই **Projects** কে ব্লগ/ভিডিওর আগে আনা হয়েছে, আর **Team** কে Projects-এর পরে (কাদের সাথে কাজ করেছেন — প্রজেক্টের প্রমাণ হিসেবে)।

| # | সেকশন | উদ্দেশ্য | `id` (anchor) |
|---|---|---|---|
| 0 | **Navbar** | নেভিগেশন + Dark/Light toggle + "Hire Me" CTA | — |
| 1 | **Hero** | নাম, টাইটেল, ছোট পরিচিতি, CTA (Resume / Contact), টেক-স্ট্যাক Marquee | `#home` |
| 2 | **Counter** | Years of Experience, Projects, Clients, Blogs, Videos (Blogs/Videos অটো-কাউন্ট) | `#stats` |
| 3 | **About Me** | ছবি, বায়ো, পার্সোনাল ইনফো, Resume ডাউনলোড | `#about` |
| 4 | **Skills** | ক্যাটাগরি অনুযায়ী (Frontend / Backend / Database / Tools) | `#skills` |
| 5 | **Education & Experience** | Tabs দিয়ে দুইটা টাইমলাইন | `#journey` |
| 6 | **Projects** | ফিচার্ড প্রজেক্ট, ফিল্টার, ডিটেইল পেজ | `#projects` |
| 7 | **Team** | যাদের সাথে কাজ করেন / টিম মেম্বার | `#team` |
| 8 | **Blogs** | লেটেস্ট ৩–৬টা Approved পোস্ট (FB/LinkedIn/Manual) | `#blog` |
| 9 | **Videos** | লেটেস্ট Approved ভিডিও (FB/IG/LinkedIn/YouTube) | `#videos` |
| 10 | **Contact Me** | ফর্ম + সোশ্যাল লিংক + ইমেইল/লোকেশন | `#contact` |
| 11 | **Footer** | ছোট বায়ো, কুইক লিংক, সোশ্যাল, কপিরাইট | — |

> ড্যাশবোর্ড থেকে প্রতিটা সেকশন **show/hide** এবং **অর্ডার পরিবর্তন** করা যাবে (`SiteSettings.sections[]`)।

### 1.3 মেনু ও পেজ

| মেনু | রাউট | টাইপ |
|---|---|---|
| Home | `/` | সব সেকশন সহ ল্যান্ডিং পেজ |
| About | `/about` | ডিটেইল About + Skills + Journey + Team |
| Projects | `/projects`, `/projects/[slug]` | লিস্ট + ডিটেইল |
| Blog | `/blog`, `/blog/[slug]` | লিস্ট + ডিটেইল (নিজস্ব URL → SEO) |
| Videos | `/videos` | গ্রিড + প্লেয়ার মডাল |
| Contact | `/contact` | কন্টাক্ট ফর্ম |
| — | `/dashboard/*` | প্রাইভেট অ্যাডমিন (noindex) |

### 1.4 সোশ্যাল ইমপোর্ট — বাস্তব অবস্থা (গুরুত্বপূর্ণ ⚠️)

আপনার অ্যাকাউন্ট: **Facebook পার্সোনাল প্রোফাইল**, **Instagram পার্সোনাল**, **LinkedIn পার্সোনাল**। ২০২৬ সালের API অবস্থা অনুযায়ী:

| প্ল্যাটফর্ম | অফিসিয়াল API দিয়ে অটো-সিঙ্ক? | কারণ | আমাদের সমাধান |
|---|---|---|---|
| **LinkedIn (personal)** | ❌ না | পোস্ট পড়ার permission `r_member_social` LinkedIn-এর *restricted/private* permission — সাধারণ অ্যাপ পায় না | ① LinkedIn Data Export (ZIP) বাল্ক ইমপোর্ট ② লিংক পেস্ট + AI |
| **Instagram (personal)** | ❌ না | Basic Display API ডিসেম্বর ২০২৪-এ বন্ধ; নতুন Instagram API শুধু **Creator/Business** অ্যাকাউন্টে কাজ করে | ① IG Data Export বাল্ক ইমপোর্ট ② লিংক পেস্ট + AI ③ **(সাজেশন)** IG-কে ফ্রি **Creator** অ্যাকাউন্টে কনভার্ট করলে অটো-সিঙ্ক চালু করা যাবে |
| **Facebook (personal)** | ⚠️ আংশিক | `user_posts` / `user_videos` সাধারণভাবে App Review লাগে, কিন্তু অ্যাপের **Admin/Developer/Tester রোলে থাকা ইউজার** রিভিউ ছাড়াই পায়। যেহেতু শুধু আপনার নিজের প্রোফাইল, Development-mode অ্যাপে কাজ করবে | ① Graph API অটো-সিঙ্ক (নিজের অ্যাপ, নিজে Admin) ② FB Data Export ③ লিংক পেস্ট + AI |

তাই ইমপোর্ট সিস্টেম **৪টা পথে** কাজ করবে, সবগুলো শেষে একই **Content Inbox**-এ আসবে:

```
 ┌────────────────────┐  ┌──────────────────────┐  ┌──────────────────────┐  ┌───────────────────┐
 │ 1. Archive Import  │  │ 2. Smart Link Import │  │ 3. Auto Sync (cron)  │  │ 4. Bookmarklet    │
 │ FB/IG/LinkedIn ZIP │  │ URL (+ optional text)│  │ FB Graph API         │  │ (Phase 2)         │
 │ → পুরনো সব পোস্ট   │  │ → AI parse           │  │ (+ IG যদি Creator)   │  │ সিলেক্টেড টেক্সট    │
 └─────────┬──────────┘  └──────────┬───────────┘  └──────────┬───────────┘  └────────┬──────────┘
           └───────────────┬────────┴──────────────────────────┴──────────────────────┘
                           ▼
              ┌──────────────────────────────┐
              │ Claude AI Agent (normalize)  │  title, slug, excerpt, tags, type(blog/video),
              │                              │  language, SEO meta, markdown body
              └──────────────┬───────────────┘
                             ▼
              ┌──────────────────────────────┐
              │ Content Inbox (status=pending)│ ← Dashboard এ রিভিউ, এডিট
              └──────┬───────────────┬───────┘
                 Approve          Reject
                     ▼               ▼
            Public site এ দেখাবে   লুকানো থাকবে (রিস্টোর করা যাবে)
```

বিস্তারিত: [`server/README.md` → Social Import](server/README.md) (সেকশন 6)

### 1.5 SEO — সৎ প্রত্যাশা

- ✅ **"Rohanul Haque Rohan"**, **"রোহানুল হক রোহান"**, **"Rohanul Haque"**, **"Rohan MERN developer"**, **"Rohan Bangladesh developer"** — এগুলোতে প্রথম পেজে আসা খুবই সম্ভব।
- ⚠️ শুধু **"Rohan"** খুব কমন নাম (লাখো মানুষ, সেলিব্রিটি আছে) — এই এক শব্দে কেউ গ্যারান্টি দিতে পারে না। তবে Google যদি আপনাকে চিনে ফেলে (Knowledge Panel), তখন লোকেশন/কনটেক্সট অনুযায়ী আসতে পারে।
- কী করা হবে: Person JSON-LD (`alternateName` এ সব বানান + বাংলা), `sameAs` এ সব প্রোফাইল, প্রতিটা ব্লগের নিজস্ব URL, sitemap, OG image, Search Console + Bing, সব সোশ্যাল বায়োতে সাইটের লিংক। পুরো চেকলিস্ট: [`client/README.md` → SEO](client/README.md) (সেকশন 7)।

---

## 2. 🏗️ আর্কিটেকচার

```
                         ┌───────────────────────────── Vercel ─────────────────────────────┐
  Visitor ──────────────▶│  Next.js 16 (client/)                                             │
  Google Bot             │   • Public pages  → Server Components + ISR (fetch tags)         │
                         │   • /dashboard    → Client Components, cookie-auth, noindex      │
                         │   • /api/revalidate → on-demand revalidateTag()                  │
                         └───────────────┬──────────────────────────────────▲───────────────┘
                                         │ REST (JSON)                      │ revalidate webhook
                                         ▼                                  │
                         ┌──────────── Render / Railway / VPS ──────────────┴───────────────┐
                         │  Express 5 API (server/)                                          │
                         │   • /api/v1/public/*   (GET, cached)                              │
                         │   • /api/v1/admin/*    (JWT httpOnly cookie)                      │
                         │   • Importers: archive / link / facebook-graph / instagram        │
                         │   • Claude AI agent   • node-cron jobs   • Cloudinary uploads     │
                         └───────┬──────────────────────┬──────────────────────┬─────────────┘
                                 ▼                      ▼                      ▼
                          MongoDB Atlas           Cloudinary            Resend (email)
                                                (images/thumbs)        Contact notifications
```

**কেন এভাবে?**
- পাবলিক পেজ **Server-rendered + cached** → দ্রুত লোড, Google সহজে ইনডেক্স করে।
- ড্যাশবোর্ডে কিছু সেভ করলে Express → Next.js `/api/revalidate` কল করে → শুধু ওই অংশের ক্যাশ রিফ্রেশ হয়। মানে **সাইট রি-ডিপ্লয় ছাড়াই সাথে সাথে আপডেট**।
- সোশ্যাল প্ল্যাটফর্মের ছবি/থাম্বনেইল URL কিছুদিন পর এক্সপায়ার হয় (signed CDN URL), তাই ইমপোর্টের সময় **Cloudinary-তে রি-হোস্ট** করা হবে।

---

## 3. 🧰 টেক স্ট্যাক

### Frontend (`client/`)
| কাজ | প্যাকেজ |
|---|---|
| Framework | `next@16`, `react@19`, `typescript` |
| Styling | `tailwindcss@4` + neobrutalism.dev (shadcn registry) |
| Forms | `react-hook-form`, `zod`, `@hookform/resolvers` |
| Data (dashboard) | `@tanstack/react-query` |
| Markdown | `react-markdown`, `remark-gfm`, `rehype-slug` (ব্লগ রেন্ডার) |
| Icons | `lucide-react` |
| Theme | `next-themes` (dark/light) |
| Animation (অল্প) | `motion` (ঐচ্ছিক) |

### Backend (`server/`)
| কাজ | প্যাকেজ |
|---|---|
| Server | `express@5`, `typescript`, `tsx` (dev) |
| DB | `mongoose` |
| Validation | `zod` |
| Auth | `jsonwebtoken`, `bcrypt`, `cookie-parser` |
| Security | `helmet`, `cors`, `express-rate-limit`, `hpp` |
| Upload | `multer`, `cloudinary` |
| AI | `@anthropic-ai/sdk` |
| Import | `adm-zip` (archive), `cheerio` (OG meta), `papaparse` (LinkedIn CSV) |
| Jobs | `node-cron` |
| Email | `resend` (বা `nodemailer`) |
| Logs | `pino`, `pino-http` |

---

## 4. 📁 ফোল্ডার স্ট্রাকচার (Monorepo)

```
rohan-portfolio/
├── client/                     # Next.js 16 frontend + dashboard
│   ├── src/app/
│   │   ├── (site)/             # public pages (Navbar + Footer layout)
│   │   ├── dashboard/          # admin (Sidebar layout, noindex)
│   │   ├── api/revalidate/     # on-demand ISR webhook
│   │   ├── sitemap.ts  robots.ts  manifest.ts  opengraph-image.tsx
│   ├── src/components/
│   │   ├── ui/                 # ⬅ neobrutalism components (CLI দিয়ে ইনস্টল, হাতে এডিট না)
│   │   ├── sections/           # Hero.tsx, Counter.tsx, About.tsx ...
│   │   └── dashboard/          # dashboard-specific compositions
│   └── README.md
├── server/                     # Express 5 API
│   ├── src/
│   │   ├── config/  models/  routes/  controllers/  services/
│   │   ├── importers/          # archive, link, facebook, instagram
│   │   ├── ai/                 # Claude agent + prompts
│   │   └── jobs/               # cron
│   └── README.md
├── docs/
│   └── CLAUDE_DESIGN_PROMPTS.md
├── package.json                # npm workspaces
└── README.md
```

---

## 5. 🚀 লোকাল সেটআপ

### Prerequisites
- Node.js **20 LTS+** (22 recommended), npm 10+ বা pnpm 9+
- MongoDB Atlas (ফ্রি M0) অথবা লোকাল MongoDB
- Cloudinary ফ্রি অ্যাকাউন্ট
- Anthropic API key (Claude)
- (ঐচ্ছিক) Meta Developer অ্যাপ — Facebook অটো-সিঙ্কের জন্য

### Steps

```bash
# 1. Clone
git clone https://github.com/<your-username>/rohan-portfolio.git
cd rohan-portfolio

# 2. Install (npm workspaces)
npm install

# 3. Env files
cp client/.env.example client/.env.local
cp server/.env.example server/.env

# 4. প্রথম অ্যাডমিন ইউজার + ডিফল্ট কনটেন্ট সিড
npm run seed --workspace=server

# 5. দুটোই একসাথে চালান
npm run dev
#   client → http://localhost:3000
#   server → http://localhost:5000
#   dashboard → http://localhost:3000/dashboard/login
```

Root `package.json`:

```json
{
  "name": "rohan-portfolio",
  "private": true,
  "workspaces": ["client", "server"],
  "scripts": {
    "dev": "concurrently -n server,client -c yellow,cyan \"npm run dev -w server\" \"npm run dev -w client\"",
    "build": "npm run build -w server && npm run build -w client",
    "lint": "npm run lint --workspaces"
  },
  "devDependencies": { "concurrently": "^9.0.0" }
}
```

### Environment Variables

**`client/.env.local`**
```env
NEXT_PUBLIC_SITE_URL=https://rohanulhaque.com        # আপনার ডোমেইন
NEXT_PUBLIC_API_URL=http://localhost:5000/api/v1
REVALIDATE_SECRET=change-me-long-random-string
```

**`server/.env`**
```env
NODE_ENV=development
PORT=5000
CLIENT_URL=http://localhost:3000
MONGODB_URI=mongodb+srv://...
JWT_SECRET=change-me-very-long-random
JWT_EXPIRES_IN=7d
ADMIN_EMAIL=you@example.com
ADMIN_PASSWORD=only-used-by-seed
ENCRYPTION_KEY=32-byte-hex-for-token-encryption

CLOUDINARY_CLOUD_NAME=
CLOUDINARY_API_KEY=
CLOUDINARY_API_SECRET=

ANTHROPIC_API_KEY=
CLAUDE_MODEL=claude-haiku-5-5            # সস্তা ও দ্রুত; জটিল কাজে claude-sonnet-5-5

RESEND_API_KEY=
CONTACT_TO_EMAIL=you@example.com

# Facebook auto-sync (ঐচ্ছিক)
META_APP_ID=
META_APP_SECRET=
META_REDIRECT_URI=http://localhost:5000/api/v1/admin/sources/facebook/callback

# Instagram auto-sync (শুধু Creator/Business অ্যাকাউন্ট হলে)
IG_APP_ID=
IG_APP_SECRET=
IG_REDIRECT_URI=http://localhost:5000/api/v1/admin/sources/instagram/callback

NEXT_REVALIDATE_URL=http://localhost:3000/api/revalidate
REVALIDATE_SECRET=change-me-long-random-string   # client-এর সাথে একই
```

---

## 6. 🧭 ড্যাশবোর্ড মডিউল (সংক্ষেপে)

| মডিউল | কী করা যাবে |
|---|---|
| **Overview** | স্ট্যাটস, পেন্ডিং ইনবক্স কাউন্ট, নতুন মেসেজ, শেষ সিঙ্ক |
| **Content Inbox** ⭐ | ইমপোর্ট হওয়া সব পোস্ট/ভিডিও — Approve / Reject / Edit / Bulk action |
| **Import** | Archive আপলোড, লিংক পেস্ট, সোর্স কানেক্ট (FB/IG), Sync Now |
| **Blog Posts** | ম্যানুয়াল ব্লগ লেখা (Markdown editor + preview), এডিট, ফিচার্ড |
| **Videos** | ভিডিও লিস্ট, ম্যানুয়াল যোগ (YouTube/FB/IG/LinkedIn URL) |
| **Sections** | Hero, Counter, About, Skills, Education/Experience, Team, Contact info |
| **Projects** | CRUD, ইমেজ গ্যালারি, টেক ট্যাগ, লাইভ/গিটহাব লিংক, অর্ডার |
| **Messages** | কন্টাক্ট ফর্মের মেসেজ, read/unread, reply via email |
| **Media** | Cloudinary ইমেজ লাইব্রেরি |
| **Settings** | সাইট ইনফো, SEO, সোশ্যাল লিংক, সেকশন অর্ডার/visibility, Resume PDF, পাসওয়ার্ড |

---

## 7. ☁️ ডিপ্লয়মেন্ট

| অংশ | প্ল্যাটফর্ম | নোট |
|---|---|---|
| Client | **Vercel** | Root dir = `client`, env vars সেট করুন |
| Server | **Render** / Railway / VPS | Root dir = `server`, build `npm run build`, start `npm start`. Render ফ্রি টিয়ার স্লিপ করে — cron এর জন্য paid বা VPS ভালো |
| DB | MongoDB Atlas | Network access এ সার্ভারের IP অ্যালাউ |
| Domain | Namecheap/Cloudflare | `rohanulhaque.com` (উদাহরণ) → Vercel; `api.rohanulhaque.com` → server |

> **Cookie নোট:** ড্যাশবোর্ড অথ cookie যেন কাজ করে তাই API কে একই রুট ডোমেইনের সাবডোমেইনে রাখুন (`api.yourdomain.com`), cookie `domain=.yourdomain.com; Secure; SameSite=Lax`।

---

## 8. 🗺️ রোডম্যাপ

- **Phase 1 (MVP):** সব পাবলিক সেকশন + ড্যাশবোর্ড CRUD + Auth + SEO + Contact
- **Phase 2:** Content Inbox + Link Import (Claude) + Archive Import
- **Phase 3:** Facebook Graph অটো-সিঙ্ক + (IG Creator হলে) Instagram সিঙ্ক + Bookmarklet
- **Phase 4 (ঐচ্ছিক):** বাংলা/ইংরেজি দুই ভাষা (`/bn`), ব্লগে কমেন্ট/রিঅ্যাকশন, Analytics ড্যাশবোর্ড, Newsletter

---

## 9. 📄 License
MIT © Rohanul Haque Rohan
