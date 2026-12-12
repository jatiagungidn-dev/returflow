import { describe, it, expect, beforeAll, afterAll, beforeEach } from "vitest";
import request from "supertest";
import app from "../../app.js";
import { pool } from "../../config/db.js";
import { env } from "../../config/env.js";

beforeAll(async () => {
  if (env.NODE_ENV !== "test") {
    console.error("Invalid environment");
    process.exit(1);
  }

  await pool.query("DELETE FROM items");
});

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

describe("GET /items", () => {
  it("should return fetch all items", async () => {
    const response = await request(app).get("/items");

    console.log("[GET] Fetch items:", response.body.data);

    expect(response.statusCode).toBe(200);
    expect(response.body.data).toEqual([]);
  });
});

describe("POST /items", () => {
  it("should return created item successfully", async () => {
    const response = await request(app).post("/items").send(createItemInput);

    console.log("[POST] Created item:", response.body.data);

    expect(response.statusCode).toBe(201);
    expect(response.body.data.sku).toBe(createItemInput.sku);
  });
});
