const { Op } = require("sequelize");
const { Product } = require("../models");

class ProductController {
  static async getProducts(req, res, next) {
    try {
      const { search } = req.query;

      const where = {};
      if (search) where.name = { [Op.iLike]: `%${search}%` };

      const products = await Product.findAll({
        where,
        order: [["name", "ASC"]],
      });

      res.status(200).json(products);
    } catch (err) {
      next(err);
    }
  }

  static async addProduct(req, res, next) {
    try {
      // stock is not taken from the body: it starts at 0 and only changes through movements.
      const { name, unit } = req.body || {};

      const product = await Product.create({ name, unit });

      res.status(201).json(product);
    } catch (err) {
      next(err);
    }
  }
}

module.exports = ProductController;
