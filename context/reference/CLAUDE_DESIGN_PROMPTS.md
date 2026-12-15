# 🎨 Claude Design Prompts — Rohanul Haque Rohan Portfolio

এই ফাইলের প্রম্পটগুলো Claude-এ ডিজাইন (Design) বানানোর জন্য। প্রতিটা প্রম্পট ইংরেজিতে, কারণ ডিজাইন টুলে ইংরেজি প্রম্পট বেশি নির্ভুল ফল দেয়।

## কীভাবে ব্যবহার করবেন
1. **প্রথমে `00 — Master Design Brief`** পেস্ট করুন। চাইলে এটা দিয়ে একটা **Design System** বানিয়ে নিন, যাতে পরের সব স্ক্রিন একই রঙ/ফন্ট/শ্যাডো মেনে চলে।
2. এরপর একটা একটা করে পেজের প্রম্পট দিন। প্রতিটা প্রম্পটের শুরুতে লেখা আছে *"Use the Rohan Neo-Brutal design system"* — একই কথোপকথনে/প্রজেক্টে থাকলে এটা ধারাবাহিকতা রাখবে।
3. প্রতিটা ডিজাইন দেখে ছোট ছোট পরিবর্তন চাইতে পারেন ("make the hero headline bigger", "show dark mode")।
4. ডিজাইন ফাইনাল হলে কোডে নেওয়ার সময় মনে রাখবেন: **শুধু neobrutalism.dev এর ডিফল্ট কম্পোনেন্ট** ব্যবহার হবে — ডিজাইনে নতুন কোনো কম্পোনেন্ট এলে সেটাকে বিদ্যমান কম্পোনেন্ট দিয়ে কম্পোজ করুন।

> 📌 প্রম্পটে থাকা টেক্সট (নাম, বায়ো, প্রজেক্ট, সংখ্যা) **প্লেসহোল্ডার** — আসল সাইটে সব ড্যাশবোর্ড থেকে আসবে।
> 🎨 Master Brief-এর হেক্স কালারগুলো neobrutalism-এর "blue" প্যালেটের আনুমানিক মান। প্রম্পট দেওয়ার আগে neobrutalism.dev/styling থেকে আপনার বেছে নেওয়া প্যালেটের আসল মানগুলো (globals.css) বসিয়ে নিন, যাতে ডিজাইন আর কোড হুবহু মিলে।

---

## 00 — Master Design Brief (সবার আগে)

```text
Create a design system called "Rohan Neo-Brutal" for the personal portfolio of
Rohanul Haque Rohan (Bangla: রোহানুল হক রোহান), a MERN Stack Developer from Bangladesh.

STYLE: Neo-brutalism with a retro feel, exactly like the default look of the
neobrutalism.dev component library (shadcn/ui based, Tailwind v4):
- Flat, saturated background colors; no gradients, no glassmorphism, no blur.
- Thick solid black borders (2px) on every card, button, input and image.
- Hard offset drop shadows (4px 4px 0 0 black), no blur. On hover, buttons/cards
  translate by the shadow offset so the shadow "disappears" (pressed effect).
- Small border radius (about 5px), never pill-shaped except badges if needed.
- Bold, chunky sans-serif typography (e.g. Space Grotesk / Archivo). Headings very
  large and heavy (800–900), tight letter-spacing. Body 16–18px, weight 500.
  Bangla text fallback: Hind Siliguri.
- Retro details: sticker-like badges slightly rotated (-2° to 3°), a scrolling
  marquee strip, a subtle grid or dot pattern on page background, star/asterisk shapes
  as decorative accents, uppercase labels.

COLOR TOKENS (light):
- main: #88AAEE (blue, primary accent — the neobrutalism "blue" palette)
- main-foreground: #000000
- background: #DFE5F2 (page)
- secondary-background: #FFFFFF (cards)
- foreground: #000000, border: #000000, shadow: #000000
- extra accents allowed for stickers/charts only: yellow #FFDC58, pink #FF6B6B, green #A3E636
COLOR TOKENS (dark):
- background: #272933, secondary-background: #212121, foreground: #E6E6E6,
  border: #000000, shadow: #000000, main stays #88AAEE

SPACING & LAYOUT: 8px scale, max content width 1200px, section vertical padding
96px desktop / 64px mobile, generous gaps (24–32px) between cards.

COMPONENTS TO SHOW IN THE SYSTEM: Button (default, reverse, neutral, no-shadow, icon),
Badge, Card, Image Card, Input, Textarea, Select, Tabs, Accordion, Dialog, Sheet,
Navigation Menu, Marquee, Avatar, Tooltip, Toast, Toggle Group, Pagination,
Data Table, Sidebar, Chart, Progress, Switch, Skeleton, Empty state.

ACCESSIBILITY: text contrast AA, visible focus ring (2px black outline + offset),
hit targets ≥ 44px. Responsive: 360px mobile, 768px tablet, 1280px desktop.

Show: color swatches, type scale, buttons in all states (default/hover/active/
disabled/focus), card variations, form elements, and light vs dark side by side.
```

