import { ComingSoon, SectionEmpty } from "@/components/site/section-notice";
import type { Metadata } from "next";
import { JsonLd } from "@/components/seo/json-ld";
import { About } from "@/components/sections/about";
import { Journey } from "@/components/sections/journey";
import { CtaBand } from "@/components/site/cta-band";
import { PageHeader } from "@/components/site/page-header";
import { getHome } from "@/lib/api";
import { buildAboutGraph, buildPageMetadata } from "@/lib/seo";

export async function generateMetadata(): Promise<Metadata> {
  const { settings, about } = await getHome();
  const description = about?.paragraphs[0] ?? settings.seo.metaDescription;
  return buildPageMetadata({ settings, title: "About", description, path: "/about", type: "profile", image: settings.seo.ogImage, noindex: settings.sections.about === false });
}

/** /about — header band, About block, Journey timeline and a contact CTA. */
export default async function AboutPage() {
  const { settings, about, timeline } = await getHome();
  if (settings.sections.about === false) return <ComingSoon page="About" />;
  return (
    <>
      <JsonLd data={buildAboutGraph(settings)} />
      <PageHeader title="About" breadcrumb={[{ label: "Home", href: "/" }, { label: "About" }]} />
      {about ? <About about={about} name={settings.siteName} variant="page" /> : <SectionEmpty what="about details" />}
      <Journey timeline={timeline} className="border-t-2 border-border" />
      <CtaBand title="Have a project in mind?" text="Let's turn your spec into a fast, production-ready MERN app." label="Contact Me →" href="/#contact" />
    </>
  );
}
