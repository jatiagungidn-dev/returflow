import { describe, it, expect, afterAll, beforeEach } from "vitest";
import request from "supertest";
import app from "../../app.js";
import { pool } from "../../config/db.js";
import { env } from "../../config/env.js";

beforeEach(async () => {
  if (env.NODE_ENV !== "test") {
    console.error("Invalid environment");
    process.exit(1);
  }

  await pool.query("DELETE FROM items");
});

afterAll(async () => {
  await pool.end();
});

const createItemInput = {
  sku: "GP-01",
  name: "Gear Paket",
  brand: "Fujishin",
  model: "Vixion",
};

const updateItemInput = {
  sku: "GP-01",
  name: "Gear Paket",
  brand: "Fujishin",
  model: "Vixion",
  variant: "14T/42T",
};

const invalidCreateItemInput = {
  sku: "GP-01",
  name: "Gear Paket",
  brand: "Fujishin",
};

const invalidUpdateItemInput = {
  sku: "GP-01",
  name: "Gear Paket",
  brand: "Fujishin",
  stock: -100,
};

const getItemId = async () => {
  const result = await request(app).post("/items").send(createItemInput);

  return result.body.data.id;
};

describe("GET /items", () => {
  it("should return fetch all items", async () => {
    const response = await request(app).get("/items");

    expect(response.statusCode).toBe(200);
    expect(response.body.data).toEqual([]);
  });
});

describe("GET /items/:id", () => {
  it("should return fetched item by id successfully", async () => {
    const result = await request(app).post("/items").send(createItemInput);

    expect(result.statusCode).toBe(201);

    const id = result.body.data.id;

    const response = await request(app).get(`/items/${id}`);

    expect(response.statusCode).toBe(200);
    expect(response.body.data.id).toBe(id);
  });

  it("should return 404 item not found", async () => {
    const response = await request(app).get(
      "/items/1052668e-b6df-4d26-88cf-ec90ace33f95",
    );

    expect(response.statusCode).toBe(404);
    expect(response.body.message).toBe("Item not found");
  });
});

describe("POST /items", () => {
  it("should return created item successfully", async () => {
    const response = await request(app).post("/items").send(createItemInput);

    expect(response.statusCode).toBe(201);
    expect(response.body.data.sku).toBe(createItemInput.sku);
  });

  it("should reject invalid request item data", async () => {
    const response = await request(app)
      .post("/items")
      .send(invalidCreateItemInput);

    expect(response.statusCode).toBe(400);
    expect(response.body.message).toBe("Invalid request body data");
    expect(response.body.details.fieldErrors).toHaveProperty("model");
  });

  it("should reject duplicate SKU", async () => {
    const result = await request(app).post("/items").send(createItemInput);

    expect(result.statusCode).toBe(201);

    const response = await request(app).post("/items").send(createItemInput);

    expect(response.statusCode).toBe(409);
    expect(response.body.message).toBe("Unique field cannot be duplicated");
  });
});

describe("PATCH /items/:id", () => {
  it("should return updated item successfully", async () => {
    const result = await request(app).post("/items").send(createItemInput);

    expect(result.statusCode).toBe(201);

    const id = result.body.data.id;

    const response = await request(app)
      .patch(`/items/${id}`)
      .send(updateItemInput);

    expect(response.statusCode).toBe(200);
    expect(response.body.data.brand).toBe(updateItemInput.brand);
    expect(response.body.data.variant).toBe(updateItemInput.variant);
  });

  it("should reject invalid item update request", async () => {
    const result = await request(app).post("/items").send(createItemInput);

    expect(result.statusCode).toBe(201);

    const id = result.body.data.id;

    const response = await request(app)
      .patch(`/items/${id}`)
      .send(invalidUpdateItemInput);

    expect(response.statusCode).toBe(400);
    expect(response.body.message).toBe("Invalid request body data");
    expect(response.body.details.fieldErrors).toHaveProperty("stock");
  });

  it("should reject empty fields update", async () => {
    const result = await request(app).post("/items").send(createItemInput);

    expect(result.statusCode).toBe(201);

    const id = result.body.data.id;

    const response = await request(app).patch(`/items/${id}`).send({});

    expect(response.statusCode).toBe(400);
    expect(response.body.message).toBe("Invalid request body data");
    expect(response.body.details.formErrors).toEqual([
      "At least one field must be provided for update",
    ]);
  });

  it("should return item not found when update valid", async () => {
    const result = await request(app).post("/items").send(createItemInput);

    expect(result.statusCode).toBe(201);

    const response = await request(app)
      .patch("/items/1052668e-b6df-4d26-88cf-ec90ace33f95")
      .send(updateItemInput);

    expect(response.statusCode).toBe(404);
    expect(response.body.message).toBe("Item not found");
  });
});

describe("DELETE /items/:id", () => {
  it("should return deleted item successfully", async () => {
    const id = await getItemId();

    console.log("Item ID:", id);

    const response = await request(app).delete(`/items/${id}`);
    console.log("Deleted item ID:", response.body.data.id);

    expect(response.statusCode).toBe(200);
    // expect(response.body.id).toBe(id);
  });
});
