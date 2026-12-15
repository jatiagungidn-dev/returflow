import { Router } from "express";
import {
  createItem,
  deleteItemById,
  getItemById,
  getItems,
  updateItemById,
} from "./item.controller.js";
import { createItemSchema, updateItemSchema } from "./item.schema.js";
import { validate } from "../../middlewares/validate.js";
import z from "zod";

const router = Router();

router.get("/", getItems);

router.get(
  "/:id",
  validate({ params: z.object({ id: z.string().uuid() }) }),
  getItemById,
);

router.post("/", validate({ body: createItemSchema }), createItem);

router.patch(
  "/:id",
  validate({
    params: z.object({ id: z.string().uuid() }),
    body: updateItemSchema,
  }),
  updateItemById,
);

router.delete(
  "/:id",
  validate({ params: z.object({ id: z.string().uuid() }) }),
  deleteItemById,
);

export default router;
