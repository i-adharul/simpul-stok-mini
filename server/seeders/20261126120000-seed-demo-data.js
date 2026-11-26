"use strict";
const { hashPassword } = require("../helpers/bcrypt");
const products = require("../../data/products.json");
const movements = require("../../data/movements.json");

const DAY = 24 * 60 * 60 * 1000;
const now = Date.now();

const users = [
  { email: "admin@mail.com", password: hashPassword("admin123"), role: "admin" },
  { email: "staff@mail.com", password: hashPassword("staff123"), role: "staff" },
];
users.forEach((el) => {
  el.createdAt = el.updatedAt = new Date(now - 15 * DAY);
});

const movementRows = movements.map(({ daysAgo, ...el }) => {
  const date = new Date(now - daysAgo * DAY);
  return { ...el, createdAt: date, updatedAt: date };
});

// Stock is computed from the movements, so the seeded numbers always match the history.
const productRows = products.map((el, i) => {
  let stock = 0;
  movements.forEach((m) => {
    if (m.ProductId === i + 1) stock += m.type === "in" ? m.qty : -m.qty;
  });
  return {
    ...el,
    stock,
    createdAt: new Date(now - 15 * DAY),
    updatedAt: new Date(now),
  };
});

const options = { truncate: true, cascade: true, restartIdentity: true };

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    // Start from empty tables with ids reset, because movements.json refers to ids 1..10.
    await queryInterface.bulkDelete("Users", null, options);
    await queryInterface.bulkDelete("Products", null, options);

    await queryInterface.bulkInsert("Users", users);
    await queryInterface.bulkInsert("Products", productRows);
    await queryInterface.bulkInsert("Movements", movementRows);
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.bulkDelete("Movements", null, options);
    await queryInterface.bulkDelete("Products", null, options);
    await queryInterface.bulkDelete("Users", null, options);
  },
};