---

## 🌐 PUBLIC SITE

### 01 — Global Shell: Navbar + Footer

```text
Use the Rohan Neo-Brutal design system. Design the global Navbar and Footer.

NAVBAR (sticky, 72px tall, secondary-background with 2px bottom border):
- Left: square logo block (black border, main color fill) with monogram "RHR",
  next to it "Rohanul Haque Rohan" in bold.
- Center: Navigation Menu links — Home, About, Projects, Blog, Videos, Contact.
  Active link has main-color background + border + shadow like a button.
- Right: dark/light Toggle (sun/moon icon button) and a "Hire Me" Button (main color).
- Small "Available for work" Badge with a green dot can sit next to the logo.
- Mobile (<768px): logo + hamburger icon button; menu opens in a Sheet from the right
  with big stacked links, socials row and the Hire Me button at the bottom.

FOOTER (black border top, main-color band):
- Top: a full-width Marquee strip, black background, white uppercase text:
  "MERN STACK ✱ NEXT.JS ✱ NODE.JS ✱ MONGODB ✱ OPEN TO WORK ✱".
- 3 columns: (1) name + one-line bio + "রোহানুল হক রোহান";
  (2) Quick links; (3) Social icon buttons (Facebook, LinkedIn, Instagram, GitHub, YouTube)
  with Tooltips, plus email.
- Bottom row: "© 2026 Rohanul Haque Rohan. Built with Next.js & a lot of black borders."
  and a "Back to top ↑" neutral button.
Show desktop and mobile versions, light and dark.
```

### 02 — Home Page (full)

```text
Use the Rohan Neo-Brutal design system and the Navbar/Footer from before.
Design the full HOME page for Rohanul Haque Rohan, MERN Stack Developer, in this order.
Every section has a big uppercase section label sticker (rotated Badge) + heading.

1) HERO (id #home) — two columns on desktop:
   - Left: Badge "👋 Hello, I'm"; H1 "Rohanul Haque Rohan" (huge, 72–96px);
     a line in Bangla "রোহানুল হক রোহান"; role line with rotating words
     "MERN Stack Developer / Next.js Developer / Problem Solver";
     2-line intro; two Buttons: "Download CV" (main) and "Contact Me" (neutral).
   - Right: Image Card with portrait photo, slightly rotated 2°, with floating
     sticker badges around it ("3+ Years", "Bangladesh 🇧🇩", "⭐ Open to work").
   - Below: Marquee of tech logos/names (React, Next.js, Node.js, Express, MongoDB,
     TypeScript, Tailwind, Git).
2) COUNTER (#stats) — row of 4 Cards with huge numbers: "3+ Years Experience",
   "40+ Projects", "25+ Happy Clients", "120+ Blog Posts". Each card a different
   accent background (main, yellow, pink, green).
3) ABOUT (#about) — left Image Card; right Card with heading "About Me", 2 short
   paragraphs, a Tabs block (Bio / Personal Info / Interests), Personal Info as a
   label–value list (Name, Location: Dhaka, Email, Freelance: Available), and
   "Download CV" Button.
4) SKILLS (#skills) — Tabs: Frontend / Backend / Database / Tools. Each tab shows a
   grid of chunky skill tiles (icon + name), Badge-like, with hover lift.
5) EDUCATION & EXPERIENCE (#journey) — Tabs with two vertical timelines. Each item is
   a Card: date Badge ("2023 — Present"), role/degree, organization, short description,
   expandable Accordion "Key highlights".
6) PROJECTS (#projects) — Toggle Group filter (All / Full Stack / Frontend / Backend);
   3-column grid of project Cards: cover Image Card, title, 2-line summary, tech Badges,
   two small Buttons "Live" and "GitHub", a "Featured" sticker on featured ones.
   "View all projects →" button at the end.
7) TEAM (#team) — 4 member Cards: Avatar (square with border), name, role, social icon
   buttons; hover shows a Hover Card with short bio.
8) BLOG (#blog) — heading "Latest Writings"; 3 blog Cards: cover, source Badge
   ("LinkedIn" / "Facebook" / "Original"), date, title, excerpt, "Read more →".
   "Read all posts" button.
9) VIDEOS (#videos) — heading "Watch & Learn"; 4 video thumbnails as Image Cards with a
   big square play button in the center and a platform Badge (Facebook / Instagram /
   LinkedIn / YouTube); clicking opens a Dialog with the video player.
10) CONTACT (#contact) — two columns: left Card with "Let's build something" heading,
   email, phone, location, social buttons; right form Card: Name, Email, Subject (Select:
   Project / Job / Collaboration / Other), Message (Textarea), Send Button. Show success
   Toast state too.
Then the Footer.
Provide desktop (1280px) and mobile (375px) versions. Keep it bold, playful and
readable — recruiters should understand who he is within 5 seconds.
```

