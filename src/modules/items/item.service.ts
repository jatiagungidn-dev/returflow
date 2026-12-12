import { DatabaseError } from "pg";
import { AppError, NotFoundError } from "../../middlewares/AppError.js";
import { itemRepository } from "./item.repository.js";
import type { CreateItemInput, UpdateItemInput } from "./item.schema.js";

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

  async createItem(input: CreateItemInput) {
    try {
      return await itemRepository.createItem(input);
    } catch (err) {
      if (err instanceof DatabaseError && err.code === "23505") {
        throw new AppError("Unique field cannot be duplicated", 409);
      }

      throw err;
    }
  },

  async updateItemById(id: string, input: UpdateItemInput) {
    try {
      const result = await itemRepository.updateItemById(id, input);

      if (!result) {
        throw new NotFoundError("Item not found");
      }

      return result;
    } catch (err) {
      if (err instanceof DatabaseError && err.code === "23505") {
        throw new AppError("Unique field cannot be duplicated", 409);
      }

      throw err;
    }
  },

  async deleteItemById(id: string) {
    const count = await itemRepository.deleteItemById(id);

    if (!count) {
      throw new NotFoundError("Item not found");
    }

    return count;
  },
};
