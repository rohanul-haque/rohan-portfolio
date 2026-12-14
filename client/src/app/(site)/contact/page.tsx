import { ContactForm } from "@/components/contact/contact-form";
import { ContactInfo } from "@/components/contact/contact-info";
import { JsonLd } from "@/components/seo/json-ld";
import { PageHeader } from "@/components/site/page-header";
import { Card } from "@/components/ui/card";
import { getSettings } from "@/lib/api";
import { DEFAULT_OG_IMAGE, absoluteUrl } from "@/lib/seo";
import type { Metadata } from "next";

const SUBTITLE = "চলুন কথা বলি — Let's talk about your next build.";

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSettings();
  const description = `Get in touch with ${settings.siteName} about a project, a job or a collaboration.`;
  return {
    title: "Contact",
    description,
    alternates: { canonical: "/contact" },
    openGraph: { title: `Contact | ${settings.siteName}`, description, url: absoluteUrl(settings, "/contact"), images: [DEFAULT_OG_IMAGE] },
  };
}

/** /contact — banner, info cards on the left, the full form (with budget) on the right. */
export default async function ContactPage() {
  const settings = await getSettings();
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
      <PageHeader title="Contact Me" subtitle={SUBTITLE} count={settings.availableForWork ? "Available for projects ✱" : undefined} />
      <section className="py-16 md:py-24">
        <div className="mx-auto grid max-w-[1200px] grid-cols-1 items-start gap-10 px-4 md:px-6 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <ContactInfo contact={settings.contact} socials={settings.socials} name={settings.siteName} showExtras />
          </div>
          <Card className="bg-secondary-background p-6 [--card-spacing:--spacing(6)] md:p-8 lg:col-span-7">
            <ContactForm showBudget />
          </Card>
        </div>
      </section>
    </>
  );
}