### 03 — About Page

```text
Use the Rohan Neo-Brutal design system with the global Navbar/Footer.
Design the ABOUT page (/about):
- Page header band (main color, black bottom border): Breadcrumb "Home / About",
  H1 "About Rohanul Haque Rohan", Bangla subtitle "রোহানুল হক রোহান সম্পর্কে".
- Story section: large portrait Image Card + long-form bio (3–4 paragraphs) with a
  pull quote in a yellow Card.
- "Quick facts" grid of small Cards (Location, Experience, Languages: Bangla/English,
  Focus: MERN & Next.js, Freelance status).
- Skills section (same tiles as home, all categories expanded).
- Education & Experience timelines side by side on desktop (stacked on mobile).
- Team section.
- CTA band at the bottom: "Have a project in mind?" + "Contact Me" button.
Desktop + mobile.
```

### 04 — Projects List + Project Detail

```text
Use the Rohan Neo-Brutal design system.
PAGE A — /projects:
- Header band with H1 "Projects" and a count Badge ("42 projects").
- Toolbar: search Input, Toggle Group (All / Full Stack / Frontend / Backend / Other),
  Select for sort (Newest / Featured).
- Grid of project Cards (3 cols desktop, 1 col mobile) as on the home page.
- Pagination at the bottom. Also show the Empty state ("No projects match this filter")
  and Skeleton loading state.
PAGE B — /projects/[slug]:
- Breadcrumb, big title, summary, tech Badges, Buttons "Live Demo" and "Source Code".
- Carousel gallery of screenshots in bordered frames.
- Two-column body: left = Markdown content (Problem, Solution, Features list, Challenges);
  right = sticky info Card (Role, Duration, Category, Stack, Links).
- "More projects" row of 3 cards at the end.
Desktop + mobile.
```

### 05 — Blog List + Blog Detail

```text
Use the Rohan Neo-Brutal design system.
PAGE A — /blog:
- Header band: H1 "Blog", subtitle "Notes on web development, career and learning —
  from LinkedIn, Facebook and originals."
- Toolbar: search Input with icon, Toggle Group for source (All / LinkedIn / Facebook /
  Original), horizontal scrollable tag Badges (react, nextjs, career, mongodb...).
- Featured post: one wide Card (image left, text right) with a "Featured" sticker.
- Grid of post Cards: cover (optional — when missing, show a colored block with the
  first letter of the title in huge type), source Badge, date, reading time, title,
  excerpt. Bangla titles must look good too (use Hind Siliguri for Bangla).
- Pagination, Empty and Skeleton states.
PAGE B — /blog/[slug]:
- Breadcrumb, source Badge + date + reading time, H1 title, author row (Avatar +
  "Rohanul Haque Rohan").
- Cover image in bordered frame.
- Article body max-width 720px, comfortable typography: headings, lists, quotes as yellow
  Cards, code blocks in black boxes with white text.
- An info Card "Originally posted on LinkedIn → View original" with platform icon.
- Sidebar on desktop: Table of contents in a Scroll Area, Share buttons.
- Bottom: tags, "Related posts" 3 cards, newsletter-style CTA "Follow me on LinkedIn".
Desktop + mobile.
```

