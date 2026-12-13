import type { MediaRefInput } from "@rohan/shared";

/** A team member as returned by `GET /admin/team`. */
export type AdminTeamMember = {
  _id: string;
  name: string;
  role: string;
  bio?: string;
  photo?: (MediaRefInput & { publicId: string }) | null;
  socials?: Partial<Record<"facebook" | "linkedin" | "github", string>>;
  order: number;
  isVisible: boolean;
  initials: string;
};

export const TEAM_QUERY_KEY = ["admin", "team"] as const;
