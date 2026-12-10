# BE-07 — Site settings (identity, SEO, footer, socials, sections, contact info)

**Layer:** Backend (server + shared) · **Phase:** 1 · **Depends on:** BE-06, BE-03
**Reference:** `reference/stitch/admin-settings.html` · `reference/stitch/admin-messages.html` (Public Contact Section Settings) · `reference/original-server-README.md` §3.2

## Goal
A singleton `SiteSettings` document powering navbar brand, footer, socials, SEO metadata, availability badge, section visibility and public contact info.

## Files
- `shared/src/schemas/settings.ts`
- `server/src/models/SiteSettings.ts`
- `server/src/services/settings.service.ts`
- `server/src/controllers/settings.controller.ts`
- `server/src/routes/admin/settings.routes.ts`
- `server/src/routes/public.routes.ts`

## Spec
Model (singleton `key: "global"`, created on boot if missing):
```ts
SiteSettings {
  siteTitle: "Rohanul Haque Rohan — MERN Stack Developer", brandLabel: "Rohan", brandLogo?: MediaRef,
  siteName: "Rohanul Haque Rohan", siteNameBn: "রোহানুল হক রোহান", canonicalUrl: string,
  seo: { metaDescription: string, keywords: string[], alternateNames: string[], ogImage?: MediaRef,
         googleVerification?: string, bingVerification?: string },
  footer: { bio: string, copyright: string },
  availableForWork: boolean,
  socials: { facebook?, instagram?, linkedin?, github?, youtube?, x? },
  sections: { hero, about, skills, journey, projects, team, blog, videos, contact: boolean },  // default true
  contact: { email, phone?, location, timezoneLabel?, responseSla, availabilityLabel, bookingUrl? }
}
```
Schemas: `settingsUpdateSchema` (all of the above except `sections` and `contact`; title ≤70, metaDescription 50–160, URLs via `urlOrEmpty`), `sectionVisibilitySchema { key: z.enum(SECTION_KEYS), visible: z.boolean() }`, `contactSettingsSchema` (email required, location ≤60, responseSla ≤60, availabilityLabel ≤60, phone ≤30, bookingUrl optional URL).
| Method | Path | Notes |
|---|---|---|
| GET | `/public/settings` | everything except internal fields; tag `settings` |
| GET | `/admin/settings` | full doc |
| PUT | `/admin/settings` | `settingsUpdateSchema`; destroys replaced logo/OG image; revalidate `settings`,`home` |
| PATCH | `/admin/settings/sections` | `sectionVisibilitySchema` → returns all flags; revalidate `settings`,`home` |
| PUT | `/admin/settings/contact` | `contactSettingsSchema`; revalidate `settings`,`home` |
| POST | `/admin/settings/reset` | restore defaults from `server/src/config/defaultSettings.ts` |

## Tasks
- [ ] **1.** Add schemas to shared.
- [ ] **2.** Create model + `ensureSettings()` called at boot.
- [ ] **3.** Write service (get, update, setSection, updateContact, reset) with media cleanup + revalidate.
- [ ] **4.** Write controllers/routes (public + admin).
- [ ] **5.** Tests for each route.

## Acceptance
- Toggling a section returns the new flags and triggers revalidation of `settings` and `home`.
- Public endpoint never exposes `_id`/`__v`/`key`.

## When done
Tick the tasks above, set this feature to ✅ in `context/progress-tracker.md`, and reply with changed files + how to test.
