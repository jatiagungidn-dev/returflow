import type { ErrorRequestHandler } from "express";
import { AppError } from "./AppError.js";
import { DatabaseError } from "pg";

export const errorHandler: ErrorRequestHandler = (err, _req, res, _next) => {
  if (err instanceof AppError) {
    return res.status(err.status).json({ message: err.message });
  }

  if (err instanceof DatabaseError && err.code === "23505") {
    return res.status(400).json({ message: "SKU already exists" });
  }
  console.error(err);

  res.status(500).json({ message: "Something went wrong." });
};
