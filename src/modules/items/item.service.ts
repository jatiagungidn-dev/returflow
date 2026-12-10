import { AppError, NotFoundError } from "../../middlewares/AppError.js";
import { itemRepository } from "./item.repository.js";
import { createItemSchema, type CreateItemInput } from "./item.schema.js";

export const itemService = {
  async fetchItems() {
    const data = await itemRepository.getAllItems();
    return data;
  },

  async fetchItemById(id: string) {
    const data = await itemRepository.getItemById(id);

    if (!data) {
      throw new NotFoundError("Item not found");
    }

    return data;
  },

  async createItem(input: CreateItemInput) {
    const parsed = createItemSchema.safeParse(input);

    if (!parsed.success) {
      throw new AppError("Invalid item data", 400);
    }

    const result = await itemRepository.createItem(
      parsed.data.sku,
      parsed.data.name,
      parsed.data.brand,
      parsed.data.model,
      parsed.data.variant,
      parsed.data.unit_qty,
      parsed.data.stock,
    );

    return result;
  },
};
