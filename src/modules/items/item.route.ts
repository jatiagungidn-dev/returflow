import { Router } from "express";
import {
  createItem,
  deleteItemById,
  getItemById,
  getItems,
  updateItemById,
} from "./item.controller.js";
import { validateId } from "../../middlewares/validateId.js";
import { validateBody } from "../../middlewares/validateBody.js";
import { createItemSchema, updateItemSchema } from "./item.schema.js";

const router = Router();

router.get("/", getItems);

router.get("/:id", validateId, getItemById);

router.post("/", validateBody(createItemSchema), createItem);

router.patch(
  "/:id",
  validateId,
  validateBody(updateItemSchema),
  updateItemById,
);

router.delete("/:id", validateId, deleteItemById);

export default router;
