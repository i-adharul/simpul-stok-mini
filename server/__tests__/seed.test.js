const { Sequelize } = require("sequelize");
const { User, Product, Movement, sequelize } = require("../models");
const seeder = require("../seeders/20261126120000-seed-demo-data");
const { queryInterface } = sequelize;

const options = { truncate: true, cascade: true, restartIdentity: true };

afterAll(async () => {
  await queryInterface.bulkDelete("Movements", null, options);
  await queryInterface.bulkDelete("Products", null, options);
  await queryInterface.bulkDelete("Users", null, options);
  await sequelize.close();
});

// The daily demo reset (npm run reset:demo) runs this seeder on a database that visitors have changed.
describe("demo data seeder", () => {
  test("restores the demo data, and gives the same result when run twice", async () => {
    // What a visitor might leave behind.
    await User.create({ email: "pengunjung@mail.com", password: "12345" });
    await Product.create({ name: "Produk Kotor", unit: "pcs" });

    for (let run = 1; run <= 2; run++) {
      await seeder.up(queryInterface, Sequelize);

      const users = await User.findAll({ order: [["id", "ASC"]] });
      expect(users.map((el) => [el.id, el.email, el.role])).toEqual([
        [1, "admin@mail.com", "admin"],
        [2, "staff@mail.com", "staff"],
      ]);
      expect(await Product.count()).toBe(10);
      expect(await Movement.count()).toBe(20);

      // Every product's stock equals its history: sum of in minus sum of out.
      const products = await Product.findAll({ include: Movement });
      for (const product of products) {
        const fromHistory = product.Movements.reduce((sum, m) => sum + (m.type === "in" ? m.qty : -m.qty), 0);
        expect(product.stock).toBe(fromHistory);
      }
      expect(products.filter((el) => el.stock <= 5)).toHaveLength(3);
    }
  });
});
