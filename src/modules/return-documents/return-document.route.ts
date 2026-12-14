import { Router } from "express";
import {
  createReturnDocument,
  fetchAllDocuments,
  fetchDocumentById,
} from "./return-document.controller.js";
import { validate } from "../../middlewares/validate.js";
import z from "zod";
import { createReturnDocumentSchema } from "./return-document.schema.js";

const router = Router();

router.get("/", fetchAllDocuments);

router.get("/:id", validate({ params: z.uuid() }), fetchDocumentById);

router.post(
  "/",
  validate({ body: createReturnDocumentSchema }),
  createReturnDocument,
);

export default router;
