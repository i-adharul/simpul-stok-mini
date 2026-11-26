const { User } = require("../models");
const { comparePassword } = require("../helpers/bcrypt");
const { signToken } = require("../helpers/jwt");

class UserController {
  static async register(req, res, next) {
    try {
      const { email, password } = req.body || {};

      // role from the body is ignored: register always creates staff
      const user = await User.create({ email, password });

      res.status(201).json({
        id: user.id,
        email: user.email,
        role: user.role,
      });
    } catch (err) {
      next(err);
    }
  }

  static async login(req, res, next) {
    try {
      const { email, password } = req.body || {};

      if (!email) throw { name: "BadRequest", message: "Email is required" };
      if (!password) throw { name: "BadRequest", message: "Password is required" };

      const user = await User.findOne({ where: { email } });

      if (!user || !comparePassword(password, user.password)) {
        throw { name: "Unauthorized", message: "Invalid email/password" };
      }

      const access_token = signToken({ id: user.id, email: user.email, role: user.role });

      res.status(200).json({
        access_token,
        email: user.email,
        role: user.role,
      });
    } catch (err) {
      next(err);
    }
  }

  static async demoLogin(req, res, next) {
    try {
      // Read on every request (not at start) so it can be switched off without a code change.
      if (process.env.DEMO_MODE !== "true") throw { name: "NotFound", message: "Not found" };

      const { role } = req.body || {};
      if (role !== "admin" && role !== "staff") {
        throw { name: "BadRequest", message: "Role must be admin or staff" };
      }

      // Look up by the seeded demo email, not by role: registered users are staff too.
      const user = await User.findOne({ where: { email: `${role}@mail.com` } });
      if (!user) throw { name: "NotFound", message: "Not found" };

      const access_token = signToken({ id: user.id, email: user.email, role: user.role });

      res.status(200).json({
        access_token,
        email: user.email,
        role: user.role,
      });
    } catch (err) {
      next(err);
    }
  }
}

module.exports = UserController;
