import { pool } from "../../config/db.js";
import type { CreateItemInput, UpdateItemInput } from "./item.schema.js";

export const itemRepository = {
  async getAllItems(page: number, limit: number) {
    const offset = (page - 1) * limit;

    const [itemResult, countResult] = await Promise.all([
      pool.query(
        `
        SELECT id, sku, name, brand, model, variant, unit_qty, stock, created_at, updated_at
        FROM items
        ORDER BY created_at DESC
        LIMIT $1 OFFSET $2
      `,
        [limit, offset],
      ),
      pool.query(`SELECT COUNT(*)::int AS total FROM items`),
    ]);

    return { rows: itemResult.rows, total: countResult.rows[0].total };
  },

  async getItemById(itemId: string) {
    const result = await pool.query(
      `
        SELECT
            id,
            sku,
            name,
            brand,
            model,
            variant,
            unit_qty,
            stock,
            created_at,
            updated_at
        FROM items
        WHERE id = $1
    `,
      [itemId],
    );

    return result.rows[0] ?? null;
  },

  async createItem(input: CreateItemInput) {
    const result = await pool.query(
      `
        INSERT INTO items
            (sku, name, brand, model, variant, unit_qty, stock)
        VALUES ($1, $2, $3, $4, $5, $6, $7)
        RETURNING
            id,
            sku,
            name,
            brand,
            model,
            variant,
            unit_qty,
            stock,
            created_at,
            updated_at
    `,
      [
        input.sku,
        input.name,
        input.brand,
        input.model,
        input.variant ?? null,
        input.unit_qty,
        input.stock,
      ],
    );

    return result.rows[0];
  },

  async updateItemById(itemId: string, input: UpdateItemInput) {
    const result = await pool.query(
      `
      UPDATE items
      SET
        sku = COALESCE($1, sku),
        name = COALESCE($2, name),
        brand = COALESCE($3, brand),
        model = COALESCE($4, model),
        variant = CASE WHEN $5::boolean THEN $6 ELSE variant END,
        unit_qty = COALESCE($7, unit_qty),
        stock = COALESCE($8, stock),
        updated_at = NOW()
      WHERE id = $9
      RETURNING
        id,
        sku,
        name,
        brand,
        model,
        variant,
        unit_qty,
        stock,
        created_at,
        updated_at
    `,
      [
        input.sku ?? null,
        input.name ?? null,
        input.brand ?? null,
        input.model ?? null,
        input.variant !== undefined,
        input.variant ?? null,
        input.unit_qty ?? null,
        input.stock ?? null,
        itemId,
      ],
    );

    return result.rows[0] ?? null;
  },

  async deleteItemById(itemId: string) {
    const result = await pool.query(
      `
      DELETE FROM items
      WHERE id = $1
      RETURNING id
    `,
      [itemId],
    );

    return result.rows[0] ?? null;
  },
};
