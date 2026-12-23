import type { PoolClient } from "pg";
import { pool } from "../../config/db.js";
import type { CreateReturnDocumentInput } from "../return-documents/return-document.schema.js";
import type {
  CreateReturnDocumentBulkItemInput,
  CreateReturnItemInput,
  UpdateReturnItemInput,
} from "./return-item.schema.js";

export const returnItemRepository = {
  async getAllReturnItems() {
    const result = await pool.query(`
        SELECT
            ri.id,
            ri.item_id,
            ri.return_document_id,
            ri.expected_qty,
            ri.good_qty,
            ri.damaged_qty,
            COALESCE(ri.good_qty, 0) + COALESCE(ri.damaged_qty, 0) AS total_qty,
            i.name,
            i.brand,
            i.model,
            rd.returned_from
        FROM return_items ri
        JOIN items i ON ri.item_id = i.id
        JOIN return_documents rd ON ri.return_document_id = rd.id
    `);

    return result.rows;
  },

  async getReturnItemById(id: string) {
    const result = await pool.query(
      `
        SELECT
            ri.id,
            ri.item_id,
            ri.return_document_id,
            ri.expected_qty,
            ri.good_qty,
            ri.damaged_qty,
            COALESCE(ri.good_qty, 0) + COALESCE(ri.damaged_qty, 0) AS total_qty,
            i.name,
            i.brand,
            i.model,
            rd.returned_from
        FROM return_items ri
        JOIN items i ON ri.item_id = i.id
        JOIN return_documents rd ON ri.return_document_id = rd.id
        WHERE ri.id = $1
    `,
      [id],
    );

    return result.rows[0] ?? null;
  },

  async getReturnItemByReturnDocumentId(returnDocumentId: string) {
    const result = await pool.query(
      `
        SELECT
            ri.id,
            ri.item_id,
            ri.return_document_id,
            ri.expected_qty,
            ri.good_qty,
            ri.damaged_qty,
            COALESCE(ri.good_qty, 0) + COALESCE(ri.damaged_qty, 0) AS total_qty,
            i.name,
            i.brand,
            i.model
        FROM return_items ri
        JOIN items i ON ri.item_id = i.id
        WHERE ri.return_document_id = $1
    `,
      [returnDocumentId],
    );

    return result.rows;
  },

  async createReturnItem(input: CreateReturnItemInput) {
    const result = await pool.query(
      `
        INSERT INTO return_items (
            item_id,
            return_document_id,
            expected_qty,
            good_qty,
            damaged_qty
        ) VALUES (
            $1,
            $2,
            $3,
            $4,
            $5
        )
        RETURNING
            id,
            item_id,
            return_document_id,
            expected_qty,
            good_qty,
            damaged_qty,
            created_at,
            updated_at
    `,
      [
        input.item_id,
        input.return_document_id,
        input.expected_qty,
        input.good_qty ?? null,
        input.damaged_qty ?? null,
      ],
    );

    return result.rows[0];
  },

  async createReturnDocumentBulk(
    client: PoolClient,
    input: CreateReturnDocumentInput,
  ) {
    const result = await client.query(
      `
      INSERT INTO return_documents (
        document_number,
        returned_from,
        received_date,
        notes,
        status
      ) VALUES (
        $1, $2, $3, $4, $5
      ) RETURNING
          id,
          document_number,
          returned_from,
          received_date::text AS received_date,
          notes,
          status,
          created_at,
          updated_at
    `,
      [
        input.document_number,
        input.returned_from,
        input.received_date,
        input.notes ?? null,
        input.status,
      ],
    );

    return result.rows[0];
  },

  async createReturnItemsBulk(
    client: PoolClient,
    returnDocumentId: string,
    input: CreateReturnDocumentBulkItemInput,
  ) {
    const result = await client.query(
      `
      INSERT INTO return_items (
        item_id,
        return_document_id,
        expected_qty,
        good_qty,
        damaged_qty
      ) VALUES (
          $1,
          $2,
          $3,
          $4,
          $5
      ) RETURNING
          id,
          item_id,
          return_document_id,
          expected_qty,
          good_qty,
          damaged_qty,
          COALESCE(good_qty, 0) + COALESCE(damaged_qty, 0) AS total_qty,
          created_at,
          updated_at
    `,
      [
        input.item_id,
        returnDocumentId,
        input.expected_qty,
        input.good_qty ?? null,
        input.damaged_qty ?? null,
      ],
    );

    return result.rows[0];
  },

  async updateReturnItemById(id: string, input: UpdateReturnItemInput) {
    const result = await pool.query(
      `
        UPDATE return_items
        SET
            expected_qty = COALESCE($1, expected_qty),
            good_qty = CASE WHEN $2::boolean THEN $3 ELSE good_qty END,
            damaged_qty = CASE WHEN $4::boolean THEN $5 ELSE damaged_qty END,
            updated_at = NOW()
        WHERE id = $6
        RETURNING
            id,
            item_id,
            return_document_id,
            expected_qty,
            good_qty,
            damaged_qty,
            COALESCE(good_qty, 0) + COALESCE(damaged_qty, 0) AS total_qty,
            created_at,
            updated_at
    `,
      [
        input.expected_qty ?? null,
        input.good_qty !== undefined,
        input.good_qty ?? null,
        input.damaged_qty !== undefined,
        input.damaged_qty ?? null,
        id,
      ],
    );

    return result.rows[0] ?? null;
  },

  async deleteReturnItemById(id: string) {
    const result = await pool.query(
      `
      DELETE FROM return_items
      WHERE id = $1
      RETURNING id
    `,
      [id],
    );

    return result.rows[0] ?? null;
  },
};
