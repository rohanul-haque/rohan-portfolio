import { mediaRefSchema } from "@/models/_shared";
import { model, Schema, type InferSchemaType } from "mongoose";

const ctaSchema = new Schema(
  {
    label: { type: String, required: true },
    href: { type: String, required: true },
  },
  { _id: false },
);

const floatCardSchema = new Schema(
  {
    icon: { type: String, default: "" },
    text: { type: String, required: true },
    visible: { type: Boolean, default: true },
  },
  { _id: false },
);

const heroSchema = new Schema(
  {
    key: { type: String, default: "global", unique: true, immutable: true },
    greeting: { type: String, required: true },
    name: { type: String, required: true },
    nameBn: String,
    roles: { type: [String], default: [] },
    intro: { type: String, required: true },
    primaryCta: { type: ctaSchema, required: true },
    secondaryCta: { type: ctaSchema, required: true },
    image: { type: mediaRefSchema, default: null },
    // Missing on older documents; the public site then falls back to the cards it used to derive.
    floatCards: { type: [floatCardSchema], default: undefined },
  },
  { timestamps: true },
);

export type HeroDoc = InferSchemaType<typeof heroSchema>;
export const Hero = model("Hero", heroSchema);
