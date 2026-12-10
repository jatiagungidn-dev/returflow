import z from "zod";
import type { RequestHandler } from "express";

export const validateId: RequestHandler = (req, res, next) => {
  const paramsSchema = z.object({
    id: z.string().uuid(),
  });

  const parsed = paramsSchema.safeParse(req.params);
  if (!parsed.success) {
    return res.status(400).json({ message: "Invalid ID" });
  }

  res.locals.id = parsed.data.id;

  next();
};
