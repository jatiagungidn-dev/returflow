import type { RequestHandler } from "express";
import { returnItemService } from "./return-item.service.js";
import type {
  CreateReturnBulkInput,
  CreateReturnItemInput,
  UpdateReturnItemInput,
} from "./return-item.schema.js";

export const getAllReturnItems: RequestHandler = async (_req, res) => {
  const result = await returnItemService.getAllReturnItems();

  res.status(200).json({ count: result.length, data: result });
};

export const getReturnItemById: RequestHandler = async (req, res) => {
  const id = req.validated?.params?.id as string;

  const result = await returnItemService.getReturnItemById(id);

  res.status(200).json({ data: result });
};

export const getReturnItemByReturnDocument: RequestHandler = async (
  req,
  res,
) => {
  const id = req.validated?.params?.id as string;

  const result = await returnItemService.getReturnItemByReturnDocument(id);

  res.status(200).json({ data: result });
};

export const createReturnItemsBulk: RequestHandler = async (req, res) => {
  const { document, items } = req.validated?.body as CreateReturnBulkInput;

  const result = await returnItemService.createReturnItemsBulk(document, items);

  res.status(201).json({ data: result });
};

export const createReturnItem: RequestHandler = async (req, res) => {
  const body = req.validated?.body as CreateReturnItemInput;

  const result = await returnItemService.createReturnItem(body);

  res.status(201).json({ data: result });
};

export const updateReturnItemById: RequestHandler = async (req, res) => {
  const id = req.validated?.params?.id as string;
  const body = req.validated?.body as UpdateReturnItemInput;

  const result = await returnItemService.updateReturnItemById(id, body);

  res.status(200).json({ data: result });
};

export const deleteReturnItemById: RequestHandler = async (req, res) => {
  const id = req.validated?.params?.id as string;

  await returnItemService.deleteReturnItemById(id);

  res.status(200).json({ data: { id } });
};
