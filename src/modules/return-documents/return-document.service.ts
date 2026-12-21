import { DatabaseError } from "pg";
import { AppError, NotFoundError } from "../../errors/customErrors.js";
import { returnDocumentRepository } from "./return-document.repository.js";
import type {
  CreateReturnDocumentInput,
  UpdateReturnDocumentInput,
} from "./return-document.schema.js";

export const returnDocumentService = {
  async getAllDocuments() {
    return await returnDocumentRepository.getAllDocuments();
  },

  async getDocumentById(id: string) {
    const result = await returnDocumentRepository.getReturnDocumentById(id);

    if (!result) {
      throw new NotFoundError("Return document not found");
    }

    return result;
  },

  async createReturnDocument(input: CreateReturnDocumentInput) {
    try {
      return await returnDocumentRepository.createReturnDocument(input);
    } catch (err) {
      if (err instanceof DatabaseError && err.code === "23505") {
        throw new AppError("Unique field cannot be duplicated", 409);
      }

      throw err;
    }
  },

  async updateReturnDocumentById(id: string, input: UpdateReturnDocumentInput) {
    try {
      const result = await returnDocumentRepository.updateReturnDocumentById(
        id,
        input,
      );

      if (!result) {
        throw new NotFoundError("Return document not found");
      }

      return result;
    } catch (err) {
      if (err instanceof DatabaseError && err.code === "23505") {
        throw new AppError("Unique field cannot be duplicated", 409);
      }

      throw err;
    }
  },

  async deleteReturnDocumentById(id: string) {
    try {
      const result =
        await returnDocumentRepository.deleteReturnDocumentById(id);

      if (!result) {
        throw new NotFoundError("Return document not found");
      }

      return result;
    } catch (err) {
      if (err instanceof DatabaseError && err.code === "23503") {
        throw new AppError(
          "Cannot delete return document because it still contains return items",
          409,
        );
      }

      throw err;
    }
  },
};
