import { DatabaseError } from "pg";
import { returnItemRepository } from "./return-item.repository.js";
import type {
  CreateReturnDocumentBulkItemInput,
  CreateReturnItemInput,
  UpdateReturnItemInput,
} from "./return-item.schema.js";
import {
  AppError,
  ConflictError,
  NotFoundError,
} from "../../errors/customErrors.js";
import type { CreateReturnDocumentInput } from "../return-documents/return-document.schema.js";
import { pool } from "../../config/db.js";

export const returnItemService = {
  async getAllReturnItems() {
    return await returnItemRepository.getAllReturnItems();
  },

  async getReturnItemById(id: string) {
    const result = await returnItemRepository.getReturnItemById(id);

    if (!result) {
      throw new NotFoundError("Return item not found");
    }

    return result;
  },

  async getReturnItemByReturnDocument(id: string) {
    const result =
      await returnItemRepository.getReturnItemByReturnDocumentId(id);

    if (!result) {
      throw new NotFoundError("Return document not found");
    }

    return result;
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

  async createReturnItemsBulk(
    document: CreateReturnDocumentInput,
    items: CreateReturnDocumentBulkItemInput[],
  ) {
    const client = await pool.connect();

    try {
      await client.query("BEGIN");

      const returnDocument =
        await returnItemRepository.createReturnDocumentBulk(client, document);

      const insertedItems = [];

      for (const item of items) {
        const result = await returnItemRepository.createReturnItemsBulk(
          client,
          returnDocument.id,
          item,
        );

        insertedItems.push(result);
      }

      await client.query("COMMIT");

      return { document: returnDocument, items: insertedItems };
    } catch (err) {
      await client.query("ROLLBACK");
      throw err;
    } finally {
      client.release();
    }
  },

  async updateReturnItemById(id: string, input: UpdateReturnItemInput) {
    const result = await returnItemRepository.updateReturnItemById(id, input);

    if (!result) {
      throw new NotFoundError("Return item not found");
    }

    return result;
  },

  async deleteReturnItemById(id: string) {
    const result = await returnItemRepository.deleteReturnItemById(id);

    if (!result) {
      throw new NotFoundError("Return item not found");
    }

    return result;
  },
};
