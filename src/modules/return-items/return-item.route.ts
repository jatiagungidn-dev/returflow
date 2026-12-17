import { Router } from "express";
import z from "zod";
import { validate } from "../../middlewares/validate.js";
import { createReturnItemSchema } from "./return-item.schema.js";
import {
  createReturnItem,
  getAllReturnItems,
} from "./return-item.controller.js";

const router = Router();

router.get("/", getAllReturnItems);

router.post("/", validate({ body: createReturnItemSchema }), createReturnItem);

export default router;
