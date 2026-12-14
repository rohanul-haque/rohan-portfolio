import type { Metadata } from "next";
import { JsonLd } from "@/components/seo/json-ld";
import { About } from "@/components/sections/about";
import { Journey } from "@/components/sections/journey";
import { CtaBand } from "@/components/site/cta-band";
import { PageHeader } from "@/components/site/page-header";
import { getHome } from "@/lib/api";
import { withSamples } from "@/lib/sample-content";
import { DEFAULT_OG_IMAGE, absoluteUrl, buildAboutGraph } from "@/lib/seo";

export async function generateMetadata(): Promise<Metadata> {
  const { settings, about } = await getHome();
  const description = about?.paragraphs[0] ?? settings.seo.metaDescription;
  const title = "About";
  return {
    title,
    description,
    alternates: { canonical: "/about" },
    openGraph: {
      type: "profile",
      title: `${title} | ${settings.siteName}`,
      description,
      url: absoluteUrl(settings, "/about"),
      images: settings.seo.ogImage ? [{ url: settings.seo.ogImage.url, width: settings.seo.ogImage.width, height: settings.seo.ogImage.height }] : [DEFAULT_OG_IMAGE],
    },
  };
}

/** /about — header band, About block, Journey timeline and a contact CTA. */
export default async function AboutPage() {
  const { settings, about, timeline } = withSamples(await getHome());
  return (
    <>
      <JsonLd data={buildAboutGraph(settings)} />
      <PageHeader title={`About ${settings.siteName}`} breadcrumb={[{ label: "Home", href: "/" }, { label: "About" }]} />
      {about && <About about={about} name={settings.siteName} variant="page" />}
      <Journey timeline={timeline} className="border-t-2 border-border" />
      <CtaBand title="Have a project in mind?" text="Let's turn your spec into a fast, production-ready MERN app." label="Contact Me →" href="/#contact" />
    </>
  );
}
