function authorization(req, res, next) {
  try {
    if (req.loginInfo.role !== "admin") throw { name: "Forbidden" };

    next();
  } catch (err) {
    next(err);
  }
}

module.exports = authorization;
