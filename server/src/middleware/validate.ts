import { ApiError } from "@/utils/apiError";
import type { RequestHandler } from "express";
import { z } from "zod";

type Schemas = { body?: z.ZodType; query?: z.ZodType; params?: z.ZodType };

export function validate(schemas: Schemas): RequestHandler {
  return (req, res, next) => {
    for (const part of ["body", "query", "params"] as const) {
      const schema = schemas[part];
      if (!schema) continue;
      const result = schema.safeParse(req[part]);
      if (!result.success) {
        throw new ApiError(
          400,
          "VALIDATION_ERROR",
          "Invalid input",
          z.flattenError(result.error),
        );
      }
      res.locals[part] = result.data;
    }
    next();
  };
}
