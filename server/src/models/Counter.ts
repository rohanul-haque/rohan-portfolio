import {
  COUNTER_COLORS,
  COUNTER_SOURCES,
  COUNTER_SUFFIXES,
} from "@rohan/shared";
import { model, Schema, type InferSchemaType } from "mongoose";

const counterSchema = new Schema(
  {
    label: { type: String, required: true, trim: true },
    value: { type: Number, required: true, default: 0 },
    suffix: { type: String, enum: COUNTER_SUFFIXES, default: "" },
    icon: String,
    autoSource: {
      type: String,
      enum: [...COUNTER_SOURCES, null],
      default: null,
    },
    color: { type: String, enum: COUNTER_COLORS, default: "main" },
    order: { type: Number, required: true, default: 0 },
    isVisible: { type: Boolean, default: true },
  },
  { timestamps: true },
);

counterSchema.index({ order: 1 });
counterSchema.index({ isVisible: 1, order: 1 });

export type CounterDoc = InferSchemaType<typeof counterSchema>;
export const Counter = model("Counter", counterSchema);
