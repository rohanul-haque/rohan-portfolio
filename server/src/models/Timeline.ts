import { model, Schema, type InferSchemaType } from "mongoose";
import { TIMELINE_TYPES } from "@rohan/shared";

const timelineSchema = new Schema(
  {
    type: { type: String, enum: TIMELINE_TYPES, required: true },
    period: { type: String, required: true, trim: true },
    locationLabel: String,
    title: { type: String, required: true, trim: true },
    organization: { type: String, required: true, trim: true },
    summary: String,
    highlights: { type: [String], default: [] },
    order: { type: Number, required: true, default: 0 },
    isVisible: { type: Boolean, default: true },
  },
  { timestamps: true },
);

timelineSchema.index({ type: 1, order: 1 });

export type TimelineDoc = InferSchemaType<typeof timelineSchema>;
export const Timeline = model("Timeline", timelineSchema);
