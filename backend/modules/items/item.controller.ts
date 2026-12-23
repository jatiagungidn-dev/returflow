import type { RequestHandler } from "express";
import { itemService } from "./item.service.js";
import type {
  CreateItemInput,
  GetItemQuery,
  UpdateItemInput,
} from "./item.schema.js";

export const getItems: RequestHandler = async (req, res) => {
  const query = req.validated?.query as GetItemQuery;
  const data = await itemService.fetchItems(query);

  res.status(200).json(data);
};

export const getItemById: RequestHandler = async (req, res) => {
  const id = req.validated?.params?.id as string;

  const data = await itemService.fetchItemById(id);

  res.status(200).json({ data: data });
};

export const createItem: RequestHandler = async (req, res) => {
  const body = req.validated?.body as CreateItemInput;

  const data = await itemService.createItem(body);

  res.status(201).json({ data: data });
};

export const updateItem: RequestHandler = async (req, res) => {
  const id = req.validated?.params?.id as string;
  const body = req.validated?.body as UpdateItemInput;

  const data = await itemService.updateItemById(id, body);

  res.status(200).json({ data: data });
};

export const deleteItem: RequestHandler = async (req, res) => {
  const id = req.validated?.params?.id as string;

  await itemService.deleteItemById(id);

  res.status(200).json({ data: { id } });
};
