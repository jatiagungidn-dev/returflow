import z from "zod";
import { createReturnDocumentSchema } from "../return-documents/return-document.schema.js";

export const baseReturnItemSchema = z.object({
  item_id: z.uuid(),
  return_document_id: z.uuid(),
  expected_qty: z.number().int().positive(),
  good_qty: z.number().int().nonnegative().nullish(),
  damaged_qty: z.number().int().nonnegative().nullish(),
});

export const createReturnItemSchema = baseReturnItemSchema;

export const updateReturnItemSchema = baseReturnItemSchema
  .omit({ item_id: true, return_document_id: true })
  .partial()
  .strict()
  .refine((data) => Object.keys(data).length > 0, {
    message: "At least one field must be provided for update",
  });

export const createReturnItemBulkSchema = baseReturnItemSchema.omit({
  return_document_id: true,
});

export const createReturnBulkSchema = z.object({
  document: createReturnDocumentSchema,
  items: z
    .array(createReturnItemBulkSchema)
    .min(1, "At least one item must be provided"),
});

export type CreateReturnItemInput = z.infer<typeof createReturnItemSchema>;
export type UpdateReturnItemInput = z.infer<typeof updateReturnItemSchema>;
export type CreateReturnBulkInput = z.infer<typeof createReturnBulkSchema>;
export type CreateReturnDocumentBulkItemInput = Omit<
  CreateReturnItemInput,
  "return_document_id"
>;
