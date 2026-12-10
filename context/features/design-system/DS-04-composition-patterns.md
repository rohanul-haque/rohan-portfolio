# DS-04 — Shared composition patterns (site + dashboard)

**Layer:** Design system (client) · **Phase:** 1 · **Depends on:** DS-02, DS-03
**Reference:** `ui-context.md` §8 · Stitch: section labels in `home.html`, page header in `projects.html`, page header in `admin-projects.html`

## Goal
Small reusable arrangements of library components so every page/section uses the same structure. They contain **only** `components/ui/*` + layout classes.

## Files
- `client/src/components/site/section-heading.tsx`
- `client/src/components/site/page-header.tsx`
- `client/src/components/site/sticker-badge.tsx`
- `client/src/components/site/section-container.tsx`
- `client/src/components/site/empty-state.tsx`
- `client/src/components/dashboard/dashboard-page-header.tsx`

## Spec
| Component | Props | Built from |
|---|---|---|
| `SectionContainer` | `id`, `children`, `className?` | `<section>` with `max-w-[1200px] mx-auto px-4 py-16 md:py-24 scroll-mt-20` |
| `SectionHeading` | `label` ("SELECTED WORK ✱"), `title`, `subtitle?`, `action?` | rotated `Badge` + `h2` + optional `Button` |
| `StickerBadge` | `children`, `rotate?: -2|-1|1|2|3`, `color?: main|yellow|pink|green` | `Badge` + rotate + bg token |
| `PageHeader` | `title`, `subtitle?`, `breadcrumb?`, `count?`, `backHref?` | `bg-main` band, `Breadcrumb`, `h1`, count `Badge`, back `Button` link |
| `EmptyState` | `icon`, `title`, `description`, `action?` | library `empty` + `Button` |
| `DashboardPageHeader` | `title`, `description`, `badge?`, `actions?` | `h1` + status `Badge` + text + right-aligned action slot |

## Tasks
- [ ] **1.** Build `SectionContainer` and `SectionHeading`.
- [ ] **2.** Build `StickerBadge` (colour + rotation map).
- [ ] **3.** Build `PageHeader` (breadcrumb optional, count badge optional).
- [ ] **4.** Build `EmptyState` and `DashboardPageHeader`.
- [ ] **5.** Show them on the UI-kit page.

## Acceptance
- Patterns match the label/heading/header look in the referenced Stitch screens, light + dark.
- No hex colours or custom borders/shadows in these files.

## When done
Tick the tasks above, set this feature to ✅ in `context/progress-tracker.md`, and reply with changed files + how to test.
