import type { FieldValues, Path, UseFormReturn } from "react-hook-form";
import { z } from "zod";
import { AdminApiError } from "@/lib/admin-api";

const flattenedErrors = z.object({
  formErrors: z.array(z.string()).default([]),
  fieldErrors: z.record(z.string(), z.array(z.string()).optional()).default({}),
});

/**
 * Maps a server VALIDATION_ERROR (`details.fieldErrors`) onto the form's fields.
 * Anything else becomes `root.server`. Returns true if the error was an API error.
 */
export function applyServerErrors<T extends FieldValues>(form: UseFormReturn<T>, err: unknown): boolean {
  if (!(err instanceof AdminApiError)) return false;

  const parsed = flattenedErrors.safeParse(err.details);
  const fieldErrors = parsed.success ? parsed.data.fieldErrors : {};
  let mapped = 0;
  for (const [name, messages] of Object.entries(fieldErrors)) {
    const message = messages?.[0];
    if (!message) continue;
    form.setError(name as Path<T>, { type: "server", message });
    mapped++;
  }
  if (mapped === 0) {
    form.setError("root.server", { type: "server", message: parsed.success ? (parsed.data.formErrors[0] ?? err.message) : err.message });
  }
  return true;
}
