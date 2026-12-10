---
name: "Rohan Neo-Brutal"
description: "Retro-tinted neo-brutalist design system for Rohanul Haque Rohan's MERN Stack Developer portfolio, modeled after neobrutalism.dev with thick 2px black borders, 4px hard offset shadows, saturated flat colors, and Space Grotesk + Hind Siliguri typography."
---

## Overview

**Rohan Neo-Brutal** is a high-contrast, tactile neo-brutalist design system with a playful retro edge, crafted for the personal portfolio and content-curation dashboard of **Rohanul Haque Rohan (রোহানুল হক রোহান)**, a MERN Stack Developer from Bangladesh.

- **Brand Personality:** Direct, energetic, craft-obsessed, approachable, and unapologetically bold.
- **Target Audience:** Tech recruiters, engineering leads, freelance clients, and fellow developers exploring tutorials and open-source work.
- **Design Style:** Neo-Brutalism (neobrutalism.dev / shadcn/ui Tailwind v4 aesthetic) — flat saturated colors, zero gradients, zero glassmorphism, zero blur, crisp 2px solid `#000000` borders, hard 4px offset drop shadows (`4px 4px 0 0 #000000`), and mechanical press-on-hover interactions (`translate(4px, 4px)` with shadow collapsing to `0`).
- **Do's and Don'ts:**
  - **Do** use 2px solid `#000000` borders on every card, button, input, badge, avatar, and image frame.
  - **Do** use hard offset shadows (`4px 4px 0 0 #000000` on desktop, `3px 3px 0 0 #000000` on mobile) with zero blur.
  - **Do** pair interactive buttons and cards with a hover press effect (`hover:translate-x-[4px] hover:translate-y-[4px] hover:shadow-none`).
  - **Do** use `5px` border radius (`rounded`) on cards, buttons, and inputs; reserve `rounded-full` only for status dots or optional pill badges.
  - **Do** use subtle dot/grid background patterns, slightly rotated (`-2deg` to `3deg`) sticker badges, uppercase section labels, and decorative star/asterisk (`✱`) accents.
  - **Don't** use gradients, `backdrop-blur`, glassmorphism, soft/diffused shadows, or hairline gray borders.
  - **Don't** use pure `#000000` as a dark-mode surface; use `#272933` and `#212121` while keeping `#000000` for borders and hard shadows.

## Colors

The palette pairs a crisp periwinkle-blue primary accent (`#88AAEE`) with cool slate-blue paper (`#DFE5F2`) and pure white cards (`#FFFFFF`) in light mode, and deep charcoal surfaces (`#272933` / `#212121`) in dark mode. Extra saturated accents (`#FFDC58` yellow, `#FF6B6B` pink, `#A3E636` green) are reserved for sticker badges, stat counters, status indicators, and charts.

```yaml
colors:
  main: "#88AAEE"
  main-foreground: "#000000"
  border: "#000000"
  shadow: "#000000"
  accent-yellow: "#FFDC58"
  on-accent-yellow: "#000000"
  accent-pink: "#FF6B6B"
  on-accent-pink: "#000000"
  accent-green: "#A3E636"
  on-accent-green: "#000000"
  error: "#FF6B6B"
  on-error: "#000000"
  success: "#A3E636"
  on-success: "#000000"
  warning: "#FFDC58"
  on-warning: "#000000"
  light:
    background: "#DFE5F2"
    on-background: "#000000"
    secondary-background: "#FFFFFF"
    on-secondary-background: "#000000"
    foreground: "#000000"
    muted: "#4A505E"
  dark:
    background: "#272933"
    on-background: "#E6E6E6"
    secondary-background: "#212121"
    on-secondary-background: "#E6E6E6"
    foreground: "#E6E6E6"
    muted: "#A1A7B5"
```

## Typography

Chunky geometric sans-serif **Space Grotesk** drives all English headings and UI copy, paired with **Hind Siliguri** for crisp Bangla (`রোহানুল হক রোহান`) rendering and **Space Mono** for technical metadata, code snippets, and keyboard shortcuts. Headings use heavy weights (`800–900`) and tight negative tracking; body text uses `16px–18px` at weight `500`.

