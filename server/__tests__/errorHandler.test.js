const jwt = require("jsonwebtoken");
const { UniqueConstraintError, ValidationErrorItem } = require("sequelize");
const errorHandler = require("../middlewares/errorHandler");
const { User, sequelize } = require("../models");

// No route throws errors yet, so the handler is called directly with a fake res.
function run(err) {
  const res = {
    status(code) {
      this.statusCode = code;
      return this;
    },
    json(body) {
      this.body = body;
      return this;
    },
  };
  errorHandler(err, {}, res, () => {});
  return res;
}

afterAll(async () => {
  await sequelize.close();
});

describe("errorHandler", () => {
  test("400 - BadRequest uses the thrown message", () => {
    const res = run({ name: "BadRequest", message: "Qty must be at least 1" });
    expect(res.statusCode).toBe(400);
    expect(res.body).toEqual({ message: "Qty must be at least 1" });
  });

  test("400 - SequelizeValidationError uses the first validation message", async () => {
    let err;
    try {
      await User.build({ password: "12345" }).validate();
    } catch (e) {
      err = e;
    }
    const res = run(err);
    expect(res.statusCode).toBe(400);
    expect(res.body).toEqual({ message: "Email is required" });
  });

  test("400 - SequelizeUniqueConstraintError uses the first message", () => {
    const err = new UniqueConstraintError({
      errors: [new ValidationErrorItem("Email must be unique")],
    });
    const res = run(err);
    expect(res.statusCode).toBe(400);
    expect(res.body).toEqual({ message: "Email must be unique" });
  });

  test("401 - Unauthorized uses the thrown message", () => {
    const res = run({ name: "Unauthorized", message: "Invalid email/password" });
    expect(res.statusCode).toBe(401);
    expect(res.body).toEqual({ message: "Invalid email/password" });
  });

  test("401 - Unauthorized without a message answers Invalid token", () => {
    const res = run({ name: "Unauthorized" });
    expect(res.statusCode).toBe(401);
    expect(res.body).toEqual({ message: "Invalid token" });
  });

  test("401 - JsonWebTokenError answers Invalid token", () => {
    let err;
    try {
      jwt.verify("not-a-token", "secret");
    } catch (e) {
      err = e;
    }
    const res = run(err);
    expect(res.statusCode).toBe(401);
    expect(res.body).toEqual({ message: "Invalid token" });
  });

  test("403 - Forbidden answers You are not authorized", () => {
    const res = run({ name: "Forbidden" });
    expect(res.statusCode).toBe(403);
    expect(res.body).toEqual({ message: "You are not authorized" });
  });

  test("404 - NotFound uses the thrown message", () => {
    const res = run({ name: "NotFound", message: "Product not found" });
    expect(res.statusCode).toBe(404);
    expect(res.body).toEqual({ message: "Product not found" });
  });

  test("500 - unknown errors answer Internal server error", () => {
    jest.spyOn(console, "log").mockImplementation(() => {});
    const res = run(new Error("boom"));
    expect(res.statusCode).toBe(500);
    expect(res.body).toEqual({ message: "Internal server error" });
  });
});
