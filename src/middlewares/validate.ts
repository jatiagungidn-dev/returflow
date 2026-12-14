import type { RequestHandler } from "express";
import { z, type ZodType } from "zod";
import { BadRequestError } from "./AppError.js";

type ValidationRequest = {
  params?: ZodType;
  body?: ZodType;
};

export const validate =
  (schema: ValidationRequest): RequestHandler =>
  (req, res, next) => {
    if (schema.params) {
      const paramsSchema = z.object({
        id: schema.params,
      });

      const parsed = paramsSchema.safeParse(req.params);

      if (!parsed.success) {
        throw new BadRequestError("Invalid ID");
      }

      res.locals.id = parsed.data.id;
    }

    if (schema.body) {
      const parsed = schema.body.safeParse(req.body);

      if (!parsed.success) {
        throw new BadRequestError(
          "Invalid request body data",
          parsed.error.flatten(),
        );
      }

      req.body = parsed.data;
    }

    next();
  };
