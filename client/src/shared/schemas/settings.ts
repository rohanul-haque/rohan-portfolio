import { z } from "zod";
import { SECTION_KEYS } from "../constants";
import { mediaRefSchema, urlOrEmpty } from "./common";

const optionalText = (max: number) => z.string().trim().max(max).optional();

export const settingsUpdateSchema = z.object({
  siteTitle: z.string().trim().min(1).max(70),
  brandLabel: z.string().trim().min(1).max(30),
  brandLogo: mediaRefSchema.nullable().optional(),
  siteName: z.string().trim().min(1).max(80),
  siteNameBn: z.string().trim().max(80).default(""),
  canonicalUrl: z.url(),
  seo: z.object({
    metaDescription: z.string().trim().min(50).max(160),
    keywords: z.array(z.string().trim().min(1).max(60)).max(30).default([]),
    alternateNames: z.array(z.string().trim().min(1).max(80)).max(20).default([]),
    ogImage: mediaRefSchema.nullable().optional(),
    googleVerification: optionalText(200),
    bingVerification: optionalText(200),
  }),
  footer: z.object({
    bio: z.string().trim().max(300),
    copyright: z.string().trim().max(160),
  }),
  availableForWork: z.boolean(),
  socials: z.object({
    facebook: urlOrEmpty,
    linkedin: urlOrEmpty,
    github: urlOrEmpty,
  }),
});

export const sectionVisibilitySchema = z.object({
  key: z.enum(SECTION_KEYS),
  visible: z.boolean(),
});

export const contactSettingsSchema = z.object({
  email: z.email(),
  phone: optionalText(30),
  location: z.string().trim().min(1).max(60),
  timezoneLabel: optionalText(60),
  responseSla: z.string().trim().min(1).max(60),
  availabilityLabel: z.string().trim().min(1).max(60),
  bookingUrl: urlOrEmpty,
  /** A Google Maps link; the Contact section shows it as an embedded map. */
  mapUrl: urlOrEmpty,
});

/** Any subset of the contact settings: only the fields sent are changed. */
export const contactSettingsUpdateSchema = contactSettingsSchema.partial();

export type SettingsUpdateInput = z.infer<typeof settingsUpdateSchema>;
export type SectionVisibilityInput = z.infer<typeof sectionVisibilitySchema>;
export type ContactSettingsInput = z.infer<typeof contactSettingsSchema>;
export type ContactSettingsUpdateInput = z.infer<typeof contactSettingsUpdateSchema>;
export type SettingsFormInput = z.input<typeof settingsUpdateSchema>;
