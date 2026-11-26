const app = require("../app");
const request = require("supertest");
const { User, Product, sequelize } = require("../models");
const { signToken } = require("../helpers/jwt");
const { queryInterface } = sequelize;

const options = { truncate: true, cascade: true, restartIdentity: true };
let token;
let adminToken;

beforeAll(async () => {
  await queryInterface.bulkDelete("Users", null, options);
  await queryInterface.bulkDelete("Products", null, options);

  const user = await User.create({ email: "product.test@mail.com", password: "producttest" });
  token = signToken({ id: user.id, email: user.email, role: user.role });
  const admin = await User.create({ email: "admin.test@mail.com", password: "admintest", role: "admin" });
  adminToken = signToken({ id: admin.id, email: admin.email, role: admin.role });

  // Inserted out of order on purpose, to prove the API sorts by name.
  await Product.bulkCreate([
    { name: "Tisu", unit: "box", stock: 30 },
    { name: "Gula Aren", unit: "kg", stock: 25 },
    { name: "Kopi Robusta Lampung", unit: "kg", stock: 20 },
    { name: "Kopi Arabika Gayo", unit: "kg", stock: 12 },
  ]);
});

afterAll(async () => {
  await queryInterface.bulkDelete("Products", null, options);
  await queryInterface.bulkDelete("Users", null, options);
  await sequelize.close();
});

describe("GET /products", () => {
  test("401 - should fail without a token", async () => {
    const { status, body } = await request(app).get("/products");

    expect(status).toBe(401);
    expect(body).toHaveProperty("message", "Invalid token");
  });

  test("200 - should return all products sorted by name A-Z", async () => {
    const { status, body } = await request(app).get("/products").set("Authorization", `Bearer ${token}`);

    expect(status).toBe(200);
    expect(body.map((el) => el.name)).toEqual(["Gula Aren", "Kopi Arabika Gayo", "Kopi Robusta Lampung", "Tisu"]);
    expect(Object.keys(body[0]).sort()).toEqual(["createdAt", "id", "name", "stock", "unit", "updatedAt"]);
    expect(body[0]).toMatchObject({ id: expect.any(Number), name: "Gula Aren", unit: "kg", stock: 25 });
  });

  test("200 - should filter by name with search", async () => {
    const { status, body } = await request(app)
      .get("/products?search=kopi")
      .set("Authorization", `Bearer ${token}`);

    expect(status).toBe(200);
    expect(body.map((el) => el.name)).toEqual(["Kopi Arabika Gayo", "Kopi Robusta Lampung"]);
  });

  test("200 - search should ignore upper and lower case", async () => {
    const { status, body } = await request(app)
      .get("/products?search=GuLa")
      .set("Authorization", `Bearer ${token}`);

    expect(status).toBe(200);
    expect(body.map((el) => el.name)).toEqual(["Gula Aren"]);
  });

  test("200 - search should match the middle of a name", async () => {
    const { status, body } = await request(app)
      .get("/products?search=arab")
      .set("Authorization", `Bearer ${token}`);

    expect(status).toBe(200);
    expect(body.map((el) => el.name)).toEqual(["Kopi Arabika Gayo"]);
  });

  test("200 - should return an empty array when nothing matches", async () => {
    const { status, body } = await request(app)
      .get("/products?search=teh")
      .set("Authorization", `Bearer ${token}`);

    expect(status).toBe(200);
    expect(body).toEqual([]);
  });
});

describe("POST /products", () => {
  test("201 - admin should add a product with stock 0, even if the body sends stock", async () => {
    const { status, body } = await request(app)
      .post("/products")
      .set("Authorization", `Bearer ${adminToken}`)
      .send({ name: "Teh Melati", unit: "box", stock: 99 });

    expect(status).toBe(201);
    expect(Object.keys(body).sort()).toEqual(["createdAt", "id", "name", "stock", "unit", "updatedAt"]);
    expect(body).toMatchObject({ id: expect.any(Number), name: "Teh Melati", unit: "box", stock: 0 });

    const saved = await Product.findByPk(body.id);
    expect(saved.stock).toBe(0);
  });

  test("403 - staff should not add a product", async () => {
    const { status, body } = await request(app)
      .post("/products")
      .set("Authorization", `Bearer ${token}`)
      .send({ name: "Teh Hijau", unit: "box" });

    expect(status).toBe(403);
    expect(body).toHaveProperty("message", "You are not authorized");
    expect(await Product.count({ where: { name: "Teh Hijau" } })).toBe(0);
  });

  test("401 - should fail without a token", async () => {
    const { status, body } = await request(app).post("/products").send({ name: "Teh Hijau", unit: "box" });

    expect(status).toBe(401);
    expect(body).toHaveProperty("message", "Invalid token");
  });

  test("400 - should fail when name is missing", async () => {
    const { status, body } = await request(app)
      .post("/products")
      .set("Authorization", `Bearer ${adminToken}`)
      .send({ unit: "box" });

    expect(status).toBe(400);
    expect(body).toHaveProperty("message", "Name is required");
  });

  test("400 - should fail when name is empty", async () => {
    const { status, body } = await request(app)
      .post("/products")
      .set("Authorization", `Bearer ${adminToken}`)
      .send({ name: "", unit: "box" });

    expect(status).toBe(400);
    expect(body).toHaveProperty("message", "Name is required");
  });

  test("400 - should fail when unit is missing", async () => {
    const { status, body } = await request(app)
      .post("/products")
      .set("Authorization", `Bearer ${adminToken}`)
      .send({ name: "Teh Hijau" });

    expect(status).toBe(400);
    expect(body).toHaveProperty("message", "Unit is required");
  });

  test("400 - should fail when unit is empty", async () => {
    const { status, body } = await request(app)
      .post("/products")
      .set("Authorization", `Bearer ${adminToken}`)
      .send({ name: "Teh Hijau", unit: "" });

    expect(status).toBe(400);
    expect(body).toHaveProperty("message", "Unit is required");
  });

  test("400 - should fail when the name already exists", async () => {
    const { status, body } = await request(app)
      .post("/products")
      .set("Authorization", `Bearer ${adminToken}`)
      .send({ name: "Gula Aren", unit: "kg" });

    expect(status).toBe(400);
    expect(body).toHaveProperty("message", "Name must be unique");
  });

  test("400 - should fail when there is no body", async () => {
    const { status, body } = await request(app).post("/products").set("Authorization", `Bearer ${adminToken}`);

    expect(status).toBe(400);
    expect(body).toHaveProperty("message", "Name is required");
  });
});