### 06 — Videos Page

```text
Use the Rohan Neo-Brutal design system.
Design /videos:
- Header band: H1 "Videos", subtitle "Tutorials, talks and reels."
- Toggle Group filter: All / Facebook / Instagram / LinkedIn / YouTube.
- Grid of video cards: 16:9 thumbnail (reels show 9:16 thumbnails in a separate
  "Reels" row with a horizontal Carousel), square black play button in the center,
  duration Badge bottom-right, platform Badge top-left, title and date below.
- Clicking opens a Dialog: video player area (16:9 or 9:16), title, description,
  "Watch on Facebook" button.
- Pagination, Empty state ("No videos yet") and Skeleton.
Desktop + mobile.
```

### 07 — Contact Page + 404

```text
Use the Rohan Neo-Brutal design system.
PAGE A — /contact:
- Header band: H1 "Contact Me", subtitle in English + Bangla "চলুন কথা বলি".
- Left: three info Cards (Email, Phone/WhatsApp, Location) + social buttons + a
  "Usually replies within 24 hours" Badge.
- Right: form Card — Name, Email, Subject Select, Budget Select (optional),
  Message Textarea with character counter, Send Button with loading Spinner state.
- Show states: field validation errors (red text + pink border), success Toast,
  error Alert.
PAGE B — 404:
- Huge "404" in black outline type, a tilted sticker "Page not found ✱",
  short text, Buttons "Go Home" and "Read the Blog". Fun but clean.
Desktop + mobile.
```

---

## 🛠️ DASHBOARD (Admin)

### 10 — Login

```text
Use the Rohan Neo-Brutal design system.
Design the admin LOGIN screen (/dashboard/login):
- Centered Card on a dotted-pattern background, logo block "RHR" on top,
  heading "Dashboard Login".
- Email Input, Password Input with show/hide icon button, "Login" Button full width.
- Error Alert state ("Invalid email or password"), loading state with Spinner.
- Small footer text "Private area — Rohanul Haque Rohan".
Desktop + mobile.
```

### 11 — Dashboard Shell + Overview

```text
Use the Rohan Neo-Brutal design system.
Design the admin dashboard SHELL and OVERVIEW page.
SHELL:
- Left Sidebar (collapsible to icons): logo; groups —
  "Content": Overview, Content Inbox (with red count Badge "12"), Import, Blog Posts,
  Videos, Projects; "Site": Sections (expandable: Hero, Counter, About, Skills,
  Education & Experience, Team, Contact), Media, Messages (unread Badge);
  "System": Settings. Bottom: admin Avatar + name + Dropdown Menu (Profile, View site,
  Logout).
- Top bar: Breadcrumb, Command search trigger showing "Search…  ⌘K" with Kbd,
  theme Toggle, "View Site ↗" Button.
OVERVIEW content:
- Row of 4 KPI Cards: Pending in Inbox, Published Posts, Approved Videos, Unread Messages.
- Chart Card: "Content published per month" bar chart (last 12 months, posts vs videos).
- "Sources" Card: Facebook (Connected • last sync 2h ago • token expires in 41 days),
  Instagram (Not connected — needs Creator account), LinkedIn (Manual / Archive import
  only) — each with status Badge and action Button.
- "Latest messages" list with Items (name, subject, time, unread dot).
- "Quick actions": Import a link, Write a post, Add a project.
Desktop + a tablet view with collapsed sidebar.
```

### 12 — Content Inbox ⭐ (most important screen)

