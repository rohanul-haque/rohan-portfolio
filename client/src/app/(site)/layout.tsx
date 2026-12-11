import Link from "next/link";
import { JsonLd } from "@/components/seo/json-ld";
import { getHome } from "@/lib/api";
import { buildPersonGraph } from "@/lib/seo";

/** Public pages: skip link, Navbar, content, Footer. Navbar and Footer are filled in by FS-03 and FS-05. */
export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const { settings, hero, about, timeline } = await getHome();

  return (
    <>
      <JsonLd data={buildPersonGraph(settings, hero, about, timeline)} />
      <a
        href="#main"
        className="sr-only z-50 rounded-base border-2 border-border bg-main px-4 py-2 font-heading text-main-foreground shadow-shadow focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
      >
        Skip to content
      </a>
      {/* Navbar placeholder — replaced in FS-03. */}
      <header className="border-b-2 border-border bg-secondary-background">
        <div className="mx-auto flex max-w-[1200px] items-center px-4 py-3">
          <Link href="/" className="font-heading text-xl">
            {settings.brandLabel}
          </Link>
        </div>
      </header>
      <main id="main" className="bg-dot-grid flex-1">
        {children}
      </main>
      {/* Footer placeholder — replaced in FS-05. */}
      <footer className="border-t-2 border-border bg-secondary-background">
        <p className="mx-auto max-w-[1200px] px-4 py-6 text-sm">{settings.footer.copyright}</p>
      </footer>
    </>
  );
}