```yaml
typography:
  display-lg:
    fontFamily: "Space Grotesk"
    fontSize: 72px
    fontWeight: 900
    lineHeight: 76px
    letterSpacing: -2px
  display-lg-mobile:
    fontFamily: "Space Grotesk"
    fontSize: 32px
    fontWeight: 900
    lineHeight: 36px
    letterSpacing: -1px
  display-md:
    fontFamily: "Space Grotesk"
    fontSize: 56px
    fontWeight: 800
    lineHeight: 60px
    letterSpacing: -1.5px
  display-md-mobile:
    fontFamily: "Space Grotesk"
    fontSize: 28px
    fontWeight: 800
    lineHeight: 32px
    letterSpacing: -0.5px
  headline-lg:
    fontFamily: "Space Grotesk"
    fontSize: 40px
    fontWeight: 800
    lineHeight: 46px
    letterSpacing: -1px
  headline-lg-mobile:
    fontFamily: "Space Grotesk"
    fontSize: 26px
    fontWeight: 800
    lineHeight: 32px
    letterSpacing: -0.5px
  headline-md:
    fontFamily: "Space Grotesk"
    fontSize: 28px
    fontWeight: 800
    lineHeight: 34px
    letterSpacing: -0.5px
  headline-sm:
    fontFamily: "Space Grotesk"
    fontSize: 22px
    fontWeight: 700
    lineHeight: 28px
    letterSpacing: -0.25px
  body-lg:
    fontFamily: "Space Grotesk"
    fontSize: 18px
    fontWeight: 500
    lineHeight: 28px
    letterSpacing: 0px
  body-md:
    fontFamily: "Space Grotesk"
    fontSize: 16px
    fontWeight: 500
    lineHeight: 24px
    letterSpacing: 0px
  label-lg:
    fontFamily: "Space Grotesk"
    fontSize: 14px
    fontWeight: 700
    lineHeight: 20px
    letterSpacing: 0.25px
  label-sm:
    fontFamily: "Space Grotesk"
    fontSize: 12px
    fontWeight: 700
    lineHeight: 16px
    letterSpacing: 0.5px
  bangla-lg:
    fontFamily: "Hind Siliguri"
    fontSize: 24px
    fontWeight: 700
    lineHeight: 34px
    letterSpacing: 0px
  bangla-md:
    fontFamily: "Hind Siliguri"
    fontSize: 16px
    fontWeight: 500
    lineHeight: 26px
    letterSpacing: 0px
  mono-md:
    fontFamily: "Space Mono"
    fontSize: 14px
    fontWeight: 400
    lineHeight: 20px
    letterSpacing: 0px
```

## Layout & Spacing

A **Fixed-Max-Width Grid** (`max-w-[1200px]`, 12 columns on desktop `1280px`, 8 columns on tablet `768px`, 4 columns on mobile `360px–375px`) built on a strict **8px spacing scale** (4px half-step for micro-spacing). Section vertical padding is `96px` on desktop and `64px` on mobile, with `24px–32px` gaps between cards. All interactive hit targets are at least `44px` tall/wide.

```yaml
spacing:
  gutter-xs: 4px
  gutter-sm: 8px
  gutter-md: 16px
  gutter-lg: 24px
  gutter-xl: 32px
  section-mobile: 64px
  section-desktop: 96px
```

## Elevation & Depth

Depth is strictly **graphic and planar** — never blurred or translucent. Every elevated surface sits behind a `2px solid #000000` border and casts a solid `4px 4px 0 0 #000000` drop shadow (`3px 3px 0 0 #000000` on mobile). Interactive elements physically depress into their shadow on hover/active, and focus states render a crisp `2px solid #000000` outline with a `2px` offset.

## Shapes

Sharp-ish, mechanical corners (`5px` default radius) keep components looking like printed stickers and blocks rather than soft bubbles. Badges and status dots may use `9999px` when pill-shaped, while cards, buttons, inputs, and image frames stay at `5px`.

