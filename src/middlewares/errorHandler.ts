import type { ErrorRequestHandler } from "express";
import { AppError } from "./AppError.js";

export const errorHandler: ErrorRequestHandler = (err, _req, res, _next) => {
  if (err instanceof AppError) {
    return res.status(err.status).json({
      message: err.message,
      ...(err.details !== undefined && { details: err.details }),
    });
  }

  console.error(err);

  res.status(500).json({ message: "Internal server error" });
};
