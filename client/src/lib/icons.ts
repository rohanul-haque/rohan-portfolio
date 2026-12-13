import {
  Anvil, Atom, Binary, Blocks, Box, Boxes, Brain, Bug, Cloud, Code, CodeXml, Cog, Component, Container, Cpu,
  Database, FileCode, Flame, Gauge, Globe, HardDrive, KeyRound, Layers, Layout, Leaf, Lock, Mail, MessageSquare,
  Monitor, Network, Package, Palette, PenTool, Plug, Radio, Rocket, Search, Server, ServerCog, Settings, Shield,
  Smartphone, Sparkles, Table, Terminal, TestTube, Webhook, Wind, Workflow, Wrench, Zap, GitBranch, Braces,
  type LucideIcon,
} from "lucide-react";
import type { IconType } from "react-icons";
import { FaAws, FaCss3Alt } from "react-icons/fa6";
import { VscVscode } from "react-icons/vsc";
import {
  SiCloudinary, SiDocker, SiExpress, SiFigma, SiFirebase, SiGit, SiGithub, SiHtml5, SiJavascript, SiJsonwebtokens,
  SiLanggraph, SiLinux, SiPrisma, SiSocketdotio, SiMongodb, SiMongoose, SiMysql, SiNextdotjs, SiNodedotjs, SiNpm, SiPostgresql, SiPostman, SiReact,
  SiRedis, SiRedux, SiShadcnui, SiTailwindcss, SiTypescript, SiVercel, SiVite, SiZod,
} from "react-icons/si";

/**
 * Icon names that can be stored on a skill / counter (lucide, kebab-case).
 * An explicit map (not `import *`) keeps the bundle small; unknown names fall back to `Code`.
 */
export const ICONS: Record<string, LucideIcon> = {
  anvil: Anvil, atom: Atom, binary: Binary, blocks: Blocks, box: Box, boxes: Boxes, brain: Brain, bug: Bug,
  cloud: Cloud, code: Code, "code-xml": CodeXml, cog: Cog, component: Component, container: Container, cpu: Cpu,
  database: Database, "file-code": FileCode, flame: Flame, gauge: Gauge, "git-branch": GitBranch, globe: Globe,
  "hard-drive": HardDrive, "key-round": KeyRound, layers: Layers, layout: Layout, leaf: Leaf, lock: Lock,
  mail: Mail, "message-square": MessageSquare, monitor: Monitor, network: Network, package: Package,
  palette: Palette, "pen-tool": PenTool, plug: Plug, radio: Radio, rocket: Rocket, search: Search,
  server: Server, "server-cog": ServerCog, settings: Settings, shield: Shield, smartphone: Smartphone,
  sparkles: Sparkles, table: Table, terminal: Terminal, "test-tube": TestTube, webhook: Webhook, wind: Wind,
  workflow: Workflow, wrench: Wrench, zap: Zap, braces: Braces,
};

/** Material-style names used in the Stitch designs → the lucide equivalent. */
const ALIASES: Record<string, string> = {
  bolt: "zap",
  data_object: "braces",
  dns: "server",
  api: "webhook",
  hub: "layers",
};

export const ICON_NAMES = Object.keys(ICONS).sort();

/** Resolves a stored icon name ("Database", "data_object", "server-cog") to a lucide icon; fallback `Code`. */
export function getIcon(name?: string | null): LucideIcon {
  if (!name) return Code;
  const key = name.trim().toLowerCase();
  return ICONS[ALIASES[key] ?? key.replace(/[_\s]+/g, "-")] ?? Code;
}

