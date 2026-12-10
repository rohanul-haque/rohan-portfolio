import { model, Schema, type InferSchemaType } from "mongoose";
import { mediaRefSchema } from "@/models/_shared";

const flag = { type: Boolean, default: true };

const siteSettingsSchema = new Schema(
  {
    key: { type: String, default: "global", unique: true, immutable: true },
    siteTitle: { type: String, required: true },
    brandLabel: { type: String, required: true },
    brandLogo: { type: mediaRefSchema, default: null },
    siteName: { type: String, required: true },
    siteNameBn: { type: String, default: "" },
    canonicalUrl: { type: String, required: true },
    seo: {
      metaDescription: { type: String, required: true },
      keywords: { type: [String], default: [] },
      alternateNames: { type: [String], default: [] },
      ogImage: { type: mediaRefSchema, default: null },
      googleVerification: String,
      bingVerification: String,
    },
    footer: {
      bio: { type: String, default: "" },
      copyright: { type: String, default: "" },
    },
    availableForWork: { type: Boolean, default: true },
    socials: {
      facebook: String,
      instagram: String,
      linkedin: String,
      github: String,
      youtube: String,
      x: String,
    },
    sections: {
      hero: flag,
      about: flag,
      skills: flag,
      journey: flag,
      projects: flag,
      team: flag,
      blog: flag,
      videos: flag,
      contact: flag,
    },
    contact: {
      email: { type: String, required: true },
      phone: String,
      location: { type: String, required: true },
      timezoneLabel: String,
      responseSla: { type: String, required: true },
      availabilityLabel: { type: String, required: true },
      bookingUrl: String,
    },
  },
  { timestamps: true, minimize: false },
);

export type SiteSettingsDoc = InferSchemaType<typeof siteSettingsSchema>;
export const SiteSettings = model("SiteSettings", siteSettingsSchema);