```text
Use the Rohan Neo-Brutal design system and the dashboard shell.
Design the CONTENT INBOX where imported social posts and videos wait for approval.
- Header: title "Content Inbox", subtitle "Nothing goes live until you approve it."
- Tabs: Pending (12) / Approved / Rejected / All.
- Filters row: Toggle Group (All / Posts / Videos), platform Toggle Group
  (Facebook / LinkedIn / Instagram), "AI suggestion" Select (All / Suggested publish /
  Suggested skip), search Input.
- Data Table with row checkboxes. Columns: thumbnail, title + 1-line excerpt,
  platform Badge, type Badge (Post/Video), original date, AI suggestion Badge
  ("Publish 0.92" green / "Skip 0.18" gray) with Tooltip showing the reason,
  language Badge (EN/BN), actions (✓ Approve, ✕ Reject, Edit).
- When rows are selected: a sticky bulk action bar "3 selected — Approve all /
  Reject all / Clear".
- Clicking a row opens a right-side Sheet "Review item":
  top = preview exactly as it will appear on the site (blog card or video card);
  middle = editable form: Title, Slug, Excerpt, Tags (Combobox chips), Body
  (Markdown Textarea), Cover image picker, "Featured" Switch, SEO collapsible;
  bottom = "Original post" Card with platform link and the raw text in a Scroll Area;
  footer buttons: Reject (neutral), Save draft, Approve & Publish (main).
- A "sensitive content" warning Alert when AI flagged it.
- Empty state: "Inbox zero 🎉 — import something new" with Import button.
Desktop layout.
```

### 13 — Import Center

```text
Use the Rohan Neo-Brutal design system and the dashboard shell.
Design the IMPORT page with Tabs: "Paste Link", "Upload Archive", "Connected Sources".
TAB 1 Paste Link:
- Input Group: URL field + "Import" Button. Helper text listing supported URLs.
- Optional Textarea "Paste the post text (needed if the post can't be read automatically)".
- Radio: Treat as Auto / Blog post / Video.
- After import: result Card showing AI result preview and "Open in Inbox" button;
  error Alert state "Couldn't read this post — paste the text above".
TAB 2 Upload Archive:
- Three platform Cards (Facebook, Instagram, LinkedIn), each with numbered mini-steps
  "How to download your data" in an Accordion, and an Attachment dropzone for the ZIP.
- Import job progress: Progress bar, counters (Found 342 • New 298 • Duplicates 40 •
  Failed 4), and a scrollable log.
- "Recent import jobs" Table.
TAB 3 Connected Sources:
- Facebook Card: Connected as "Rohanul Haque Rohan", token expiry Progress (41 of 60
  days left), Auto-sync Switch, "Sync now" and "Reconnect" Buttons, last sync time.
- Instagram Card: "Requires a Creator or Business account" warning Alert + "Connect"
  Button (disabled state shown).
- LinkedIn Card: info Alert "LinkedIn doesn't allow reading personal posts via API —
  use Paste Link, Archive, or the Bookmarklet", with a draggable "Send to Portfolio"
  bookmarklet button and Copy key button.
Desktop layout.
```

### 14 — Blog Post Editor

```text
Use the Rohan Neo-Brutal design system and the dashboard shell.
Design the BLOG POST list and EDITOR.
LIST (/dashboard/blog): Data Table — title, status Badge (Approved/Draft/Pending/Rejected),
source Badge, tags, date, views, actions Dropdown (Edit, View, Duplicate, Delete with
Alert Dialog). "New Post" Button top-right. Filters: status Tabs, source Toggle Group.
EDITOR (/dashboard/blog/new):
- Top bar: back link, title Input (big), status Select, "Save draft" and "Publish" Buttons.
- Main area: Resizable split view — left Markdown Textarea with a small toolbar
  (H2, bold, italic, link, code, list, image), right live preview styled like the public
  article.
- Right settings panel (Card stack): Slug, Excerpt (with 160-char counter), Tags
  Combobox, Cover image (Attachment + preview), Publish date (Date Picker), Featured
  Switch, Collapsible "SEO" (SEO title, description, Google preview snippet mock),
  "Original source" fields (platform, URL) for imported posts.
Desktop layout.
```

### 15 — Videos & Projects Managers

