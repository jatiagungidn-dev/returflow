import z from "zod";

const baseReturnDocument = z.object({
  document_number: z.string().trim().min(1),
  notes: z.string().trim().min(1).nullish(),
  returned_from: z.string().trim().min(1),
  received_date: z.iso.date(),
  status: z.enum(["PENDING", "MATCHED", "DISCREPANCY"]),
});

export const createReturnDocumentSchema = baseReturnDocument.extend({
  status: z.enum(["PENDING", "MATCHED", "DISCREPANCY"]).default("PENDING"),
});

export const updateReturnDocumentSchema = baseReturnDocument
  .partial()
  .refine((data) => Object.keys(data).length > 0, {
    message: "At least one field must be provided for update",
  });

export type CreateReturnDocumentInput = z.infer<
  typeof createReturnDocumentSchema
>;
export type UpdateReturnDocumentInput = z.infer<
  typeof updateReturnDocumentSchema
>;
