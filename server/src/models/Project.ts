import { PROJECT_CATEGORIES } from "@rohan/shared";
import { model, Schema, type InferSchemaType } from "mongoose";
import { mediaRefSchema, seoFieldsSchema } from "@/models/_shared";

const projectSchema = new Schema(
  {
    title: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, trim: true },
    category: { type: String, enum: PROJECT_CATEGORIES, required: true },
    summary: { type: String, required: true, trim: true },
    role: String,
    duration: String,
    techStack: { type: [String], default: [] },
    liveUrl: String,
    repoUrl: String,
    coverImage: { type: mediaRefSchema, default: null },
    gallery: { type: [mediaRefSchema], default: [] },
    problem: String,
    solution: String,
    features: { type: [String], default: [] },
    featured: { type: Boolean, default: false },
    status: { type: String, enum: ["draft", "published"], default: "draft" },
    publishedAt: Date,
    order: { type: Number, required: true, default: 0 },
    seo: { type: seoFieldsSchema, default: () => ({}) },
  },
  { timestamps: true },
);

projectSchema.index({ status: 1, category: 1, order: 1 });
projectSchema.index({ status: 1, featured: 1, publishedAt: -1 });
projectSchema.index({ title: "text", summary: "text", techStack: "text" });

export type ProjectDoc = InferSchemaType<typeof projectSchema>;
export const Project = model("Project", projectSchema);
