import { DatabaseError } from "pg";
import { returnItemRepository } from "./return-item.repository.js";
import type { CreateReturnItemInput } from "./return-item.schema.js";
import { AppError, NotFoundError } from "../../errors/customErrors.js";

export const returnItemService = {
  async getAllReturnItems() {
    return await returnItemRepository.getAllReturnItems();
  },

  async createReturnItem(input: CreateReturnItemInput) {
    try {
      const result = await returnItemRepository.createReturnItem(input);

      return result;
    } catch (err) {
      if (err instanceof DatabaseError && err.code === "23503") {
        throw new NotFoundError("Invalid item id or return document id");
      }

      if (err instanceof DatabaseError && err.code === "23505") {
        throw new AppError("Unique field cannot be duplicated", 409);
      }

      throw err;
    }
  },
};
