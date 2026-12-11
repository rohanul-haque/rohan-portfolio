# FS-15 — ContactForm + Contact section

**Layer:** Frontend — public site · **Phase:** 1 · **Depends on:** DS-04, BE-17
**Reference:** `reference/stitch/home.html` #contact · `contact.html` (form states)

## Goal
Reusable client `ContactForm` (validation, honeypot, counter, loading, toast, error alert) and the Home contact section.

## Files
- `client/src/components/contact/contact-form.tsx`
- `client/src/components/contact/contact-info.tsx`
- `client/src/components/sections/contact-section.tsx`

## Spec
`ContactForm` props `{ showBudget?: boolean }`: React Hook Form + `zodResolver(contactSchema)`; library `form/field/input/textarea/select`; fields Name, Email, Subject (Project/Job/Collaboration/Other), Budget (optional, only when `showBudget`), Message with `0 / 1000` counter; hidden honeypot `website` input (`tabIndex=-1`, `autoComplete="off"`, visually hidden); submit `Button` "Send Message" with `Spinner`; success → toast "Message sent! I'll reply within 24h." + reset; 429 → `Alert` "Too many messages, try again later"; other errors → `Alert`.
`ContactInfo`: email (mailto), phone (tel + WhatsApp link), location + timezone, `SocialLinks`.
Home section: "CONTACT ✱" / "Let's Build Something", two columns (info card | form).

## Tasks
- [x] **1.** Build ContactForm with all states.
- [x] **2.** Build ContactInfo.
- [x] **3.** Build ContactSection.
- [x] **4.** Check against the Stitch screen at 375 / 768 / 1280 px, light + dark.

## Acceptance
- Invalid email shows "Please enter a valid email" under the field (pink border) like the Stitch contact screen.

## When done
Tick the tasks above, set this feature to ✅ in `context/progress-tracker.md`, and reply with changed files + how to test.
