import { env } from "@/config/env";

/** Defaults used when the singleton is first created and by "Reset to defaults". */
export function buildDefaultSettings() {
  return {
    siteTitle: "Rohanul Haque Rohan — MERN Stack Developer",
    brandLabel: "Rohan",
    brandLogo: null,
    siteName: "Rohanul Haque Rohan",
    siteNameBn: "রোহানুল হক রোহান",
    canonicalUrl: env.CLIENT_URL,
    seo: {
      metaDescription:
        "Full-stack MERN & Next.js developer in Dhaka building fast, accessible SaaS products, e-commerce platforms, and open-source tools.",
      keywords: [
        "Rohanul Haque Rohan",
        "MERN Stack Developer",
        "Next.js Developer",
        "Dhaka",
        "Bangladesh",
      ],
      alternateNames: ["Rohan", "Rohanul Haque", "রোহানুল হক রোহান"],
      ogImage: null,
    },
    footer: {
      bio: "Full-stack MERN & Next.js developer building fast, accessible web products.",
      copyright: `© ${new Date().getFullYear()} Rohanul Haque Rohan. All rights reserved.`,
    },
    availableForWork: true,
    socials: {},
    sections: {
      hero: true,
      stats: true,
      about: true,
      skills: true,
      journey: true,
      projects: true,
      team: true,
      blog: true,
      videos: true,
      contact: true,
    },
    contact: {
      email: env.CONTACT_TO_EMAIL,
      location: "Dhaka, Bangladesh",
      responseSla: "Replies within 24 hours",
      availabilityLabel: "Available for new projects",
    },
  };
}
