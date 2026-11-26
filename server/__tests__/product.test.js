const app = require("../app");
const request = require("supertest");
const { User, Product, sequelize } = require("../models");
const { signToken } = require("../helpers/jwt");
const { queryInterface } = sequelize;

const options = { truncate: true, cascade: true, restartIdentity: true };
let token;

beforeAll(async () => {
  await queryInterface.bulkDelete("Users", null, options);
  await queryInterface.bulkDelete("Products", null, options);

  const user = await User.create({ email: "product.test@mail.com", password: "producttest" });
  token = signToken({ id: user.id, email: user.email, role: user.role });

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
