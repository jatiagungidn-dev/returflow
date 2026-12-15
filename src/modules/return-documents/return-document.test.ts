import { describe, it, expect, beforeAll, afterAll } from "vitest";
import request from "supertest";
import app from "../../app.js";
import { env } from "../../config/env.js";
import { pool } from "../../config/db.js";

beforeAll(async () => {
  if (env.NODE_ENV !== "test") {
    throw new Error("Invalid environment variable");
  }

  await pool.query("DELETE FROM return_documents");
});

afterAll(async () => {
  await pool.end();
});

describe("GET /return-documents", () => {
  it("should fetched all return_documents successfully", async () => {
    const response = await request(app).get("/return-documents");

    expect(response.statusCode).toBe(200);
    expect(response.body.data).toEqual([]);
  });
});
