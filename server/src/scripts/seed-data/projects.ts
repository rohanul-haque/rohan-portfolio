type Cat = "fullstack" | "frontend" | "backend";
type Seed = {
  title: string; category: Cat; summary: string; techStack: string[]; featured?: boolean;
  role?: string; duration?: string; problem?: string; solution?: string; features?: string[];
};

export const PROJECTS: Seed[] = [
  {
    title: "DhakaMart E-Commerce", category: "fullstack", featured: true,
    summary: "Multi-vendor marketplace with real-time inventory sync and bKash checkout.",
    techStack: ["Next.js", "Express", "MongoDB", "Socket.io", "bKash"],
    role: "Lead Full-Stack Developer", duration: "5 months",
    problem: "Local vendors struggled with slow, template-based storefronts that dropped carts during flash sales and lacked native bKash webhook reconciliation.",
    solution: "Built a Next.js App Router storefront backed by an Express + MongoDB order engine with atomic stock reservations and idempotent payment webhooks.",
    features: [
      "Atomic MongoDB transactions for flash-sale inventory reservations without overselling",
      "Real-time vendor order dashboard powered by WebSockets and optimistic UI updates",
      "Sub-second product filtering across 12,000+ SKUs with compound ESR indexes",
      "Idempotent bKash and SSLCommerz webhook verification with automatic retry handling",
    ],
  },
  { title: "DevPulse Analytics", category: "fullstack", featured: true, summary: "GitHub & sprint velocity tracker for remote engineering teams.", techStack: ["React", "Node.js", "TypeScript"] },
  { title: "BanglaCMS Studio", category: "fullstack", summary: "Bilingual Markdown publishing engine with AI social import queue.", techStack: ["Next.js", "MongoDB", "Tailwind"] },
  { title: "CodeSprint API", category: "backend", summary: "High-throughput REST & WebSocket starter kit with Redis queues.", techStack: ["Node.js", "Redis", "Express"] },
  { title: "QueryLens Profiler", category: "backend", summary: "Visual MongoDB aggregation pipeline debugger and index advisor.", techStack: ["MongoDB", "TypeScript", "React"] },
  { title: "BrutalUI Kit", category: "frontend", summary: "Accessible neo-brutalist React component primitives for Tailwind v4.", techStack: ["React", "Tailwind", "TypeScript"] },
  { title: "PayBD Gateway SDK", category: "backend", summary: "Unified TypeScript wrapper for bKash, Nagad, and SSLCommerz webhooks.", techStack: ["Node.js", "TypeScript", "Express"] },
  { title: "TaskFlow Board", category: "fullstack", summary: "Real-time Kanban board with optimistic updates and Socket.io sync.", techStack: ["Next.js", "Socket.io", "MongoDB"] },
  { title: "DocuSnap Generator", category: "fullstack", summary: "Automated Open Graph image & PDF invoice renderer on Edge.", techStack: ["Next.js", "Satori", "TypeScript"] },
  { title: "AuthShield JWT", category: "backend", summary: "Drop-in Express middleware for rotating refresh tokens and RBAC.", techStack: ["Express", "JWT", "TypeScript"] },
  { title: "CronPulse Monitor", category: "fullstack", summary: "Lightweight uptime & scheduled job heartbeat dashboard with alerts.", techStack: ["Node.js", "MongoDB", "React"] },
  { title: "FormCraft Builder", category: "frontend", summary: "Drag-and-drop Zod schema form builder with instant API endpoints.", techStack: ["React", "Zod", "TypeScript"] },
];
