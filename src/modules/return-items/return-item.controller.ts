import type { RequestHandler } from "express";
import { returnItemService } from "./return-item.service.js";
import type { CreateReturnItemInput } from "./return-item.schema.js";

export const getAllReturnItems: RequestHandler = async (_req, res) => {
  const result = await returnItemService.getAllReturnItems();

  res.status(200).json({ count: result.length, data: result });
};

export const createReturnItem: RequestHandler = async (req, res) => {
  const body = req.validated?.body as CreateReturnItemInput;

  const result = await returnItemService.createReturnItem(body);

  res.status(201).json({ data: result });
};
