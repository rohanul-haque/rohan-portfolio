import { POST_LANGUAGES, POST_SOURCES } from "@rohan/shared";
import { model, Schema, type InferSchemaType } from "mongoose";
import { mediaRefSchema, seoFieldsSchema } from "@/models/_shared";

const postSchema = new Schema(
  {
    title: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, trim: true },
    excerpt: { type: String, default: "" },
    contentHtml: { type: String, required: true },
    contentText: { type: String, default: "", select: false },
    coverImage: { type: mediaRefSchema, default: null },
    source: { type: String, enum: POST_SOURCES, default: "original" },
    originalUrl: String,
    tags: { type: [String], default: [] },
    language: { type: String, enum: POST_LANGUAGES, default: "en" },
    readingTime: { type: Number, default: 1 },
    share: {
      facebook: { type: Boolean, default: false },
      instagram: { type: Boolean, default: false },
      linkedin: { type: Boolean, default: false },
    },
    featured: { type: Boolean, default: false },
    status: { type: String, enum: ["draft", "published"], default: "draft" },
    publishedAt: Date,
    views: { type: Number, default: 0 },
    seo: { type: seoFieldsSchema, default: () => ({}) },
  },
  { timestamps: true },
);

postSchema.index({ status: 1, publishedAt: -1 });
postSchema.index({ status: 1, source: 1, publishedAt: -1 });
// Our `language` field ("bn") is not a Mongo text language, so stop the index from reading it as an override.
postSchema.index(
  { title: "text", excerpt: "text", contentText: "text", tags: "text" },
  { language_override: "textLanguage", default_language: "none" },
);

export type PostDoc = InferSchemaType<typeof postSchema>;
export const Post = model("Post", postSchema);
