import { pool } from "../../config/db.js";
import type { CreateReturnDocumentInput } from "./return-document.schema.js";

export const returnDocumentRepository = {
  async getAllDocuments() {
    const result = await pool.query(`
        SELECT
            id,
            document_number,
            notes,
            returned_from,
            received_date::text AS received_date,
            status,
            created_at,
            updated_at
        FROM return_documents
    `);

    return result.rows;
  },

  async getReturnDocumentById(id: string) {
    const result = await pool.query(
      `
        SELECT
            id,
            document_number,
            notes,
            returned_from,
            received_date::text AS received_date,
            status,
            created_at,
            updated_at
        FROM return_documents
        WHERE id = $1
    `,
      [id],
    );

    return result.rows[0] ?? null;
  },

  async createReturnDocument(input: CreateReturnDocumentInput) {
    const result = await pool.query(
      `
        INSERT INTO return_documents
            (document_number, notes, returned_from, received_date, status)
        VALUES ($1, $2, $3, $4, $5)
        RETURNING
            id,
            document_number,
            notes,
            returned_from,
            received_date::text AS received_date,
            status,
            created_at,
            updated_at
    `,
      [
        input.document_number,
        input.notes,
        input.returned_from,
        input.received_date,
        input.status,
      ],
    );

    return result.rows[0];
  },
};
