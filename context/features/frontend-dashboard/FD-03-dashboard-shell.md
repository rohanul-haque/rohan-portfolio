# FD-03 — Dashboard shell: sidebar + top bar

**Layer:** Frontend — dashboard · **Phase:** 1 · **Depends on:** FD-01
**Reference:** `reference/stitch/admin-overview.html` (sidebar + header) · design-system md "RHR Admin App Shell"

## Goal
Persistent `w-64` sidebar with the 9 menu items (exact Stitch order) and admin profile + logout; 72px top bar with breadcrumb, theme toggle, View Live Site, profile pill; responsive sheet on mobile.

## Files
- `client/src/app/dashboard/layout.tsx`
- `client/src/components/dashboard/app-sidebar.tsx`
- `client/src/components/dashboard/topbar.tsx`
- `client/src/lib/dashboard-nav.ts`

## Spec
Use library `sidebar` (collapsible to a `sheet` below lg). Header: "RHR" square mark + "RHR Admin" / "Portfolio CMS".
`dashboard-nav.ts`: Overview `/dashboard` · Hero & About `/dashboard/hero-about` · Experience & Education `/dashboard/experience` · Projects `/dashboard/projects` · Core Team `/dashboard/team` · Blog Posts `/dashboard/blog` · Watch & Learn `/dashboard/videos` · Contact & Messages `/dashboard/messages` (badge = unread count, `refetchInterval` 60s) · Site Settings & Footer `/dashboard/settings`. Active item = `bg-main` + border + shadow.
Footer: `Avatar` + name + "Admin" + logout icon button (`authApi.logout` → clear query cache → `/dashboard/login`).
Topbar: `Breadcrumb` "RHR Admin / <Page>", `ThemeToggle` (reuse), `Button` "View Live Site ↗" (`NEXT_PUBLIC_SITE_URL`, new tab), profile pill (avatar + "Rohan Admin"). Layout metadata `robots: { index:false, follow:false }`. Login page excluded from the shell (route group or conditional).

## Tasks
- [ ] **1.** Nav config.
- [ ] **2.** AppSidebar with unread badge + logout.
- [ ] **3.** Topbar.
- [ ] **4.** Layout wiring (exclude login).
- [ ] **5.** Visual QA vs the Stitch screen in light + dark, desktop and tablet.

## Acceptance
- All 9 links work; active state correct; usable at 768px with collapsed/sheet sidebar.

## When done
Tick the tasks above, set this feature to ✅ in `context/progress-tracker.md`, and reply with changed files + how to test.