/** Official brand colours. Brands that are black/white (Next.js, Express, GitHub…) have none and follow the theme text colour. */
const C = {
  react: "#61DAFB", ts: "#3178C6", js: "#F7DF1E", tailwind: "#06B6D4", node: "#5FA04E", mongo: "#47A248",
  mongoose: "#880000", pg: "#4169E1", mysql: "#4479A1", redis: "#DC382D", firebase: "#FFCA28", html: "#E34F26",
  css: "#1572B6", redux: "#764ABC", zod: "#3E67B1", vite: "#646CFF", git: "#F05032", docker: "#2496ED",
  postman: "#FF6C37", figma: "#F24E1E", cloudinary: "#3448C5", jwt: "#D63AFF", npm: "#CB3837", linux: "#FCC624", aws: "#FF9900", vscode: "#007ACC",
};

type Brand = { icon: IconType; color?: string };
const b = (icon: IconType, color?: string): Brand => ({ icon, color });

/** Brand logos (react-icons) keyed by a normalised tech name; looked up before the lucide icons. */
const BRAND_ICONS: Record<string, Brand> = {
  react: b(SiReact, C.react), reactjs: b(SiReact, C.react),
  next: b(SiNextdotjs), nextjs: b(SiNextdotjs),
  typescript: b(SiTypescript, C.ts), ts: b(SiTypescript, C.ts),
  javascript: b(SiJavascript, C.js), js: b(SiJavascript, C.js),
  tailwind: b(SiTailwindcss, C.tailwind), tailwindcss: b(SiTailwindcss, C.tailwind),
  node: b(SiNodedotjs, C.node), nodejs: b(SiNodedotjs, C.node),
  express: b(SiExpress), expressjs: b(SiExpress),
  mongodb: b(SiMongodb, C.mongo), mongoose: b(SiMongoose, C.mongoose),
  postgresql: b(SiPostgresql, C.pg), postgres: b(SiPostgresql, C.pg), mysql: b(SiMysql, C.mysql),
  redis: b(SiRedis, C.redis), firebase: b(SiFirebase, C.firebase),
  html: b(SiHtml5, C.html), html5: b(SiHtml5, C.html), css: b(FaCss3Alt, C.css), css3: b(FaCss3Alt, C.css),
  redux: b(SiRedux, C.redux), zod: b(SiZod, C.zod), shadcnui: b(SiShadcnui), shadcn: b(SiShadcnui), vite: b(SiVite, C.vite),
  git: b(SiGit, C.git), github: b(SiGithub), docker: b(SiDocker, C.docker), postman: b(SiPostman, C.postman),
  vercel: b(SiVercel), figma: b(SiFigma, C.figma), cloudinary: b(SiCloudinary, C.cloudinary),
  socketio: b(SiSocketdotio), prisma: b(SiPrisma), aws: b(FaAws, C.aws), langgraph: b(SiLanggraph),
  vscode: b(VscVscode, C.vscode), visualstudiocode: b(VscVscode, C.vscode),
  jwt: b(SiJsonwebtokens, C.jwt), npm: b(SiNpm, C.npm), linux: b(SiLinux, C.linux),
};

const brandKey = (value: string) => value.toLowerCase().replace(/[^a-z0-9]/g, "");

/** Exact key first, then names that start with a brand key ("nextjs14" → Next.js). */
function findBrand(key: string): Brand | undefined {
  if (!key) return undefined;
  const exact = BRAND_ICONS[key];
  if (exact) return exact;
  const match = Object.keys(BRAND_ICONS).find((k) => k.length >= 4 && key.startsWith(k));
  return match ? BRAND_ICONS[match] : undefined;
}

/**
 * Icon for a skill: a brand logo (with its brand colour) when the stored icon name or the skill name is a known
 * technology ("React.js", "node-js", "TypeScript"…), otherwise the lucide icon named by `icon` (no colour).
 */
export function getSkillIcon(name: string, icon?: string | null): { Icon: IconType | LucideIcon; color?: string } {
  const brand = (icon ? findBrand(brandKey(icon)) : undefined) ?? findBrand(brandKey(name));
  return brand ? { Icon: brand.icon, color: brand.color } : { Icon: getIcon(icon) };
}
