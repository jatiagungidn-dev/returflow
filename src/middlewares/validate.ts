import type { RequestHandler } from "express";
import { type ZodType } from "zod";
import { BadRequestError } from "../errors/customErrors.js";

type ValidationRequest = {
  params?: ZodType<Record<string, unknown>>;
  body?: ZodType;
};

export const validate =
  (schema: ValidationRequest): RequestHandler =>
  (req, _res, next) => {
    req.validated = {};

    if (schema.params) {
      const parsed = schema.params.safeParse(req.params);

      if (!parsed.success) {
        throw new BadRequestError("Invalid request params");
      }

      req.validated.params = parsed.data;
    }

    if (schema.body) {
      const parsed = schema.body.safeParse(req.body);

      if (!parsed.success) {
        throw new BadRequestError(
          "Invalid request body data",
          parsed.error.flatten(),
        );
      }

      req.validated.body = parsed.data;
      req.body = parsed.data;
    }

    next();
  };
