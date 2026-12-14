import type { MetadataRoute } from "next";

/** Web app manifest. The colours are the site's main blue and light background (manifests cannot use CSS tokens). */
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Rohanul Haque Rohan",
    short_name: "Rohan",
    description: "MERN Stack Developer from Dhaka, Bangladesh.",
    start_url: "/",
    display: "standalone",
    theme_color: "#88AAEE",
    background_color: "#DFE5F2",
    icons: [
      { src: "/icon.png", sizes: "512x512", type: "image/png" },
      { src: "/apple-icon.png", sizes: "180x180", type: "image/png" },
    ],
  };
}
