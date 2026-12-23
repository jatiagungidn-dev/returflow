import type { RequestHandler } from "express";
import { type ZodType } from "zod";
import { BadRequestError } from "../errors/customErrors.js";

type ValidationRequest = {
  params?: ZodType<Record<string, unknown>>;
  body?: ZodType;
  query?: ZodType<Record<string, unknown>>;
};

export const validate =
  (schema: ValidationRequest): RequestHandler =>
  (req, _res, next) => {
    req.validated = {};

    if (schema.params) {
      const parsed = schema.params.safeParse(req.params);

      if (!parsed.success) {
        throw new BadRequestError(
          "Invalid request params",
          parsed.error.flatten(),
        );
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
    }

    if (schema.query) {
      const parsed = schema.query.safeParse(req.query);

      if (!parsed.success) {
        throw new BadRequestError(
          "Invalid request query",
          parsed.error.flatten(),
        );
      }

      req.validated.query = parsed.data;
    }

    next();
  };
