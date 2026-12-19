import type { RequestHandler } from "express";
import { returnDocumentService } from "./return-document.service.js";
import type {
  CreateReturnDocumentInput,
  UpdateReturnDocumentInput,
} from "./return-document.schema.js";

export const fetchAllDocuments: RequestHandler = async (_req, res) => {
  const result = await returnDocumentService.getAllDocuments();

  res.status(200).json({ count: result.length, data: result });
};

export const fetchDocumentById: RequestHandler = async (req, res) => {
  const id = req.validated?.params?.id as string;

  const result = await returnDocumentService.getDocumentById(id);

  res.status(200).json({ data: result });
};

export const createReturnDocument: RequestHandler = async (req, res) => {
  const body = req.validated?.body as CreateReturnDocumentInput;

  const result = await returnDocumentService.createReturnDocument(body);

  res.status(201).json({ data: result });
};

export const updateReturnDocument: RequestHandler = async (req, res) => {
  const id = req.validated?.params?.id as string;
  const body = req.validated?.body as UpdateReturnDocumentInput;

  const result = await returnDocumentService.updateReturnDocumentById(id, body);

  res.status(200).json({ data: result });
};

export const deleteReturnDocument: RequestHandler = async (req, res) => {
  const id = req.validated?.params?.id as string;

  await returnDocumentService.deleteReturnDocumentById(id);

  res.status(200).json({ data: { id } });
};
