import { Router } from "express";
import z from "zod";
import { validate } from "../../middlewares/validate.js";
import {
  createReturnBulkSchema,
  createReturnItemSchema,
  updateReturnItemSchema,
} from "./return-item.schema.js";
import {
  createReturnItem,
  createReturnItemsBulk,
  deleteReturnItemById,
  getAllReturnItems,
  getReturnItemById,
  getReturnItemByReturnDocument,
  updateReturnItemById,
} from "./return-item.controller.js";

const router = Router();

router.get("/", getAllReturnItems);

router.get(
  "/:id",
  validate({ params: z.object({ id: z.uuid() }) }),
  getReturnItemById,
);

router.get(
  "/return-documents/:id",
  validate({ params: z.object({ id: z.uuid() }) }),
  getReturnItemByReturnDocument,
);

router.post("/", validate({ body: createReturnItemSchema }), createReturnItem);

router.post(
  "/bulk",
  validate({ body: createReturnBulkSchema }),
  createReturnItemsBulk,
);

router.patch(
  "/:id",
  validate({
    params: z.object({ id: z.uuid() }),
    body: updateReturnItemSchema,
  }),
  updateReturnItemById,
);

router.delete(
  "/:id",
  validate({ params: z.object({ id: z.uuid() }) }),
  deleteReturnItemById,
);
export default router;
