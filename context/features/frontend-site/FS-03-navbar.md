# FS-03 — Navbar (desktop) + theme toggle

**Layer:** Frontend — public site · **Phase:** 1 · **Depends on:** FS-02, DS-04
**Reference:** `reference/stitch/home.html` header · `home-dark.html`

## Goal
Sticky 72px navbar: logo avatar + brand, 6 links with active state, theme toggle, Hire Me.

## Files
- `client/src/components/site/navbar.tsx`
- `client/src/components/site/nav-links.tsx`
- `client/src/components/site/theme-toggle.tsx`

## Spec
- Server `Navbar` gets `settings` (brandLabel, brandLogo, availableForWork).
- Left: `Avatar` (brandLogo) + brand label → `/`. Optional small green "Available" `Badge` when `availableForWork`.
- Center (≥md): `NavLinks` (client, `usePathname`) using `navigation-menu` or link-styled `Button`s; active link = `bg-main` + border + shadow. Links: Home `/`, About `/about`, Projects `/projects`, Blog `/blog`, Videos `/videos`, Contact `/contact`.
- Right: `ThemeToggle` (client, icon `Button` Sun/Moon, `aria-label="Toggle theme"`, mounted guard) + `Button` "Hire Me" → `/contact`.
- Container `sticky top-0 z-50 h-[72px] bg-secondary-background border-b-2 border-border`.

## Tasks
- [x] **1.** Build ThemeToggle.
- [x] **2.** Build NavLinks with active state.
- [x] **3.** Build Navbar and plug into (site) layout.
- [x] **4.** Hide center links + Hire Me below md (mobile menu in FS-04).

## Acceptance
- Matches Stitch header in light/dark; active link highlighted on nested routes (`/blog/x` → Blog).

## When done
Tick the tasks above, set this feature to ✅ in `context/progress-tracker.md`, and reply with changed files + how to test.
