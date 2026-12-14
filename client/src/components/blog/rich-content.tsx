import { cn } from "@/lib/utils";

type RichContentProps = {
  /** Sanitised on the server (BE-15) before it is saved. */
  html: string;
  language?: "en" | "bn" | "mixed";
  className?: string;
};

/** Article body. The HTML is already sanitised by the API, so it is rendered as-is. */
export function RichContent({ html, language, className }: RichContentProps) {
  return (
    <div
      className={cn("prose-brutal max-w-[720px]", language === "bn" && "font-bangla", className)}
      lang={language === "bn" ? "bn" : undefined}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}
