import { Router } from "express";
import {
  createItem,
  deleteItemById,
  getItemById,
  getItems,
  updateItemById,
} from "./item.controller.js";
import { validateId } from "../../middlewares/validateId.js";

const router = Router();

router.get("/", getItems);

router.get("/:id", validateId, getItemById);

router.post("/", createItem);

router.patch("/:id", validateId, updateItemById);

router.delete("/:id", validateId, deleteItemById);

export default router;
