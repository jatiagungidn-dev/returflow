import { pool } from "../../config/db.js";
import type { CreateReturnItemInput } from "./return-item.schema.js";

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
            COALESCE(ri.good_qty + ri.damaged_qty, 0) AS total_qty,
            i.name,
            i.brand,
            i.model,
            re.returned_from
        FROM return_items ri
        JOIN items i ON ri.item_id = i.id
        JOIN return_documents re ON ri.return_document_id = re.id
    `);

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
        input.good_qty,
        input.damaged_qty,
      ],
    );

    return result.rows[0];
  },
};
