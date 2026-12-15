import { env } from "@/config/env";
import { v2 as cloudinary } from "cloudinary";

export const isCloudinaryConfigured = Boolean(
  env.CLOUDINARY_CLOUD_NAME &&
  env.CLOUDINARY_API_KEY &&
  env.CLOUDINARY_API_SECRET,
);

if (isCloudinaryConfigured) {
  cloudinary.config({
    cloud_name: env.CLOUDINARY_CLOUD_NAME,
    api_key: env.CLOUDINARY_API_KEY,
    api_secret: env.CLOUDINARY_API_SECRET,
    secure: true,
  });
}

export { cloudinary };

/** Insert a transformation, e.g. cloudinaryUrl(url, "f_auto,q_auto,w_800"). Non-Cloudinary URLs pass through. */
export function cloudinaryUrl(url: string, transformation: string): string {
  const marker = "/upload/";
  const i = url.indexOf(marker);
  if (i === -1 || !url.includes("res.cloudinary.com")) return url;
  return `${url.slice(0, i + marker.length)}${transformation}/${url.slice(i + marker.length)}`;
}
