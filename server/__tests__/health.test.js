const app = require("../app");
const request = require("supertest");
const { sequelize } = require("../models");

afterAll(async () => {
  await sequelize.close();
});

describe("GET /health", () => {
  test("200 - should report the API and database are up", async () => {
    const { status, body } = await request(app).get("/health");

    expect(status).toBe(200);
    expect(body).toEqual({ status: "ok", backend: "express", database: "ok" });
  });
});
