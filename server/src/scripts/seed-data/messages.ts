export const MESSAGES = [
  {
    name: "Tariqul Islam", email: "tariqul@dhakatech.io", subject: "project", budget: "3k-8k", status: "unread",
    message: "Hi Rohan,\nWe are looking for a lead MERN developer to architect and ship our B2B inventory dashboard over the next 8 weeks. We loved your DhakaMart case study and want a similar Next.js App Router + MongoDB setup.\nAre you available for a 30-minute kickoff call this Thursday?",
    minutesAgo: 14,
  },
  {
    name: "Sarah Chen", email: "sarah.chen@example.com", subject: "job", status: "unread",
    message: "Would love to discuss a remote staff engineering role on our team. Your open-source work on MongoDB tooling stood out to us.",
    minutesAgo: 120,
  },
  {
    name: "Nabil Ahmed", email: "nabil@example.com", subject: "project", budget: "1k-3k", status: "unread",
    message: "Our WooCommerce-to-Next.js migration needs Core Web Vitals tuning. Could you audit the storefront and suggest a plan?",
    minutesAgo: 60 * 24,
  },
  {
    name: "Ayesha Siddiqua", email: "ayesha@example.com", subject: "collaboration", status: "replied",
    message: "Would you like to join our developer podcast as a guest to talk about building bilingual products?",
    minutesAgo: 60 * 24 * 3,
    reply: "Thanks for confirming! Sending the calendar invite for next Tuesday.",
  },
] as const;
