"use client";

import { Check, X, type LucideIcon } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Spinner } from "@/components/ui/spinner";
import { cn } from "@/lib/utils";

type EditorDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  icon: LucideIcon;
  title: string;
  subtitle?: string;
  /** Called on submit (Save button or Enter). Wrap with `form.handleSubmit(...)`. */
  onSave: () => void;
  saving?: boolean;
  /** When true, closing asks "Discard changes?" first. */
  dirty?: boolean;
  saveLabel?: string;
  /** Extra classes for the dialog box (e.g. a narrower max width) and the header icon tile. */
  contentClassName?: string;
  iconClassName?: string;
  /** Optional extra footer button between Cancel and the main one (e.g. "Save Draft"). */
  secondaryAction?: { label: string; onClick: () => void; icon?: LucideIcon };
  saveIcon?: LucideIcon;
  children: React.ReactNode;
};

export function EditorDialog({
  open,
  onOpenChange,
  icon: Icon,
  title,
  subtitle,
  onSave,
  saving = false,
  dirty = false,
  saveLabel = "Save",
  contentClassName,
  iconClassName,
  secondaryAction,
  saveIcon: SaveIcon = Check,
  children,
}: EditorDialogProps) {
  const [confirmDiscard, setConfirmDiscard] = useState(false);

  const requestClose = (next: boolean) => {
    if (next || !dirty) return onOpenChange(next);
    setConfirmDiscard(true);
  };

  return (
    <>
      <Dialog open={open} onOpenChange={requestClose}>
        <DialogContent showCloseButton={false} className={cn("flex max-h-[90vh] flex-col gap-0 bg-secondary-background p-0 sm:max-w-3xl", contentClassName)}>
          <form
            className="flex min-h-0 flex-1 flex-col"
            onSubmit={(e) => {
              e.preventDefault();
              onSave();
            }}
          >
            <DialogHeader className="gap-0 border-b-2 border-border bg-background px-4 py-4 text-left sm:px-6">
              <div className="flex items-center justify-between gap-4">
                <div className="flex min-w-0 items-center gap-2">
                  <span className={cn("flex size-9 shrink-0 items-center justify-center rounded-base border-2 border-border bg-main text-main-foreground shadow-[2px_2px_0_0_var(--border)]", iconClassName)}>
                    <Icon aria-hidden="true" className="size-5" />
                  </span>
                  <div className="min-w-0">
                    <DialogTitle className="font-heading text-[22px]/7 tracking-normal">{title}</DialogTitle>
                    {subtitle ? <DialogDescription className="text-xs text-muted-foreground">{subtitle}</DialogDescription> : null}
                  </div>
                </div>
                <DialogClose
                  aria-label="Close"
                  className="flex size-11 shrink-0 items-center justify-center rounded-base border-2 border-border bg-secondary-background shadow-[2px_2px_0_0_var(--border)] focus-visible:outline-2 focus-visible:outline-offset-2"
                >
                  <X aria-hidden="true" className="size-5" />
                </DialogClose>
              </div>
            </DialogHeader>

            <div className="min-h-0 flex-1 overflow-y-auto p-4 sm:p-6">{children}</div>

            <DialogFooter className="border-t-2 border-border bg-background px-4 py-4 sm:px-6">
              <Button type="button" variant="neutral" onClick={() => requestClose(false)}>
                Cancel
              </Button>
              {secondaryAction ? (
                <Button type="button" variant="neutral" disabled={saving} onClick={secondaryAction.onClick}>
                  {secondaryAction.icon ? <secondaryAction.icon aria-hidden="true" /> : null}
                  {secondaryAction.label}
                </Button>
              ) : null}
              <Button type="submit" disabled={saving}>
                {saving ? <Spinner aria-hidden="true" /> : <SaveIcon aria-hidden="true" />}
                {saveLabel}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <AlertDialog open={confirmDiscard} onOpenChange={setConfirmDiscard}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Discard changes?</AlertDialogTitle>
            <AlertDialogDescription>You have unsaved changes that will be lost.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Keep editing</AlertDialogCancel>
            <AlertDialogAction onClick={() => onOpenChange(false)}>Discard</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
