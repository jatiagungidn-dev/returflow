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

const createItemInput = {
  sku: "GP-001",
  name: "Gear Paket",
  brand: "Fujishin",
  model: "Vixion",
  variant: "14T/42T",
};

const createReturnDocumentInput = {
  document_number: "123ABC",
  notes: "Kemasan rusak",
  returned_from: "Maju Jaya Motor",
  received_date: "2026-12-19",
  status: "PENDING",
};

async function createItemId(): Promise<string> {
  const response = await request(app).post("/items").send(createItemInput);

  expect(response.statusCode).toBe(201);
  return response.body.data.id as string;
}

async function createReturnDocumentId(): Promise<string> {
  const response = await request(app)
    .post("/return-documents")
    .send(createReturnDocumentInput);

  expect(response.statusCode).toBe(201);
  return response.body.data.id as string;
}

async function createTestReturnItem(itemId: string, returnDocumentId: string) {
  const input = {
    item_id: itemId,
    return_document_id: returnDocumentId,
    expected_qty: 10,
    good_qty: 9,
    damaged_qty: 1,
  };

  const response = await request(app).post("/return-items").send(input);
  expect(response.statusCode).toBe(201);

  return { input, id: response.body.data.id as string };
}

describe("GET /return-items", () => {
  it("should return fetched return items with empty array", async () => {
    const response = await request(app).get("/return-items");

    expect(response.statusCode).toBe(200);
    expect(response.body.data).toEqual([]);
  });
});

describe("POST /return-items", () => {
  it("should create a return item successfully", async () => {
    const itemId = await createItemId();
    const returnDocumentId = await createReturnDocumentId();

    const response = await request(app).post("/return-items").send({
      item_id: itemId,
      return_document_id: returnDocumentId,
      expected_qty: 10,
      good_qty: 9,
      damaged_qty: 1,
    });

    expect(response.statusCode).toBe(201);
    expect(response.body.data.item_id).toBe(itemId);
    expect(response.body.data.return_document_id).toBe(returnDocumentId);
  });

  it("should reject invalid return item data", async () => {
    const itemId = await createItemId();
    const returnDocumentId = await createReturnDocumentId();

    const response = await request(app).post("/return-items").send({
      item_id: itemId,
      return_document_id: returnDocumentId,
      expected_qty: -5,
      good_qty: 9,
      damaged_qty: 1,
    });

    expect(response.statusCode).toBe(400);
    expect(response.body.message).toBe("Invalid request body data");
    expect(response.body.details.fieldErrors).toHaveProperty("expected_qty");
  });

  it("should reject a duplicated item and document combination", async () => {
    const itemId = await createItemId();
    const returnDocumentId = await createReturnDocumentId();

    await createTestReturnItem(itemId, returnDocumentId);

    const duplicate = await request(app).post("/return-items").send({
      item_id: itemId,
      return_document_id: returnDocumentId,
      expected_qty: 10,
      good_qty: 9,
      damaged_qty: 1,
    });

    expect(duplicate.statusCode).toBe(409);
    expect(duplicate.body.message).toBe("Unique field cannot be duplicated");
  });

  it("should reject an invalid item foreign key", async () => {
    const returnDocumentId = await createReturnDocumentId();

    const response = await request(app).post("/return-items").send({
      item_id: "1052668e-b6df-4d26-88cf-ec90ace33f95",
      return_document_id: returnDocumentId,
      expected_qty: 10,
      good_qty: 9,
      damaged_qty: 1,
    });

    expect(response.statusCode).toBe(404);
    expect(response.body.message).toBe("Invalid item id or return document id");
  });

  it("should reject an invalid return document foreign key", async () => {
    const itemId = await createItemId();

    const response = await request(app).post("/return-items").send({
      item_id: itemId,
      return_document_id: "1052668e-b6df-4d26-88cf-ec90ace33f95",
      expected_qty: 10,
      good_qty: 9,
      damaged_qty: 1,
    });

    expect(response.statusCode).toBe(404);
    expect(response.body.message).toBe("Invalid item id or return document id");
  });
});
