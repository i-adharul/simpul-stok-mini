const express = require("express");
const { sequelize } = require("../models");
const UserController = require("../controllers/UserController");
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

module.exports = router;
