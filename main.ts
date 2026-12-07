import "dotenv/config";
import z from "zod";
import { Pool } from "pg";
import express from "express";

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});

const app = express();
app.use(express.json());

app.get("/items", async (req, res) => {
  const result = await pool.query("SELECT * FROM items");

  res.send(result.rows);
});

app.get("/items/:id", async (req, res) => {
  const paramsSchema = z.object({
    id: z.string().uuid(),
  });

  const result = paramsSchema.safeParse(req.params);
  if (!result.success) {
    return res.status(400).send("Invalid ID");
  }

  const id = result.data.id;

  const data = await pool.query(`SELECT * FROM items WHERE id = $1`, [id]);

  if (data.rows.length === 0) {
    return res.status(404).send("Item not found");
  }

  res.send(data.rows[0]);
});

app.post("/items", async (req, res) => {
  try {
    const createItemSchema = z.object({
      sku: z.string().trim().min(1),
      name: z.string().trim().min(1),
      brand: z.string().trim().min(1),
      unit_qty: z.number().int().positive().default(1),
      initial_stock: z.number().int().nonnegative().default(0),
    });

    const result = createItemSchema.safeParse(req.body);
    if (!result.success) {
      return res.status(400).send("Invalid item data");
    }

    const { sku, name, brand, unit_qty, initial_stock } = result.data;

    const data = await pool.query(
      `
    INSERT INTO items
      (sku, name, brand, unit_qty, initial_stock)
    VALUES ($1, $2, $3, $4, $5)
    RETURNING *
  `,
      [sku, name, brand, unit_qty, initial_stock],
    );

    res.send(data.rows[0]);
  } catch (err) {
    console.error("Failed to create item:", err);

    if (err.code === "23505") {
      return res.status(409).send("SKU already exists");
    }

    res.status(500).send("Internal server error");
  }
});

app.listen(3000, () => {
  console.log(`App listening on port 3000`);
});
