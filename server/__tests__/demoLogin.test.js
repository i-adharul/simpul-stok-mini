const app = require("../app");
const request = require("supertest");
const { User, sequelize } = require("../models");
const { verifyToken } = require("../helpers/jwt");
const { queryInterface } = sequelize;

const originalDemoMode = process.env.DEMO_MODE;

beforeAll(async () => {
  await queryInterface.bulkDelete("Users", null, { truncate: true, cascade: true, restartIdentity: true });
  // The test database is not seeded, so the demo accounts are created here.
  await User.create({ email: "admin@mail.com", password: "admin123", role: "admin" });
  await User.create({ email: "staff@mail.com", password: "staff123", role: "staff" });
  // A registered user is also staff; demo login must not pick this one.
  await User.create({ email: "other.staff@mail.com", password: "other123" });
});

beforeEach(() => {
  process.env.DEMO_MODE = "true";
});

afterAll(async () => {
  process.env.DEMO_MODE = originalDemoMode;
  await queryInterface.bulkDelete("Users", null, { truncate: true, cascade: true, restartIdentity: true });
  await sequelize.close();
});

describe("POST /demo-login", () => {
  test("200 - should log in as the demo admin", async () => {
    const { status, body } = await request(app).post("/demo-login").send({ role: "admin" });

    expect(status).toBe(200);
    expect(body).toHaveProperty("access_token", expect.any(String));
    expect(body).toHaveProperty("email", "admin@mail.com");
    expect(body).toHaveProperty("role", "admin");
  });

  test("200 - should log in as the demo staff, not another staff user", async () => {
    const { status, body } = await request(app).post("/demo-login").send({ role: "staff" });

    expect(status).toBe(200);
    expect(body).toHaveProperty("email", "staff@mail.com");
    expect(body).toHaveProperty("role", "staff");
    expect(verifyToken(body.access_token)).toMatchObject({ email: "staff@mail.com", role: "staff" });
  });

  test("400 - should fail when role is not admin or staff", async () => {
    const { status, body } = await request(app).post("/demo-login").send({ role: "owner" });

    expect(status).toBe(400);
    expect(body).toHaveProperty("message", "Role must be admin or staff");
  });

  test("400 - should fail when role is missing", async () => {
    const { status, body } = await request(app).post("/demo-login").send({});

    expect(status).toBe(400);
    expect(body).toHaveProperty("message", "Role must be admin or staff");
  });

  test("400 - should fail when there is no body", async () => {
    const { status, body } = await request(app).post("/demo-login");

    expect(status).toBe(400);
    expect(body).toHaveProperty("message", "Role must be admin or staff");
  });

  test("404 - should not exist when DEMO_MODE is off", async () => {
    process.env.DEMO_MODE = "false";
    const { status, body } = await request(app).post("/demo-login").send({ role: "admin" });

    expect(status).toBe(404);
    expect(body).toHaveProperty("message", "Not found");
  });

  test("404 - should not exist when DEMO_MODE is not set", async () => {
    delete process.env.DEMO_MODE;
    const { status, body } = await request(app).post("/demo-login").send({ role: "admin" });

    expect(status).toBe(404);
    expect(body).toHaveProperty("message", "Not found");
  });
});
