import { AppError, NotFoundError } from "../../middlewares/AppError.js";
import { itemRepository } from "./item.repository.js";

export const itemService = {
  async fetchItems() {
    return await itemRepository.getAllItems();
  },

  async fetchItemById(id: string) {
    const data = await itemRepository.getItemById(id);

    if (!data) {
      throw new NotFoundError("Item not found");
    }

    return data;
  },

  async createItem(
    sku: string,
    name: string,
    brand: string,
    model: string,
    variant: string,
    unit_qty: number,
    stock: number,
  ) {
    return await itemRepository.createItem(
      sku,
      name,
      brand,
      model,
      variant,
      unit_qty,
      stock,
    );
  },

  async updateItemById(
    id: string,
    sku: string | undefined,
    name: string | undefined,
    brand: string | undefined,
    model: string | undefined,
    variant: string | undefined,
    unit_qty: number | undefined,
    stock: number | undefined,
  ) {
    const result = await itemRepository.updateItemById(
      id,
      sku,
      name,
      brand,
      model,
      variant,
      unit_qty,
      stock,
    );

    if (!result) {
      throw new NotFoundError("Item not found");
    }

    return result;
  },

  async deleteItemById(id: string) {
    const count = await itemRepository.deleteItemById(id);

    if (!count) {
      throw new NotFoundError("Item not found");
    }

    return count;
  },
};
