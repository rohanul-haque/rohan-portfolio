import { model, Schema, type InferSchemaType } from "mongoose";
import { SKILL_CATEGORIES } from "@rohan/shared";

const skillSchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    category: { type: String, enum: SKILL_CATEGORIES, required: true },
    icon: String,
    order: { type: Number, required: true, default: 0 },
    isVisible: { type: Boolean, default: true },
  },
  { timestamps: true },
);

skillSchema.index({ category: 1, order: 1 });

export type SkillDoc = InferSchemaType<typeof skillSchema>;
export const Skill = model("Skill", skillSchema);
