const app = require("../app");
const request = require("supertest");
const { User, Product, Movement, sequelize } = require("../models");
const { signToken } = require("../helpers/jwt");
const { queryInterface } = sequelize;

const options = { truncate: true, cascade: true, restartIdentity: true };
let staff;
let staffToken;
let productCount = 0;

// A fresh product for each test, so tests do not depend on each other's stock.
function makeProduct(stock) {
  productCount++;
  return Product.create({ name: `Produk Uji ${productCount}`, unit: "pcs", stock });
}

function postMovement(productId, body, token = staffToken) {
  return request(app)
    .post(`/products/${productId}/movements`)
    .set("Authorization", `Bearer ${token}`)
    .send(body);
}

async function expectNothingSaved(product, stock) {
  await product.reload();
  expect(product.stock).toBe(stock);
  expect(await Movement.count({ where: { ProductId: product.id } })).toBe(0);
}

beforeAll(async () => {
  await queryInterface.bulkDelete("Movements", null, options);
  await queryInterface.bulkDelete("Products", null, options);
  await queryInterface.bulkDelete("Users", null, options);

  staff = await User.create({ email: "movement.staff@mail.com", password: "stafftest" });
  staffToken = signToken({ id: staff.id, email: staff.email, role: staff.role });
});

afterAll(async () => {
  await queryInterface.bulkDelete("Movements", null, options);
  await queryInterface.bulkDelete("Products", null, options);
  await queryInterface.bulkDelete("Users", null, options);
  await sequelize.close();
});

describe("POST /products/:id/movements", () => {
  test("201 - stock in adds to the stock (staff is allowed)", async () => {
    const product = await makeProduct(10);
    const { status, body } = await postMovement(product.id, { type: "in", qty: 5, note: "Kiriman supplier" });

    expect(status).toBe(201);
    expect(body.movement).toMatchObject({
      id: expect.any(Number),
      ProductId: product.id,
      UserId: staff.id,
      type: "in",
      qty: 5,
      note: "Kiriman supplier",
    });
    expect(Object.keys(body.movement).sort()).toEqual(
      ["ProductId", "UserId", "createdAt", "id", "note", "qty", "type", "updatedAt"]
    );
    expect(body.product).toEqual({ id: product.id, name: product.name, unit: "pcs", stock: 15 });

    await product.reload();
    expect(product.stock).toBe(15);
  });

  test("201 - stock out takes from the stock", async () => {
    const product = await makeProduct(10);
    const { status, body } = await postMovement(product.id, { type: "out", qty: 4 });

    expect(status).toBe(201);
    expect(body.movement).toMatchObject({ type: "out", qty: 4, note: null });
    expect(body.product.stock).toBe(6);

    await product.reload();
    expect(product.stock).toBe(6);
    expect(await Movement.count({ where: { ProductId: product.id } })).toBe(1);
  });

  test("201 - stock out of exactly the whole stock leaves 0", async () => {
    const product = await makeProduct(3);
    const { status, body } = await postMovement(product.id, { type: "out", qty: 3 });

    expect(status).toBe(201);
    expect(body.product.stock).toBe(0);
  });

  test("400 - stock out larger than the stock is rejected and changes nothing", async () => {
    const product = await makeProduct(5);
    const { status, body } = await postMovement(product.id, { type: "out", qty: 999 });

    expect(status).toBe(400);
    expect(body).toHaveProperty("message", "Insufficient stock");
    await expectNothingSaved(product, 5);
  });

  test("400 - wrong type is rejected and nothing is saved", async () => {
    const product = await makeProduct(5);
    const { status, body } = await postMovement(product.id, { type: "transfer", qty: 1 });

    expect(status).toBe(400);
    expect(body).toHaveProperty("message", "Type must be in or out");
    await expectNothingSaved(product, 5);
  });

  test("400 - missing type is rejected and nothing is saved", async () => {
    const product = await makeProduct(5);
    const { status, body } = await postMovement(product.id, { qty: 1 });

    expect(status).toBe(400);
    expect(body).toHaveProperty("message", "Type must be in or out");
    await expectNothingSaved(product, 5);
  });

  test.each([
    ["0", 0],
    ["negative", -3],
    ["not a number", "abc"],
    ["a decimal", 1.5],
    ["missing", undefined],
  ])("400 - qty %s is rejected and nothing is saved", async (label, qty) => {
    const product = await makeProduct(5);
    const { status, body } = await postMovement(product.id, { type: "in", qty });

    expect(status).toBe(400);
    expect(body).toHaveProperty("message", "Qty must be at least 1");
    await expectNothingSaved(product, 5);
  });

  test("400 - negative qty for stock out is rejected and does not raise the stock", async () => {
    const product = await makeProduct(5);
    const { status, body } = await postMovement(product.id, { type: "out", qty: -10 });

    expect(status).toBe(400);
    expect(body).toHaveProperty("message", "Qty must be at least 1");
    await expectNothingSaved(product, 5);
  });

  test("400 - no body is rejected", async () => {
    const product = await makeProduct(5);
    const { status, body } = await request(app)
      .post(`/products/${product.id}/movements`)
      .set("Authorization", `Bearer ${staffToken}`);

    expect(status).toBe(400);
    expect(body).toHaveProperty("message", "Type must be in or out");
    await expectNothingSaved(product, 5);
  });

  test("404 - product that does not exist", async () => {
    const { status, body } = await postMovement(99999, { type: "in", qty: 1 });

    expect(status).toBe(404);
    expect(body).toHaveProperty("message", "Product not found");
  });

  test("404 - product id that is not a number", async () => {
    const { status, body } = await postMovement("abc", { type: "in", qty: 1 });

    expect(status).toBe(404);
    expect(body).toHaveProperty("message", "Product not found");
  });

  test("401 - should fail without a token", async () => {
    const product = await makeProduct(5);
    const { status, body } = await request(app)
      .post(`/products/${product.id}/movements`)
      .send({ type: "in", qty: 1 });

    expect(status).toBe(401);
    expect(body).toHaveProperty("message", "Invalid token");
    await expectNothingSaved(product, 5);
  });

  test("two stock-outs at the same time: exactly one succeeds, stock never goes below zero", async () => {
    const product = await makeProduct(5);

    // Hold the row lock first so both requests are inside the database at the same moment.
    // Without this, the first request often finishes before the second one starts.
    const blocker = await sequelize.transaction();
    await Product.findByPk(product.id, { transaction: blocker, lock: blocker.LOCK.UPDATE });

    const pending = Promise.all([
      postMovement(product.id, { type: "out", qty: 3 }),
      postMovement(product.id, { type: "out", qty: 3 }),
    ]);
    await new Promise((resolve) => setTimeout(resolve, 300));
    await blocker.commit();

    const results = await pending;

    const statuses = results.map((el) => el.status).sort();
    expect(statuses).toEqual([201, 400]);
    expect(results.find((el) => el.status === 400).body).toHaveProperty("message", "Insufficient stock");

    await product.reload();
    expect(product.stock).toBe(2);
    expect(await Movement.count({ where: { ProductId: product.id } })).toBe(1);
  });
});

