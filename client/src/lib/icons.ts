import {
  Anvil, Atom, Binary, Blocks, Box, Boxes, Brain, Bug, Cloud, Code, CodeXml, Cog, Component, Container, Cpu,
  Database, FileCode, Flame, Gauge, Globe, HardDrive, KeyRound, Layers, Layout, Leaf, Lock, Mail, MessageSquare,
  Monitor, Network, Package, Palette, PenTool, Plug, Radio, Rocket, Search, Server, ServerCog, Settings, Shield,
  Smartphone, Sparkles, Table, Terminal, TestTube, Webhook, Wind, Workflow, Wrench, Zap, GitBranch, Braces,
  type LucideIcon,
} from "lucide-react";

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
