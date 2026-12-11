import { Mail, MapPin, Phone } from "lucide-react";
import { SocialLinks } from "@/components/site/social-links";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import type { Settings } from "@/types/api";

const CARD = "flex-row items-center gap-4 bg-secondary-background p-4 [--card-spacing:--spacing(4)]";

function InfoCard({ icon: Icon, tint, href, children }: { icon: typeof Mail; tint: string; href?: string; children: React.ReactNode }) {
  const card = (
    <Card className={cn(CARD, href && "transition-all group-hover/info:translate-x-boxShadowX group-hover/info:translate-y-boxShadowY group-hover/info:shadow-none")}>
      <span className={cn("flex size-10 shrink-0 items-center justify-center rounded-base border-2 border-border text-main-foreground", tint)}>
        <Icon aria-hidden="true" className="size-5" />
      </span>
      <span className="min-w-0 break-words">{children}</span>
    </Card>
  );
  return href ? (
    <a href={href} className="group/info block rounded-base focus-visible:outline-2 focus-visible:outline-offset-2">
      {card}
    </a>
  ) : (
    card
  );
}

/** Email, phone (+ WhatsApp), location and social links, from the site settings. Empty fields are skipped. */
export function ContactInfo({ contact, socials, name }: { contact: Settings["contact"]; socials: Settings["socials"]; name: string }) {
  const phone = contact.phone?.trim();
  const whatsapp = phone ? phone.replace(/\D/g, "") : "";
  const hasSocials = Object.values(socials).some((v) => !!v?.trim());

  return (
    <div className="flex flex-col gap-4">
      {contact.email ? (
        <InfoCard icon={Mail} tint="bg-accent-yellow" href={`mailto:${contact.email}`}>
          <span className="font-mono text-sm">{contact.email}</span>
        </InfoCard>
      ) : null}
      {phone ? (
        <InfoCard icon={Phone} tint="bg-accent-green">
          <a href={`tel:${phone.replace(/[^\d+]/g, "")}`} className="font-mono text-sm hover:underline">
            {phone}
          </a>
          {whatsapp ? (
            <a href={`https://wa.me/${whatsapp}`} target="_blank" rel="noopener noreferrer" className="ml-3 text-xs font-bold underline underline-offset-4">
              WhatsApp
            </a>
          ) : null}
        </InfoCard>
      ) : null}
      {contact.location ? (
        <InfoCard icon={MapPin} tint="bg-accent-pink">
          <span className="font-bold">{contact.location}</span>
          {contact.timezoneLabel ? <span className="block font-mono text-xs text-muted-foreground">{contact.timezoneLabel}</span> : null}
        </InfoCard>
      ) : null}
      {hasSocials ? (
        <Card className="flex-row items-center justify-between gap-4 bg-secondary-background p-4 [--card-spacing:--spacing(4)]">
          <span className="text-xs font-bold uppercase text-muted-foreground">Connect</span>
          <SocialLinks socials={socials} name={name} />
        </Card>
      ) : null}
    </div>
  );
}
