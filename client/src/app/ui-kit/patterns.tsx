import { DashboardPageHeader } from "@/components/dashboard/dashboard-page-header";
import { EmptyState } from "@/components/site/empty-state";
import { PageHeader } from "@/components/site/page-header";
import { SectionContainer } from "@/components/site/section-container";
import { SectionHeading } from "@/components/site/section-heading";
import { StickerBadge } from "@/components/site/sticker-badge";
import { Button } from "@/components/ui/button";
import { Inbox } from "lucide-react";

// Server-rendered on purpose: proves the DS-04 patterns work as Server Components.
export function Patterns() {
  return (
    <div className="flex flex-col gap-10 pb-16">
      <PageHeader
        title="Projects"
        subtitle="Production web apps, APIs, and open-source tools."
        breadcrumb={[{ label: "Home", href: "/" }, { label: "Projects" }]}
        count="42 projects"
        backHref="/"
      />
      <SectionContainer
        id="kit-patterns"
        className="flex flex-col gap-10 py-0 md:py-0"
      >
        <SectionHeading
          label="Selected work ✱"
          title="Featured Projects"
          subtitle="Case studies from recent client and personal work."
          action={<Button variant="neutral">View all</Button>}
        />
        <div className="flex flex-wrap gap-4">
          <StickerBadge color="main" rotate={-2}>
            Main -2
          </StickerBadge>
          <StickerBadge color="yellow" rotate={2}>
            Featured ✱
          </StickerBadge>
          <StickerBadge color="pink" rotate={-1}>
            Pink -1
          </StickerBadge>
          <StickerBadge color="green" rotate={3}>
            Green 3
          </StickerBadge>
        </div>
        <EmptyState
          icon={Inbox}
          title="No projects match this filter"
          description="Try another category or clear the search."
          action={<Button variant="neutral">Clear filters</Button>}
        />
        <DashboardPageHeader
          title="Projects Manager"
          description="Reorder portfolio projects, toggle featured flags, and manage case studies."
          badge={{ label: "Section Visible" }}
          actions={<Button>Add project</Button>}
        />
      </SectionContainer>
    </div>
  );
}
