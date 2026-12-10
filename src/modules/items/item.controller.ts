import type { RequestHandler } from "express";
import { itemService } from "./item.service.js";
import { paramsSchema } from "../../middlewares/paramsSchema.js";

export const get: RequestHandler = async (_req, res) => {
  const data = await itemService.fetchItems();

  res.status(200).json({ data: data });
};

export const getById: RequestHandler = async (req, res) => {
  const parsed = paramsSchema.safeParse(req.params);

  if (!parsed.success) {
    return res.status(400).json({ message: "Invalid ID" });
  }

  const id = parsed.data.id;

  const data = await itemService.fetchItemById(id);

  res.status(200).json({ data: data });
};

export const post: RequestHandler = async (req, res) => {
  const data = await itemService.createItem(req.body);

  res.status(201).json({ data: data });
};
