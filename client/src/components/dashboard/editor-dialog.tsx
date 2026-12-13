"use client";

import { Check, type LucideIcon } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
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
        <DialogContent className={cn("flex max-h-[90vh] flex-col gap-0 p-0 sm:max-w-3xl", contentClassName)}>
          <form
            className="flex min-h-0 flex-1 flex-col"
            onSubmit={(e) => {
              e.preventDefault();
              onSave();
            }}
          >
            <DialogHeader className="border-b-2 border-border p-6 pr-14">
              <div className="flex items-center gap-3">
                <span className={cn("flex size-10 shrink-0 items-center justify-center rounded-base border-2 border-border bg-main text-main-foreground", iconClassName)}>
                  <Icon aria-hidden="true" className="size-5" />
                </span>
                <div className="min-w-0">
                  <DialogTitle>{title}</DialogTitle>
                  {subtitle ? <DialogDescription>{subtitle}</DialogDescription> : null}
                </div>
              </div>
            </DialogHeader>

            <div className="min-h-0 flex-1 overflow-y-auto p-6">{children}</div>

            <DialogFooter className="border-t-2 border-border bg-background p-4">
              <Button type="button" variant="neutral" onClick={() => requestClose(false)}>
                Cancel
              </Button>
              <Button type="submit" disabled={saving}>
                {saving ? <Spinner aria-hidden="true" /> : <Check aria-hidden="true" />}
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
