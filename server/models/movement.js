"use strict";
const { Model } = require("sequelize");

module.exports = (sequelize, DataTypes) => {
  class Movement extends Model {
    static associate(models) {
      Movement.belongsTo(models.User);
      Movement.belongsTo(models.Product);
    }
  }
  Movement.init(
    {
      ProductId: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },
      UserId: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },
      type: {
        type: DataTypes.STRING,
        allowNull: false,
        validate: {
          notNull: { msg: "Type must be in or out" },
          isIn: { args: [["in", "out"]], msg: "Type must be in or out" },
        },
      },
      qty: {
        type: DataTypes.INTEGER,
        allowNull: false,
        validate: {
          notNull: { msg: "Qty must be at least 1" },
          isInt: { msg: "Qty must be at least 1" },
          min: { args: [1], msg: "Qty must be at least 1" },
        },
      },
      note: DataTypes.STRING,
    },
    {
      sequelize,
      modelName: "Movement",
    }
  );
  return Movement;
};
