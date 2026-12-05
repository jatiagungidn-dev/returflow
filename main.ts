import "dotenv/config";
import { Pool } from "pg";
import express from "express";

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});

const app = express();
app.use(express.json());

app.get("/", async (req, res) => {
  const { return_document_id } = req.body;

  const result = await pool.query(
    `
    SELECT
        i.name,
        i.brand,
        r.expected_qty,
        COALESCE(r.good_qty, 0) AS good_qty,
        COALESCE(r.damaged_qty, 0) AS damaged_qty
    FROM return_items r
    JOIN items i ON r.item_id = i.id
    WHERE r.return_document_id = $1
    `,
    [return_document_id],
  );

  res.send(result.rows);
});

app.post("/items", async (req, res) => {
  const { sku, name, brand, unit_qty, initial_stock } = req.body;

  const result = await pool.query(
    `
        INSERT INTO items (sku, name, brand, unit_qty, initial_stock)
        VALUES ($1, $2, $3, $4, $5)
        RETURNING *
    `,
    [sku, name, brand, unit_qty, initial_stock],
  );

  res.send(result.rows[0]);
});

app.post("/", async (req, res) => {});

app.listen(3000, () => {
  console.log(`App listening on port 3000`);
});
