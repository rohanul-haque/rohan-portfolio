import type { IconType } from "react-icons";

type Pack = Record<string, unknown>;

/**
 * react-icons packages, keyed by the prefix every component name in them starts with ("SiExpress" → "Si").
 * A prefix shared by two packages (Font Awesome 5 and 6, Heroicons 1 and 2, Ionicons 4 and 5) lists both, newest
 * last: the name is looked up in each until one has it. Imports are literal so the bundler can code-split them;
 * a pack is only loaded when a skill actually uses one of its icons.
 */
const PACKS: Record<string, Array<() => Promise<Pack>>> = {
  Ai: [() => import("react-icons/ai")],
  Bi: [() => import("react-icons/bi")],
  Bs: [() => import("react-icons/bs")],
  Cg: [() => import("react-icons/cg")],
  Ci: [() => import("react-icons/ci")],
  Di: [() => import("react-icons/di")],
  Fa: [() => import("react-icons/fa"), () => import("react-icons/fa6")],
  Fc: [() => import("react-icons/fc")],
  Fi: [() => import("react-icons/fi")],
  Gi: [() => import("react-icons/gi")],
  Go: [() => import("react-icons/go")],
  Gr: [() => import("react-icons/gr")],
  Hi: [() => import("react-icons/hi"), () => import("react-icons/hi2")],
  Im: [() => import("react-icons/im")],
  Io: [() => import("react-icons/io"), () => import("react-icons/io5")],
  Lia: [() => import("react-icons/lia")],
  Lu: [() => import("react-icons/lu")],
  Md: [() => import("react-icons/md")],
  Pi: [() => import("react-icons/pi")],
  Ri: [() => import("react-icons/ri")],
  Rx: [() => import("react-icons/rx")],
  Si: [() => import("react-icons/si")],
  Sl: [() => import("react-icons/sl")],
  Tb: [() => import("react-icons/tb")],
  Tfi: [() => import("react-icons/tfi")],
  Ti: [() => import("react-icons/ti")],
  Vsc: [() => import("react-icons/vsc")],
  Wi: [() => import("react-icons/wi")],
};

/** The prefix of a component name: the first capitalised word ("SiExpress" → "Si", "VscVscode" → "Vsc"). */
export function iconPrefix(name: string): string | null {
  return /^[A-Z][a-z]*/.exec(name)?.[0] ?? null;
}

const cache = new Map<string, Promise<IconType | null>>();

/** The react-icons component called `name`, or `null` when the name is empty, malformed or not in any package. */
export function resolveReactIcon(name: string | null | undefined): Promise<IconType | null> {
  const key = name?.trim();
  if (!key) return Promise.resolve(null);
  let found = cache.get(key);
  if (!found) {
    const loaders = PACKS[iconPrefix(key) ?? ""];
    found = (async () => {
      for (const load of loaders ?? []) {
        const icon = (await load())[key];
        if (typeof icon === "function") return icon as IconType;
      }
      return null;
    })();
    cache.set(key, found);
  }
  return found;
}
