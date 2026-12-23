import { Router } from "express";
import {
  createItem,
  deleteItem,
  getItemById,
  getItems,
  updateItem,
} from "./item.controller.js";
import {
  createItemSchema,
  getItemQuerySchema,
  updateItemSchema,
} from "./item.schema.js";
import { validate } from "../../middlewares/validate.js";
import z from "zod";

const router = Router();

router.get("/", validate({ query: getItemQuerySchema }), getItems);

router.get(
  "/:id",
  validate({ params: z.object({ id: z.uuid() }) }),
  getItemById,
);

router.post("/", validate({ body: createItemSchema }), createItem);

router.patch(
  "/:id",
  validate({
    params: z.object({ id: z.uuid() }),
    body: updateItemSchema,
  }),
  updateItem,
);

router.delete(
  "/:id",
  validate({ params: z.object({ id: z.uuid() }) }),
  deleteItem,
);

export default router;
