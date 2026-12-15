import { model, Schema, type InferSchemaType } from "mongoose";
import { TIMELINE_TYPES } from "@/shared";

const timelineSchema = new Schema(
  {
    type: { type: String, enum: TIMELINE_TYPES, required: true },
    /** Display text derived from the two dates ("Jan 2023 — Present"); older entries only have this. */
    period: { type: String, required: true, trim: true },
    startDate: String,
    /** Empty = ongoing. */
    endDate: String,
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
