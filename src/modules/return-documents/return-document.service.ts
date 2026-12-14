import { DatabaseError } from "pg";
import { AppError, NotFoundError } from "../../middlewares/AppError.js";
import { returnDocumentRepository } from "./return-document.repository.js";
import type { CreateReturnDocumentInput } from "./return-document.schema.js";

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
    }
  },
};