```text
Use the Rohan Neo-Brutal design system and the dashboard shell.
SCREEN A — Videos (/dashboard/videos):
- Toggle between Grid view (Image Cards with status Badge and quick actions) and
  Table view (Data Table).
- "Add Video" Button opens a Dialog: URL Input (auto-detects platform and shows a
  live embed preview), Title, Description, Tags, Thumbnail override, Status Select.
SCREEN B — Projects (/dashboard/projects):
- Data Table with drag handle column for ordering, cover thumbnail, title, category,
  featured Switch, status Badge, actions.
- Project form page: two columns — left: Title, Slug, Summary, Description (Markdown
  with preview Tabs), Tech stack Combobox chips, Category Select; right: Cover image,
  Gallery (Attachment multi upload with reorderable thumbnails), Live URL, Repo URL,
  Role, Duration, Featured Switch, Status Select, SEO Collapsible. Sticky save bar.
Desktop layout.
```

### 16 — Section Editors

```text
Use the Rohan Neo-Brutal design system and the dashboard shell.
Design the "Sections" editor pages. Each page = form on the left (60%) and a live
mini-preview Card of that homepage section on the right (40%).
- HERO: greeting, name, Bangla name, rotating roles (tag input), intro Textarea,
  photo upload, primary/secondary CTA (label + link), tech marquee items (tag input).
- COUNTER: Table of counters (label, value, suffix, auto-source Select: none / posts /
  videos / projects, visible Switch) with "Add counter" Dialog and drag ordering.
- ABOUT: heading, bio (Markdown), photo, personal info key–value repeater, interests,
  CV upload (PDF Attachment).
- SKILLS: Tabs per category; each tab a Table (icon, name, level Slider optional,
  visible Switch, order) + "Add skill".
- EDUCATION & EXPERIENCE: Tabs; list of timeline Cards with Edit/Delete; Dialog form:
  title, organization, location, start/end Date Pickers with "Present" Checkbox,
  description, highlights repeater, logo.
- TEAM: grid of member Cards + Dialog form (photo, name, role, bio, socials).
Show the HERO and EDUCATION & EXPERIENCE editors in full; others as smaller frames.
```

### 17 — Messages, Media, Settings

```text
Use the Rohan Neo-Brutal design system and the dashboard shell.
SCREEN A — Messages: two-pane layout. Left: list of Items (name, subject, preview,
time, unread dot), Tabs All/Unread. Right: selected message Card with sender info,
full message, Buttons "Reply via email", "Mark unread", "Delete" (Alert Dialog).
SCREEN B — Media library: toolbar (upload Attachment, search, type filter), grid of
Image Cards with filename and size; right-click Context Menu (Copy URL, Edit alt text,
Delete); selected image detail Sheet.
SCREEN C — Settings with Tabs:
- General: site name, Bangla name, tagline, email, phone, city, avatar, resume,
  "Available for work" Switch.
- SEO: default title, title template, meta description with counter, keywords
  (tag input: "Rohanul Haque Rohan", "রোহানুল হক রোহান", "Rohan"...), alternate names,
  OG image, Google & Bing verification codes, and a Google search result preview.
- Socials: Facebook, LinkedIn, Instagram, GitHub, YouTube URL Inputs with icons.
- Sections: Table listing homepage sections with drag handle, visible Switch, and
  editable section title/subtitle.
- Account: change password, optional 2FA (Input OTP), bookmarklet import key
  (masked, Copy + Regenerate).
Desktop layout.
```

---

## ➕ Extra Prompts

### 20 — Dark Mode Pass
```text
Using the Rohan Neo-Brutal design system's dark tokens, show the Home page and the
Content Inbox in dark mode. Keep black borders and hard shadows; make sure the main blue,
yellow and pink accents still pass contrast, and images keep their black frames.
```

### 21 — Open Graph Image
```text
Design a 1200×630 Open Graph image in the Rohan Neo-Brutal style: main blue background,
dotted pattern, a white bordered card with hard shadow containing "ROHANUL HAQUE ROHAN"
in huge black type, "MERN Stack Developer" below, "রোহানুল হক রোহান" small, a rotated
yellow sticker "Portfolio ✱", and the domain at the bottom. Also a variant template for
blog posts: post title (up to 3 lines), source badge, and author name.
```

### 22 — Mobile Polish
```text
Take the Home page design and produce a careful 375px mobile version: sticky compact
navbar, hero stacked (photo first, smaller), counters as 2×2 grid, skills as horizontally
scrollable tabs, project/blog cards full width, contact form full width, thumb-friendly
44px buttons. Keep all borders and shadows; reduce shadow offset to 3px on mobile.
```
