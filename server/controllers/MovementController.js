const { Product, Movement, User, sequelize } = require("../models");

class MovementController {
  static async getMovements(req, res, next) {
    try {
      const movements = await Movement.findAll({
        attributes: ["id", "type", "qty", "note", "createdAt"],
        include: [
          { model: Product, attributes: ["id", "name", "unit"] },
          { model: User, attributes: ["id", "email"] },
        ],
        // id breaks ties when two movements have the same createdAt.
        order: [
          ["createdAt", "DESC"],
          ["id", "DESC"],
        ],
      });

      res.status(200).json(movements);
    } catch (err) {
      next(err);
    }
  }

  static async create(req, res, next) {
    const t = await sequelize.transaction();
    try {
      const { id } = req.params;
      const { type, qty, note } = req.body || {};

      // A non-numeric id would make Postgres throw (500); it is simply a product that does not exist.
      if (!/^\d+$/.test(id)) throw { name: "NotFound", message: "Product not found" };

      // SELECT ... FOR UPDATE: the row stays locked until commit or rollback, so a second
      // request for the same product waits here and then reads the new stock, not the old one.
      const product = await Product.findByPk(id, { transaction: t, lock: t.LOCK.UPDATE });
      if (!product) throw { name: "NotFound", message: "Product not found" };

      if (type === "out" && product.stock < qty) {
        throw { name: "BadRequest", message: "Insufficient stock" };
      }

      // Model validation (type, qty) runs here, inside the transaction, so a failure rolls back.
      const movement = await Movement.create(
        { ProductId: product.id, UserId: req.loginInfo.id, type, qty, note: note || null },
        { transaction: t }
      );

      product.stock = type === "in" ? product.stock + Number(qty) : product.stock - Number(qty);
      await product.save({ transaction: t });

      await t.commit();

      res.status(201).json({
        movement,
        product: { id: product.id, name: product.name, unit: product.unit, stock: product.stock },
      });
    } catch (err) {
      await t.rollback();
      next(err);
    }
  }
}

module.exports = MovementController;
