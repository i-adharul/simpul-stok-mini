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
}

module.exports = ProductController;
