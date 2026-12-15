import { AlertTriangle, Inbox, RotateCcw, type LucideIcon } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { AdminApiError } from "@/lib/admin-api";
import { cn } from "@/lib/utils";

/** One error block for every dashboard page: what failed, the reason, and an optional retry. */
export function DashboardError({ what, error, onRetry, className }: { what: string; error?: unknown; onRetry?: () => void; className?: string }) {
  const reason = error instanceof AdminApiError ? error.message : error instanceof Error ? error.message : null;
  return (
    <Alert variant="destructive" className={className}>
      <AlertDescription className="flex flex-wrap items-center justify-between gap-3 text-white">
        <span className="flex min-w-0 items-start gap-2">
          <AlertTriangle aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
          <span>
            <b>Could not load {what}.</b>
            {reason ? <span className="block text-sm opacity-90">{reason}</span> : null}
          </span>
        </span>
        {onRetry ? (
          <Button type="button" size="sm" variant="neutral" onClick={onRetry}>
            <RotateCcw aria-hidden="true" />
            Try again
          </Button>
        ) : null}
      </AlertDescription>
    </Alert>
  );
}

/** One "nothing here" block for every dashboard list: icon, title and a hint on what to do next. */
export function DashboardEmpty({ title, description, icon: Icon = Inbox, className }: { title: string; description?: string; icon?: LucideIcon; className?: string }) {
  return (
    <div className={cn("flex flex-col items-center gap-2 rounded-base border-2 border-dashed border-border bg-secondary-background p-10 text-center text-muted-foreground", className)}>
      <Icon aria-hidden="true" className="size-8" />
      <p className="font-bold text-foreground">{title}</p>
      {description ? <p className="text-sm">{description}</p> : null}
    </div>
  );
}
