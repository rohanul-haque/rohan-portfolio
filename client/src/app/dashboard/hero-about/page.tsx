import { redirect } from "next/navigation";

// Old combined page: kept so bookmarks keep working.
export default function HeroAboutRedirect(): never {
  redirect("/dashboard/hero");
}
