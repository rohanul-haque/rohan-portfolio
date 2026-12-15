const UPLOAD_SEGMENT = "/image/upload/";

/**
 * Adds `f_auto,q_auto,w_<width>` to a Cloudinary delivery URL so plain `<img>` tags (the Avatar component)
 * get a small modern-format file instead of the original. Other URLs are returned unchanged.
 */
export function optimizedImage(url: string, width: number): string {
  if (!url.includes("res.cloudinary.com") || !url.includes(UPLOAD_SEGMENT)) return url;
  const [head, tail = ""] = url.split(UPLOAD_SEGMENT);
  if (tail.startsWith("f_auto")) return url;
  return `${head}${UPLOAD_SEGMENT}f_auto,q_auto,w_${width},c_limit/${tail}`;
}
