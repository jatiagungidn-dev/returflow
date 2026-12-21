import z from "zod";

export const baseReturnItemSchema = z.object({
  item_id: z.string().uuid(),
  return_document_id: z.string().uuid(),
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

export type CreateReturnItemInput = z.infer<typeof createReturnItemSchema>;
export type UpdateReturnItemInput = z.infer<typeof updateReturnItemSchema>;
