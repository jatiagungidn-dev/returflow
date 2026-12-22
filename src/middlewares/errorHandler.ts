import type { ErrorRequestHandler } from "express";
import { AppError } from "../errors/customErrors.js";
import { logger } from "../config/logger.js";

export const errorHandler: ErrorRequestHandler = (err, req, res, _next) => {
  if (err instanceof AppError) {
    logger.warn(
      {
        status: err.status,
        method: req.method,
        path: req.originalUrl,
        details: err.details,
      },
      err.message,
    );

    return res.status(err.status).json({
      message: err.message,
      ...(err.details !== undefined && { details: err.details }),
    });
  }

  logger.error(
    {
      err,
      method: req.method,
      path: req.originalUrl,
    },
    "Unhandled internal server error",
  );

  res.status(500).json({ message: "Internal server error" });
};
