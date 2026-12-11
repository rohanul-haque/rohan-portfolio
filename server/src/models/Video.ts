import { VIDEO_CATEGORIES, VIDEO_PLATFORMS } from "@rohan/shared";
import { model, Schema, type InferSchemaType } from "mongoose";
import { mediaRefSchema } from "@/models/_shared";

const videoSchema = new Schema(
  {
    title: { type: String, required: true, trim: true },
    description: String,
    url: { type: String, required: true },
    platform: { type: String, enum: VIDEO_PLATFORMS, required: true },
    embedUrl: String,
    externalId: String,
    thumbnail: { type: mediaRefSchema, default: null },
    thumbnailUrl: String,
    duration: String,
    category: { type: String, enum: VIDEO_CATEGORIES },
    isReel: { type: Boolean, default: false },
    featured: { type: Boolean, default: false },
    featuredOrder: Number,
    status: { type: String, enum: ["draft", "published"], default: "draft" },
    publishedAt: Date,
    views: { type: Number, default: 0 },
  },
  { timestamps: true },
);

videoSchema.index({ status: 1, publishedAt: -1 });
videoSchema.index({ status: 1, platform: 1, publishedAt: -1 });
videoSchema.index({ status: 1, category: 1, publishedAt: -1 });
videoSchema.index({ status: 1, featured: 1, featuredOrder: 1 });

export type VideoDoc = InferSchemaType<typeof videoSchema>;
export const Video = model("Video", videoSchema);
