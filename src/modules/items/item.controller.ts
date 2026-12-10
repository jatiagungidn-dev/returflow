import type { RequestHandler } from "express";
import { itemService } from "./item.service.js";
import { createItemSchema, updateItemSchema } from "./item.schema.js";

export const getItems: RequestHandler = async (_req, res) => {
  const data = await itemService.fetchItems();

  console.log("[Get all items]:", data);

  res.status(200).json({ data: data });
};

export const getItemById: RequestHandler = async (_req, res) => {
  const id = res.locals.id;

  const data = await itemService.fetchItemById(id);

  console.log("[Get item by id]:", data);

  res.status(200).json({ data: data });
};

export const createItem: RequestHandler = async (req, res) => {
  const parsed = createItemSchema.safeParse(req.body);

  if (!parsed.success) {
    return res.status(400).json({ message: "Invalid item data" });
  }

  const { sku, name, brand, model, variant, unit_qty, stock } = parsed.data;

  const data = await itemService.createItem(
    sku,
    name,
    brand,
    model,
    variant,
    unit_qty,
    stock,
  );

  console.log("[Create item]:", data);

  res.status(201).json({ data: data });
};

export const updateItemById: RequestHandler = async (req, res) => {
  const id = res.locals.id;

  const parsed = updateItemSchema.safeParse(req.body);

  if (!parsed.success) {
    return res.status(400).json({ message: "Invalid item data" });
  }

  const { sku, name, brand, model, variant, unit_qty, stock } = parsed.data;

  const data = await itemService.updateItemById(
    id,
    sku,
    name,
    brand,
    model,
    variant,
    unit_qty,
    stock,
  );

  console.log("[Update item]:", data);

  res.status(200).json({ data: data });
};

export const deleteItemById: RequestHandler = async (_req, res) => {
  const id = res.locals.id;

  await itemService.deleteItemById(id);

  res.status(200).json({ id: id });
};
