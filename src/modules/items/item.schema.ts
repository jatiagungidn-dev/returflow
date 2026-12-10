import z from "zod";

export const createItemSchema = z.object({
  sku: z.string().trim().min(1),
  name: z.string().trim().min(1),
  brand: z.string().trim().min(1),
  model: z.string().trim().min(1),
  variant: z.string().trim(),
  unit_qty: z.number().int().positive().default(1),
  stock: z.number().int().nonnegative().default(0),
});

export const updateItemSchema = createItemSchema.partial();

export type CreateItemInput = z.infer<typeof createItemSchema>;
export type UpdateItemInput = z.infer<typeof updateItemSchema>;
