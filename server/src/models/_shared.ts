import { Schema } from "mongoose";

export const mediaRefSchema = new Schema(
  {
    url: { type: String, required: true },
    publicId: { type: String, required: true },
    width: Number,
    height: Number,
    format: String,
    alt: { type: String, default: "" },
  },
  { _id: false },
);

export const seoFieldsSchema = new Schema(
  {
    title: String,
    description: String,
    ogImage: { type: mediaRefSchema, default: null },
    noindex: { type: Boolean, default: false },
  },
  { _id: false },
);
