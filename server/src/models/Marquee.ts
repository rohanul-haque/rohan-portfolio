import { MARQUEE_DIRECTIONS } from "@/shared";
import { model, Schema, type InferSchemaType } from "mongoose";

const marqueeSchema = new Schema(
  {
    key: { type: String, default: "global", unique: true, immutable: true },
    items: { type: [String], default: [] },
    speed: { type: Number, default: 3, min: 1, max: 10 },
    direction: { type: String, enum: MARQUEE_DIRECTIONS, default: "left" },
    pauseOnHover: { type: Boolean, default: false },
    separator: { type: String, default: "✱" },
    isVisible: { type: Boolean, default: true },
  },
  { timestamps: true },
);

export type MarqueeDoc = InferSchemaType<typeof marqueeSchema>;
export const Marquee = model("Marquee", marqueeSchema);
