import type { RequestHandler } from "express";
import { returnDocumentService } from "./return-document.service.js";
import type { CreateReturnDocumentInput } from "./return-document.schema.js";

export const fetchAllDocuments: RequestHandler = async (_req, res) => {
  const result = await returnDocumentService.getAllDocuments();

  res.status(200).json({ data: result });
};

export const fetchDocumentById: RequestHandler = async (_req, res) => {
  const id = res.locals.id;

  const result = await returnDocumentService.getDocumentById(id);

  res.status(200).json({ data: result });
};

export const createReturnDocument: RequestHandler = async (req, res) => {
  const result = await returnDocumentService.createReturnDocument(
    req.body as CreateReturnDocumentInput,
  );

  res.status(201).json({ data: result });
};
