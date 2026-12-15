import { ComingSoon } from "@/components/site/section-notice";
import { ContactSection } from "@/components/sections/contact-section";
import { JsonLd } from "@/components/seo/json-ld";
import { PageHeader } from "@/components/site/page-header";
import { getSettings } from "@/lib/api";
import { buildPageMetadata } from "@/lib/seo";
import type { Metadata } from "next";


export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSettings();
  const description = `Get in touch with ${settings.siteName} about a project, a job or a collaboration.`;
  return buildPageMetadata({ settings, title: "Contact", description, path: "/contact", noindex: settings.sections.contact === false });
}

/** /contact — banner, then the same Contact section as on Home (form left, map right). */
export default async function ContactPage() {
  const settings = await getSettings();
  if (settings.sections.contact === false) return <ComingSoon page="Contact" />;
  const base = settings.canonicalUrl.replace(/\/$/, "");

  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "ContactPage",
          url: `${base}/contact`,
          name: `Contact ${settings.siteName}`,
          about: { "@id": `${base}/#person` },
          isPartOf: { "@id": `${base}/#website` },
        }}
      />
      <PageHeader title="Contact Me" breadcrumb={[{ label: "Home", href: "/" }, { label: "Contact" }]} />
      <ContactSection settings={settings} always />
    </>
  );
}