describe("GET /movements", () => {
  let admin;
  let adminToken;
  let product;

  beforeAll(async () => {
    await queryInterface.bulkDelete("Movements", null, options);
    admin = await User.create({ email: "movement.admin@mail.com", password: "admintest", role: "admin" });
    adminToken = signToken({ id: admin.id, email: admin.email, role: admin.role });
    product = await makeProduct(10);
  });

  test("200 - should return [] when there are no movements", async () => {
    const { status, body } = await request(app).get("/movements").set("Authorization", `Bearer ${staffToken}`);

    expect(status).toBe(200);
    expect(body).toEqual([]);
  });

  test("401 - should fail without a token", async () => {
    const { status, body } = await request(app).get("/movements");

    expect(status).toBe(401);
    expect(body).toHaveProperty("message", "Invalid token");
  });

  test("200 - newest first, with product and user, exact keys, no password", async () => {
    const day = 24 * 60 * 60 * 1000;
    const now = Date.now();
    const row = (UserId, type, qty, note, time) => ({
      ProductId: product.id,
      UserId,
      type,
      qty,
      note,
      createdAt: new Date(time),
      updatedAt: new Date(time),
    });
    // Inserted oldest first; the last two share the same createdAt to check the id tie-break.
    await queryInterface.bulkInsert("Movements", [
      row(admin.id, "in", 10, "Stok awal", now - 3 * day),
      row(staff.id, "out", 2, null, now - 2 * day),
      row(staff.id, "out", 1, "Sama waktu A", now - day),
      row(admin.id, "in", 4, "Sama waktu B", now - day),
    ]);

    const { status, body } = await request(app).get("/movements").set("Authorization", `Bearer ${staffToken}`);

    expect(status).toBe(200);
    expect(body.map((el) => el.note)).toEqual(["Sama waktu B", "Sama waktu A", null, "Stok awal"]);

    expect(Object.keys(body[0]).sort()).toEqual(["Product", "User", "createdAt", "id", "note", "qty", "type"]);
    expect(Object.keys(body[0].Product).sort()).toEqual(["id", "name", "unit"]);
    expect(Object.keys(body[0].User).sort()).toEqual(["email", "id"]);
    expect(body[0]).toMatchObject({
      type: "in",
      qty: 4,
      Product: { id: product.id, name: product.name, unit: "pcs" },
      User: { id: admin.id, email: "movement.admin@mail.com" },
    });
    expect(body[1].User).toEqual({ id: staff.id, email: "movement.staff@mail.com" });
    expect(JSON.stringify(body)).not.toContain("password");
  });

  test("200 - admin gets the same list", async () => {
    const { status, body } = await request(app).get("/movements").set("Authorization", `Bearer ${adminToken}`);

    expect(status).toBe(200);
    expect(body).toHaveLength(4);
  });
});