```yaml
rounded:
  none: 0px
  sm: 3px
  DEFAULT: 5px
  md: 5px
  lg: 8px
  full: 9999px
```

## Motion & Micro-interaction

Interactions are snappy and mechanical (`100ms` ease-out) to mimic physical switches and stamps. Marquee strips scroll continuously at a steady linear pace, and all animations respect `prefers-reduced-motion`.

```yaml
motion:
  press:
    duration: 100ms
    delay: 0ms
    timingFunction: ease-out
  surface-enter:
    duration: 200ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
```

## Voice & Content Strategy

- **Tone of Voice:** Confident, clear, and human. Avoid buzzwords ("synergy", "reimagine"); speak directly about building MERN apps, solving problems, and shipping code.
- **Capitalisation:** Title Case for primary navigation, buttons, and section headings; uppercase tracking-wide for rotated sticker labels (`LATEST WRITINGS`, `FEATURED`, `OPEN TO WORK`).
- **Bilingual Support:** Natural integration of Bangla (`রোহানুল হক রোহান`, `চলুন কথা বলি`) using Hind Siliguri alongside English Space Grotesk.
- **Action Labels:** Specific verb-led labels (`Download CV`, `Approve & Publish`, `View Live Demo`) rather than generic `Submit` or `OK`.

## Components

Component implementations live as individual HTML sticker sheet files in
`components/`. Each file contains the canonical, styled HTML components with
`<!-- COMPONENT: name -->` comment markers. Read each file before use.

- **Badge** → `@components/badge.html` — `badge-numeric`, `badge-dot`
- **Button** → `@components/button.html` — `button-primary`, `button-icon`, `button-with-icon`
- **Card** → `@components/card.html` — `card-elevated`, `card-action`, `card-interactive`, `card-interactive-2`
- **Input Field** → `@components/input-field.html` — `input-field-text`, `input-field-icon`
- **Table** → `@components/table.html` — `table-standard`, `table-interactive`, `table-selectable`
- **Tabs** → `@components/tabs.html` — `tabs-horizontal`, `tabs-with-icon`

## Shared App Shells & Pattern Rules

- **Public Navbar:** Sticky `72px` header (`bg-light-secondary-background dark:bg-dark-secondary-background border-b-2 border-border`) with left avatar + `"Rohan"` brand mark, center 6-item primary navigation (`Home`, `About`, `Projects`, `Blog`, `Videos`, `Contact`), and right theme toggle + `"Hire Me"` CTA.
- **Global Footer (No Marquee):** `bg-main text-main-foreground border-t-2 border-border` 3-column grid (left logo + bio, center Quick Links, right Connect social icon buttons for Facebook, LinkedIn, Instagram, GitHub, YouTube + email), plus bottom bar with centered copyright and a `44x44px` `rounded-full` back-to-top button on the right.
- **RHR Admin App Shell:** Persistent `w-64` left sidebar (`RHR` mark + `RHR Admin` / `Portfolio CMS`, 9 locked menu items: `Overview`, `Hero & About`, `Experience & Education`, `Projects`, `Core Team`, `Blog Posts`, `Watch & Learn`, `Contact & Messages` with unread badge, `Site Settings & Footer`, plus bottom admin profile + logout) and `72px` top header bar (`RHR Admin / <Page>` breadcrumb, `#theme-toggle`, `View Live Site`, and `Rohan Admin` profile pill).
- **Detail Pages (`ProjectDetail`, `BlogDetail`):** Image-only neo-brutalist card framing for hero screenshots/covers; unboxed rich-text HTML bodies (`prose-brutal` headings, lists, blockquotes, inline/block code, callouts) directly on the dotted canvas; social share buttons (Facebook, Instagram, LinkedIn); and 3-column related item cards.
- **Admin Modals & States:** Centered neo-brutalist dialog (`border-2 border-border rounded brutal-shadow`) over a `bg-black/60` dimmed backdrop of the clean base page, paired with explicit hover/active press states, disabled states, empty states, and skeleton loading states.

