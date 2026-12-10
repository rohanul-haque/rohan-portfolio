# UI Context — neobrutalism.dev + Rohan Neo-Brutal design system

The UI library is **[neobrutalism.dev](https://www.neobrutalism.dev/)**: shadcn/ui-based components (Base UI under the hood) for React + Tailwind v4. The Stitch screens were built from these components, so every screen is a **composition of library components**. Rule: **use the default library components as they are — no custom UI primitives for now.**

## 1. Install (DS-01 and DS-03 do this)
Run inside `client/`:
```bash
# new project: creates components.json, writes palette + tokens to globals.css, installs deps, adds Button
npx shadcn@latest init https://neobrutalism.dev/r/styling/blue.json

# add components (one or many)
npx shadcn@latest add https://neobrutalism.dev/r/button.json
npx shadcn@latest add https://neobrutalism.dev/r/card.json https://neobrutalism.dev/r/badge.json
```
Registry URL pattern: `https://neobrutalism.dev/r/<component>.json`. Components land in `src/components/ui/<component>.tsx`. If a component page has no CLI command, copy it manually from its docs page into `components/ui/` (some variants differ from plain shadcn).

## 2. Theme: override the library palette with the design-system values
After `init`, `globals.css` contains the library variables. Replace the values (keep the names) with the Rohan Neo-Brutal values from `reference/rohan-neo-brutal-design-system.md` (they match the neobrutalism "blue" palette closely; these exact values are what the Stitch screens use):

```css
:root {
  --background: #DFE5F2;            /* light page bg */
  --secondary-background: #FFFFFF;  /* cards, navbar, inputs */
  --foreground: #000000;
  --main: #88AAEE;                  /* periwinkle primary */
  --main-foreground: #000000;
  --border: #000000;
  --ring: #000000;
  --overlay: rgba(0,0,0,0.6);       /* modal backdrop (design: bg-black/60) */
  --shadow: 4px 4px 0px 0px var(--border);
  /* extra design tokens (not in the library palette) */
  --muted-foreground: #4A505E;
  --accent-yellow: #FFDC58;
  --accent-pink: #FF6B6B;
  --accent-green: #A3E636;
  --chart-1: #88AAEE; --chart-2: #FF6B6B; --chart-3: #FFDC58; --chart-4: #A3E636; --chart-5: #7A83FF;
}
.dark {
  --background: #272933;
  --secondary-background: #212121;
  --foreground: #E6E6E6;
  --main: #88AAEE;
  --main-foreground: #000000;
  --border: #000000;                /* borders & shadows stay black in dark mode */
  --ring: #FFFFFF;
  --shadow: 4px 4px 0px 0px var(--border);
  --muted-foreground: #A1A7B5;
}
@theme inline {
  /* library tokens are already mapped by init (color-main, color-background, color-secondary-background,
     color-foreground, color-main-foreground, color-border, color-ring, color-overlay, shadow-shadow,
     radius-base, spacing-boxShadowX/Y, font-weight-base/heading, animate-marquee). Add ours: */
  --color-muted-foreground: var(--muted-foreground);
  --color-accent-yellow: var(--accent-yellow);
  --color-accent-pink: var(--accent-pink);
  --color-accent-green: var(--accent-green);
  --radius-base: 5px;
  --font-weight-base: 500;
  --font-weight-heading: 800;
  --font-sans: var(--font-space-grotesk), sans-serif;
  --font-bangla: var(--font-hind-siliguri), sans-serif;
  --font-mono: var(--font-space-mono), monospace;
}
```
- Mobile shadow 3px: the design asks for 3px on mobile. Optional: set `--spacing-boxShadowX/Y` and `--shadow` to 3px inside `@media (max-width: 767px)`. Decided in DS-02.
- Dark mode: `next-themes` with `attribute="class"`. Add `@custom-variant dark (&:where(.dark, .dark *));` if init didn't.
- Dot-grid page background (design pattern) — one utility in `globals.css`:
  `.bg-dot-grid { background-image: radial-gradient(rgba(0,0,0,.14) 1.25px, transparent 1.25px); background-size: 24px 24px; }` and the dark version with `rgba(255,255,255,.12)`.
- `prose-brutal` styles for blog/project rich text (h2, h3, p, ul/ol, inline code, pre, blockquote, links) — adapt the `<style>` block in `reference/stitch/blog-detail.html` (DS-02).

### Stitch class → library token translation
| Stitch class | Use |
|---|---|
| `bg-light-background dark:bg-dark-background` | `bg-background` |
| `bg-light-secondary-background dark:bg-dark-secondary-background` | `bg-secondary-background` |
| `text-light-foreground dark:text-dark-foreground` | `text-foreground` |
| `text-light-muted dark:text-dark-muted` | `text-muted-foreground` |
| `brutal-shadow` | `shadow-shadow` |
| `rounded` (5px) | `rounded-base` |
| `brutal-press` hover | built into library `Button` default variant |
| `bg-main text-main-foreground` | same |
| `font-headline text-headline-lg` | `font-heading text-4xl md:text-[40px] tracking-tight` |

## 3. Fonts
`next/font/google` in `app/layout.tsx`: **Space Grotesk** (500, 700, 800, 900), **Hind Siliguri** (500, 700; subsets `bengali`, `latin`), **Space Mono** (400, 700). Expose variables `--font-space-grotesk`, `--font-hind-siliguri`, `--font-space-mono`. Bangla text: `<span lang="bn" className="font-bangla">`.

## 4. Which component for what
Install only what the current feature needs. Mapping from the Stitch screens:

| Need in the design | neobrutalism.dev component |
|---|---|
| Buttons (Hire Me, Download CV, Save, Live, GitHub) | `button` (variants: default, noShadow, neutral, reverse; sizes xs/sm/default/lg, icon sizes) |
| Cards (project, blog, team, KPI, editor cards) | `card` (+ `image-card` for image-top cards) |
| Sticker labels, status pills, source badges, "Featured ✱" | `badge` |
| Navbar links | `navigation-menu` (desktop) |
| Mobile menu drawer, admin sidebar on mobile | `sheet` |
| Admin sidebar | `sidebar` |
| Admin breadcrumb, About breadcrumb | `breadcrumb` |
| Theme toggle, profile menu | `button` (icon) + `dropdown-menu` |
| Tech marquee | `marquee` |
| Avatar / initials fallback | `avatar` |
| Key highlights expander | `accordion` (or `collapsible`) |
| Filter tabs (All / Full Stack …) | `tabs` (admin) · on public pages render tab-styled `Link`s with `button`/`badge` variants so filters stay server-side links |
| Search inputs with icon | `input-group` / `input` |
| Forms | `form` / `field`, `label`, `input`, `textarea`, `select` or `native-select`, `checkbox`, `switch`, `radio-group` |
| Date (blog publish date) | `date-picker` (`calendar` + `popover`) |
| Tables (projects, blog, messages) | `table` / `data-table` |
| Add/Edit modals | `dialog` |
| Delete confirm, Reset Defaults | `alert-dialog` |
| Login error, form error banners | `alert` |
| Toast "Message sent!" | `toast` (sonner-based) |
| Loading states | `skeleton`, `spinner` |
| Empty states ("No projects match this filter") | `empty` |
| Pagination | `pagination` (render as links) |
| Overview charts | `chart` (Recharts) |
| Upload progress | `progress` |
| Tooltips on icon buttons | `tooltip` |
| Video player modal | `dialog` |
| Scrollable inbox list | `scroll-area` |
| Keyboard hints | `kbd` |

## 5. Things the library doesn't provide (allowed third-party, styled with tokens)
- Rich-text editor → **Tiptap** (FD-15); toolbar built from library `toggle-group` / `button` / `tooltip` / `popover`. Output HTML is sanitised on the server and shown with `.prose-brutal`.
- Drag & drop reorder → **@dnd-kit** (rows are library `table` rows / `card`s).
- Icons → **lucide-react** (shadcn default).
These are not custom UI primitives; they're behaviour libraries wrapped in library components.

## 6. Rules
- Never edit `components/ui/*` to change look. If a variant is missing, ask before adding one.
- No gradients, blur, glassmorphism, soft shadows, gray hairline borders.
- Every interactive element ≥ 44px hit area, visible focus ring.
- Respect `prefers-reduced-motion` (marquee + press animations).

## 7. Design rules (from the design-system md — follow strictly)
- 2px solid black borders on every card, button, input, badge, avatar, image frame (library default).
- Hard offset shadow 4px (3px on mobile), zero blur; buttons/cards press into the shadow on hover (library default).
- Radius 5px (`rounded-base`); `rounded-full` only for dots/pill badges/back-to-top.
- Retro details via composition only: rotated sticker `Badge` (`rotate-[-2deg]`…`rotate-[3deg]`), uppercase section labels with `✱`, `Marquee` strips, dot-grid background, big heavy headings (800–900, tight tracking).
- Layout: max width 1200px, 8px spacing scale, section padding 96px desktop / 64px mobile, 24–32px card gaps, 12/8/4 column grid at 1280/768/360.
- Typography scale: display-lg 72/76 900 (mobile 32/36), display-md 56/60 800 (28/32), headline-lg 40/46 800 (26/32), headline-md 28/34 800, headline-sm 22/28 700, body-lg 18/28 500, body-md 16/24 500, label-lg 14/20 700, label-sm 12/16 700, bangla-lg 24/34 700, bangla-md 16/26 500, mono 14/20.
- Motion: press 100ms ease-out; surface enter 200ms cubic-bezier(0.2,0,0,1); marquee linear; respect `prefers-reduced-motion`.
- Dark mode surfaces `#272933` / `#212121`; borders and shadows stay `#000`.
- Voice: confident, direct, verb-led button labels ("Download CV", "Approve & Publish", "View Live Demo"), never "Submit"/"OK". Title Case for nav/buttons/headings, UPPERCASE for sticker labels.
- Bangla: `lang="bn"` + `font-bangla` (Hind Siliguri) on Bangla strings; detect with `/[ঀ-৿]/`.

## 8. Composition patterns (not new UI primitives — just arrangements of library components)
| Pattern | Made of | Where |
|---|---|---|
| `SectionHeading` | rotated `Badge` label ("SELECTED WORK ✱") + `h2` + optional subtitle/action `Button` | every home section |
| `PageHeader` band | `bg-main` strip + `Breadcrumb` + `h1` + subtitle + count `Badge` | About, Projects, Blog, Videos, Contact |
| `StickerBadge` | `Badge` + rotate class | hero floating stickers, "Featured ✱" |
| `CardGrid` | CSS grid of library `Card`/`Image Card` | lists |
| `EmptyState` | library `empty` + `Button` | lists |
| `DashboardPageHeader` | `h1` + status `Badge` + description + actions (`Switch` "Show Section", `Button`s) | every dashboard editor |
Put these in `components/site/` or `components/dashboard/`; they must only use `components/ui/*` inside.

## 9. Stitch → code note
Stitch HTML in `reference/stitch/` hand-wrote markup that imitates the library. When implementing, replace that markup with the real library component that produces the same look (see the table in §4), keep the section structure, copy, spacing and order.
