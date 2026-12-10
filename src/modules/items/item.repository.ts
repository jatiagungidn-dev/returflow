import { pool } from "../../config/db.js";

export const itemRepository = {
  async getAllItems() {
    const result = await pool.query(`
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
        `);

    return result.rows;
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

  async createItem(
    sku: string,
    name: string,
    brand: string,
    model: string,
    variant: string,
    unit_qty: number,
    stock: number,
  ) {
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
      [sku, name, brand, model, variant, unit_qty, stock],
    );

    return result.rows[0] ?? null;
  },
};
