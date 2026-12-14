import { Router } from "express";
import { pool } from "../../config/db.js";

const router = Router();

router.get("/", async (req, res) => {
  const result = await pool.query(`
        SELECT
            id,
            document_number,
            notes,
            returned_from,
            received_at,
            status,
            created_at,
            updated_at
        FROM return_documents
    `);

  res.status(200).json({ data: result.rows });
});

export default router;
