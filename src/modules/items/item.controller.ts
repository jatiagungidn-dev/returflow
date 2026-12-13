import type { RequestHandler } from "express";
import { itemService } from "./item.service.js";
import type { CreateItemInput, UpdateItemInput } from "./item.schema.js";

export const getItems: RequestHandler = async (_req, res) => {
  const data = await itemService.fetchItems();

  res.status(200).json({ data: data });
};

export const getItemById: RequestHandler = async (_req, res) => {
  const id = res.locals.id;

  const data = await itemService.fetchItemById(id);

  res.status(200).json({ data: data });
};

export const createItem: RequestHandler = async (req, res) => {
  const data = await itemService.createItem(req.body as CreateItemInput);

  res.status(201).json({ data: data });
};

export const updateItemById: RequestHandler = async (req, res) => {
  const id = res.locals.id;

  const data = await itemService.updateItemById(
    id,
    req.body as UpdateItemInput,
  );

  res.status(200).json({ data: data });
};

export const deleteItemById: RequestHandler = async (_req, res) => {
  const id = res.locals.id;

  await itemService.deleteItemById(id);

  console.log(id);

  res.status(200).json({ data: id });
};
