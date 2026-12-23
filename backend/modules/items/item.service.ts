import { DatabaseError } from "pg";
import { AppError, NotFoundError } from "../../errors/customErrors.js";
import { itemRepository } from "./item.repository.js";
import type {
  CreateItemInput,
  GetItemQuery,
  UpdateItemInput,
} from "./item.schema.js";

export const itemService = {
  async fetchItems(query: GetItemQuery) {
    const { rows, total } = await itemRepository.getAllItems(
      query.page,
      query.limit,
    );

    const totalPages = Math.ceil(total / query.limit);

    return {
      data: rows,
      pagination: {
        page: query.page,
        limit: query.limit,
        total,
        total_pages: totalPages,
      },
    };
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
    try {
      const data = await itemRepository.deleteItemById(id);

      if (!data) {
        throw new NotFoundError("Item not found");
      }

      return data;
    } catch (err) {
      if (err instanceof DatabaseError && err.code === "23503") {
        throw new AppError(
          "Cannot delete item because it is referenced by return items",
          409,
        );
      }
      throw err;
    }
  },
};
