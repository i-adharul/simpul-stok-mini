const express = require("express");
const { sequelize } = require("../models");
const UserController = require("../controllers/UserController");
const ProductController = require("../controllers/ProductController");
const MovementController = require("../controllers/MovementController");
const authentication = require("../middlewares/authentication");
const authorization = require("../middlewares/authorization");
const router = express.Router();

router.get("/health", async (req, res) => {
  try {
    await sequelize.authenticate();
    res.status(200).json({ status: "ok", backend: "express", database: "ok" });
  } catch (err) {
    res.status(503).json({ status: "error", backend: "express", database: "error" });
  }
});

router.post("/register", UserController.register);
router.post("/login", UserController.login);
router.post("/demo-login", UserController.demoLogin);

router.use(authentication);

router.get("/products", ProductController.getProducts);
router.post("/products", authorization, ProductController.addProduct);
router.post("/products/:id/movements", MovementController.create);
router.get("/movements", MovementController.getMovements);

module.exports = router;
