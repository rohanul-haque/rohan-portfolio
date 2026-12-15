import { Providers } from "@/components/dashboard/providers";
import { notFound } from "next/navigation";
import { Patterns } from "./patterns";
import { UiKit } from "./ui-kit";

// Dev-only visual QA page for the neobrutalism.dev components (DS-03).
export default function UiKitPage() {
  if (process.env.NODE_ENV === "production") notFound();
  return (
    <>
      <Providers>
        <UiKit />
      </Providers>
      <Patterns />
    </>
  );
}
