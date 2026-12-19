import { afterAll, beforeEach, describe, expect, it } from "vitest";
import request from "supertest";
import app from "../../app.js";
import { env } from "../../config/env.js";
import { pool } from "../../config/db.js";

beforeEach(async () => {
  if (env.NODE_ENV !== "test") {
    throw new Error("Invalid environment");
  }

  await pool.query("DELETE FROM return_items");
  await pool.query("DELETE FROM return_documents");
  await pool.query("DELETE FROM items");
});

afterAll(async () => {
  await pool.end();
});

const createItem = {
  sku: "GP-001",
  name: "Gear Paket",
  brand: "Fujishin",
  model: "Vixion",
  variant: "14T/42T",
};

const createReturnDocument = {
  document_number: "123ABC",
  notes: "Kemasan rusak",
  returned_from: "Maju Jaya Motor",
  received_date: "2026-12-19",
  status: "PENDING",
};

async function createItemId() {
  const result = await request(app).post("/items").send(createItem);

  expect(result.statusCode).toBe(201);

  return result.body.data.id;
}

async function createReturnDocumentId() {
  const result = await request(app)
    .post("/return-documents")
    .send(createReturnDocument);

  expect(result.statusCode).toBe(201);

  return result.body.data.id;
}
describe("GET /return-items", () => {
  it("should return fetched return items with empty array", async () => {
    const response = await request(app).get("/return-items");

    expect(response.statusCode).toBe(200);
    expect(response.body.data).toEqual([]);
  });
});

describe("POST /return-items", () => {
  const createReturnItem = {
    expected_qty: 10,
    good_qty: 9,
    damaged_qty: 1,
  };

  it("should return created return item successfully", async () => {
    const itemId = await createItemId();
    const returnDocumentId = await createReturnDocumentId();

    const response = await request(app).post("/return-items").send({
      item_id: itemId,
      return_document_id: returnDocumentId,
      expected_qty: 10,
      good_qty: 9,
      damaged_qty: 1,
    });

    console.log("[POST RETURN ITEMS]:", response.body);

    expect(response.statusCode).toBe(201);
  });
});
