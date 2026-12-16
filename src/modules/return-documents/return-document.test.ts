import { describe, it, expect, afterAll, beforeEach } from "vitest";
import request from "supertest";
import app from "../../app.js";
import { env } from "../../config/env.js";
import { pool } from "../../config/db.js";

beforeEach(async () => {
  if (env.NODE_ENV !== "test") {
    throw new Error("Invalid environment variable");
  }

  await pool.query("DELETE FROM return_items");
  await pool.query("DELETE FROM return_documents");
});

afterAll(async () => {
  await pool.end();
});

const createReturnDocumentInput = {
  document_number: "123ABC",
  notes: "Return from branch",
  returned_from: "Maju Jaya Motor",
  received_date: "2026-12-16",
  status: "PENDING",
};

const invalidCreateReturnDocumentInput = {
  document_number: "",
  notes: "Return from branch",
  returned_from: "Maju Jaya Motor",
  received_date: "not-a-date",
};

const invalidUpdateReturnDocumentInput = {
  received_date: "16-12-2026",
};

async function createReturnDocumentTest() {
  const result = await request(app)
    .post("/return-documents")
    .send(createReturnDocumentInput);

  expect(result.statusCode).toBe(201);

  return result.body.data.id;
}

async function getReturnDocument(id: string) {
  return pool.query("SELECT id FROM return_documents WHERE id = $1", [id]);
}

describe("GET /return-documents", () => {
  it("should return an empty list when no return documents exist", async () => {
    const response = await request(app).get("/return-documents");

    expect(response.statusCode).toBe(200);
    expect(response.body.data).toEqual([]);
  });

  it("should return all return documents", async () => {
    await createReturnDocumentTest();

    const response = await request(app).get("/return-documents");

    expect(response.statusCode).toBe(200);
    expect(response.body.data).toHaveLength(1);
    expect(response.body.data[0].document_number).toBe(
      createReturnDocumentInput.document_number,
    );
  });
});

describe("GET /return-documents/:id", () => {
  it("should return fetched return_document by id successfully", async () => {
    const id = await createReturnDocumentTest();

    const response = await request(app).get(`/return-documents/${id}`);

    expect(response.statusCode).toBe(200);
    expect(response.body.data.id).toBe(id);
    expect(response.body.data.document_number).toBe(
      createReturnDocumentInput.document_number,
    );
  });

  it("should return 404 when the return document does not exist", async () => {
    const response = await request(app).get(
      "/return-documents/1052668e-b6df-4d26-88cf-ec90ace33f95",
    );

    expect(response.statusCode).toBe(404);
    expect(response.body.message).toBe("Return document not found");
  });

  it("should reject an invalid ID", async () => {
    const response = await request(app).get("/return-documents/not-a-uuid");

    expect(response.statusCode).toBe(400);
    expect(response.body.message).toBe("Invalid request params");
  });
});

describe("POST /return-documents", () => {
  it("should create a return document successfully", async () => {
    const response = await request(app)
      .post("/return-documents")
      .send(createReturnDocumentInput);

    expect(response.statusCode).toBe(201);
    expect(response.body.data.document_number).toBe(
      createReturnDocumentInput.document_number,
    );
    expect(response.body.data.status).toBe("PENDING");
  });

  it("should reject invalid request data", async () => {
    const response = await request(app)
      .post("/return-documents")
      .send(invalidCreateReturnDocumentInput);

    expect(response.statusCode).toBe(400);
    expect(response.body.message).toBe("Invalid request body data");
    expect(response.body.details.fieldErrors).toHaveProperty("document_number");
    expect(response.body.details.fieldErrors).toHaveProperty("received_date");
  });

  it("should reject a duplicate document number", async () => {
    const first = await request(app)
      .post("/return-documents")
      .send(createReturnDocumentInput);

    expect(first.statusCode).toBe(201);

    const duplicate = await request(app)
      .post("/return-documents")
      .send(createReturnDocumentInput);

    expect(duplicate.statusCode).toBe(409);
    expect(duplicate.body.message).toBe("Unique field cannot be duplicated");
  });
});

describe("PATCH /return-documents/:id", () => {
  it("should update a return document successfully", async () => {
    const id = await createReturnDocumentTest();
    const updateInput = {
      returned_from: "Cabang Baru",
      status: "MATCHED",
    };

    const response = await request(app)
      .patch(`/return-documents/${id}`)
      .send(updateInput);

    expect(response.statusCode).toBe(200);
    expect(response.body.data.returned_from).toBe(updateInput.returned_from);
    expect(response.body.data.status).toBe(updateInput.status);
  });

  it("should allow clearing notes with null", async () => {
    const id = await createReturnDocumentTest();

    const response = await request(app)
      .patch(`/return-documents/${id}`)
      .send({ notes: null });

    expect(response.statusCode).toBe(200);
    expect(response.body.data.notes).toBeNull();
  });

  it("should reject invalid update data", async () => {
    const id = await createReturnDocumentTest();

    const response = await request(app)
      .patch(`/return-documents/${id}`)
      .send(invalidUpdateReturnDocumentInput);

    expect(response.statusCode).toBe(400);
    expect(response.body.message).toBe("Invalid request body data");
    expect(response.body.details.fieldErrors).toHaveProperty("received_date");
  });

  it("should reject an empty update", async () => {
    const id = await createReturnDocumentTest();

    const response = await request(app)
      .patch(`/return-documents/${id}`)
      .send({});

    expect(response.statusCode).toBe(400);
    expect(response.body.message).toBe("Invalid request body data");
    expect(response.body.details.formErrors).toEqual([
      "At least one field must be provided for update",
    ]);
  });

  it("should return 404 when updating a missing return document", async () => {
    const response = await request(app)
      .patch("/return-documents/1052668e-b6df-4d26-88cf-ec90ace33f95")
      .send({ status: "MATCHED" });

    expect(response.statusCode).toBe(404);
    expect(response.body.message).toBe("Return document not found");
  });
});

describe("DELETE /return-documents/:id", () => {
  it("should delete a return document successfully", async () => {
    const id = await createReturnDocumentTest();

    const response = await request(app).delete(`/return-documents/${id}`);

    expect(response.statusCode).toBe(200);
    expect(response.body.data.id).toBe(id);

    const deletedDocument = await getReturnDocument(id);
    expect(deletedDocument.rowCount).toBe(0);
  });

  it("should return 404 when deleting a missing return document", async () => {
    const response = await request(app).delete(
      "/return-documents/004bb835-e60f-4b6b-81ab-43223ddc0513",
    );

    expect(response.statusCode).toBe(404);
    expect(response.body.message).toBe("Return document not found");
  });
});
