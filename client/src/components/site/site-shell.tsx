import { JsonLd } from "@/components/seo/json-ld";
import { BackToTop } from "@/components/site/back-to-top";
import { Footer } from "@/components/site/footer";
import { Navbar } from "@/components/site/navbar";
import { getHome } from "@/lib/api";
import { buildPersonGraph } from "@/lib/seo";

/** Public chrome: skip link, Navbar, content, Footer. Shared by the (site) layout and the root 404. */
export async function SiteShell({ children }: { children: React.ReactNode }) {
  const { settings, hero, about, timeline, marquee } = await getHome();

  return (
    <>
      <JsonLd data={buildPersonGraph(settings, hero, about, timeline, marquee?.items)} />
      <a
        href="#main"
        className="sr-only z-50 rounded-base border-2 border-border bg-main px-4 py-2 font-heading text-main-foreground shadow-shadow focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
      >
        Skip to content
      </a>
      <Navbar settings={settings} />
      <main id="main" className="flex-1">
        {children}
      </main>
      <Footer settings={settings} />
      <BackToTop className="fixed right-4 bottom-4 z-40 md:right-6 md:bottom-6" />
    </>
  );
}
