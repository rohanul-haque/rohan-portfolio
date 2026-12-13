import { ContactForm } from "@/components/contact/contact-form";
import { ContactInfo } from "@/components/contact/contact-info";
import { StickerBadge } from "@/components/site/sticker-badge";
import { Card } from "@/components/ui/card";
import type { Settings } from "@/types/api";

/** Home contact section: info cards on the left, form on the right. Hidden when the "contact" section is switched off. */
export function ContactSection({ settings }: { settings: Settings }) {
  if (!settings.sections.contact) return null;

  return (
    <section id="contact" aria-labelledby="contact-title" className="py-16 md:py-24">
      <div className="mx-auto max-w-[1200px] px-4 md:px-6">
        <div className="mb-8 flex flex-col items-center gap-2 text-center">
          <StickerBadge color="yellow" rotate={-1}>
            Contact ✱
          </StickerBadge>
          <h2 id="contact-title" className="font-heading text-[26px]/8 tracking-[-0.5px] md:text-[40px]/[46px] md:tracking-[-1px]">
            Let&apos;s Build Something
          </h2>
        </div>
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <ContactInfo contact={settings.contact} socials={settings.socials} name={settings.siteName} />
          </div>
          <Card className="bg-secondary-background p-6 [--card-spacing:--spacing(6)] md:p-8 lg:col-span-7">
            <ContactForm showCounter={false} />
          </Card>
        </div>
      </div>
    </section>
  );
}
