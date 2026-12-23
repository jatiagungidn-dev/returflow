import z from "zod";

const baseItemSchema = z.object({
  sku: z.string().trim().min(1),
  name: z.string().trim().min(1),
  brand: z.string().trim().min(1),
  model: z.string().trim().min(1),
  variant: z.string().trim().min(1).nullish(),
  unit_qty: z.number().int().positive(),
  stock: z.number().int().nonnegative(),
});

export const createItemSchema = baseItemSchema.extend({
  unit_qty: z.number().int().positive().default(1),
  stock: z.number().int().nonnegative().default(0),
});

export const updateItemSchema = baseItemSchema
  .partial()
  .refine((data) => Object.keys(data).length > 0, {
    message: "At least one field must be provided for update",
  });

export const getItemQuerySchema = z.object({
  page: z.coerce.number().int().positive().min(1).default(1),
  limit: z.coerce.number().int().positive().min(1).max(100).default(10),
});

export type CreateItemInput = z.infer<typeof createItemSchema>;
export type UpdateItemInput = z.infer<typeof updateItemSchema>;
export type GetItemQuery = z.infer<typeof getItemQuerySchema>;
