/** Only the fields the defaults don't already cover (socials + phone). Filled in when empty. */
export const SETTINGS_EXTRAS = {
  socials: {
    github: "https://github.com/example",
    linkedin: "https://www.linkedin.com/in/example",
  },
  contact: {
    email: "rohan@rohanulhaque.dev",
    phone: "+880 1712-000000",
    location: "Dhaka, Bangladesh (GMT+6)",
    timezoneLabel: "GMT+6",
    responseSla: "Usually replies within 24 hours",
    availabilityLabel: "Available for projects",
  },
  footer: {
    bio: "MERN Stack Developer building crisp, fast web products from Dhaka.",
    copyright: "© 2026 Rohanul Haque Rohan. Built with Next.js & a lot of black borders.",
  },
};

export const COUNTERS = [
  { label: "Years Experience", value: 3, suffix: "+", icon: "briefcase", color: "main", isVisible: true, order: 0 },
  { label: "Projects Shipped", value: 40, suffix: "+", icon: "folder-kanban", color: "yellow", isVisible: true, order: 1 },
  { label: "Happy Clients", value: 25, suffix: "+", icon: "smile", color: "pink", isVisible: true, order: 2 },
  { label: "Blog Posts", value: 120, suffix: "+", icon: "file-text", color: "green", isVisible: true, order: 3 },
];

export const SKILLS = [
  { name: "React.js", category: "frontend", icon: "SiReact", color: "#61DAFB", order: 0 },
  { name: "Next.js 15", category: "frontend", icon: "SiNextdotjs", order: 1 },
  { name: "TypeScript", category: "frontend", icon: "SiTypescript", color: "#3178C6", order: 2 },
  { name: "Tailwind CSS", category: "frontend", icon: "SiTailwindcss", color: "#06B6D4", order: 3 },
  { name: "Node.js", category: "backend", icon: "SiNodedotjs", color: "#5FA04E", order: 0 },
  { name: "Express.js", category: "backend", icon: "SiExpress", order: 1 },
  { name: "MongoDB", category: "database", icon: "SiMongodb", color: "#47A248", order: 0 },
  { name: "Redux Toolkit", category: "tools", icon: "SiRedux", color: "#764ABC", order: 0 },
].map((s) => ({ isVisible: true, ...s }));

export const TIMELINE = [
  {
    type: "experience", period: "Jan 2023 — Present", startDate: "2023-01-01", locationLabel: "Dhaka • Full-Time",
    title: "Senior MERN Stack Developer", organization: "TechCraft BD",
    summary: "Leading full-stack architecture for multi-tenant SaaS products using Next.js App Router, Node.js, and MongoDB.",
    highlights: ["Cut API p95 latency by 42% via MongoDB compound indexes and Redis caching.", "Mentored 4 junior developers on TypeScript and automated testing."],
    order: 0,
  },
  {
    type: "experience", period: "Jan 2021 — Dec 2023", startDate: "2021-01-01", endDate: "2023-12-31", locationLabel: "Remote • Contract",
    title: "Full Stack Developer", organization: "Freelance & Agency",
    summary: "Delivered 25+ production web apps, booking engines, and custom e-commerce storefronts for international clients.",
    highlights: [], order: 1,
  },
  {
    type: "education", period: "Jan 2019 — Dec 2023", startDate: "2019-01-01", endDate: "2023-12-31", locationLabel: "Dhaka • B.Sc.",
    title: "B.Sc. in Computer Science & Engineering", organization: "Dhaka International University",
    summary: "Software Systems track focused on data structures, database internals, and full-stack web engineering.",
    highlights: ["Built a real-time MERN inventory and analytics platform as the final-year capstone.", "Led peer study groups and campus workshops on React and Node.js."],
    order: 0,
  },
  {
    type: "education", period: "Jun 2022 — Jun 2022", startDate: "2022-06-01", endDate: "2022-06-30", locationLabel: "Online • Certification",
    title: "MongoDB Data Modeling & Aggregation", organization: "MongoDB University",
    summary: "Certified in schema design patterns, compound indexing strategies, and high-throughput aggregation pipelines.",
    highlights: [], order: 1,
  },
].map((t) => ({ isVisible: true, ...t, type: t.type as "experience" | "education" }));

export const TEAM = [
  { name: "Rohanul Haque", role: "Lead MERN Dev", bio: "System architecture, Next.js frontend, and MongoDB backend.", socials: { github: "https://github.com/example", linkedin: "https://www.linkedin.com/in/example" } },
  { name: "Nusrat Jahan", role: "UI/UX Designer", bio: "Design systems, Figma prototypes, and brand identity.", socials: { linkedin: "https://www.linkedin.com/in/example-nusrat" } },
  { name: "Tanvir Ahmed", role: "Backend & DevOps", bio: "Docker deployments, CI pipelines, and uptime monitoring.", socials: { github: "https://github.com/example-tanvir" } },
  { name: "Farhan Sadik", role: "QA & Automation", bio: "Automated testing, regression suites, and release checks.", socials: { linkedin: "https://www.linkedin.com/in/example-farhan" } },
].map((m, order) => ({ ...m, order, isVisible: true }));
