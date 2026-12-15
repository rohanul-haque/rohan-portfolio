import { Clock, Inbox } from "lucide-react";
import Link from "next/link";
import { StatusCard } from "@/components/site/status-card";
import { Button } from "@/components/ui/button";
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty";

/**
 * The one message for a visible section or list that has no content yet: "No experience found". Every section, list and
 * page uses this, so an empty site reads the same everywhere.
 */
export function SectionEmpty({ what, description = "Nothing has been added here yet. Please check back soon." }: { what: string; description?: string }) {
  return (
    <Empty>
      <EmptyHeader>
        <EmptyMedia variant="icon">
          <Inbox aria-hidden="true" />
        </EmptyMedia>
        <EmptyTitle>No {what} found</EmptyTitle>
        <EmptyDescription>{description}</EmptyDescription>
      </EmptyHeader>
    </Empty>
  );
}

/**
 * The one message for a page that is switched off in the dashboard. Every page that can be hidden returns this, so
 * "Coming soon" looks identical on About, Projects, Blog, Videos and Contact.
 */
export function ComingSoon({ page }: { page: string }) {
  return (
    <StatusCard
      sticker="Coming soon ✱"
      title="Coming Soon"
      description={`The ${page} page is being worked on and will be live soon. Please check back later.`}
      actions={
        <Button size="lg" nativeButton={false} render={<Link href="/" />} className="h-11 px-6 font-heading text-base">
          Go Home
        </Button>
      }
    />
  );
}

/**
 * A Home section that is switched off in the dashboard: its heading stays and the body says it is coming soon, with the
 * same wording as the full-page {@link ComingSoon}.
 */
export function SectionComingSoon({ id, title }: { id: string; title: string }) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className="py-16 md:py-24">
      <div className="mx-auto max-w-[1200px] px-4 md:px-6">
        <div className="mb-8 flex flex-col items-center gap-2 text-center">
          <h2 id={`${id}-title`} className="font-heading text-[26px]/8 tracking-[-0.5px] md:text-[40px]/[46px] md:tracking-[-1px]">
            {title}
          </h2>
        </div>
        <Empty>
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <Clock aria-hidden="true" />
            </EmptyMedia>
            <EmptyTitle>Coming Soon</EmptyTitle>
            <EmptyDescription>This section is being worked on and will be live soon. Please check back later.</EmptyDescription>
          </EmptyHeader>
        </Empty>
      </div>
    </section>
  );
}
