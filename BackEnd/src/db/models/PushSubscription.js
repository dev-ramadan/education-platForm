import { DataTypes } from "sequelize";
import { sequelize } from "../connection.js";

// ✅ اشتراك المتصفح في إشعارات الموبايل (Web Push) — للمستخدم ممكن أكتر من جهاز
const PushSubscription = sequelize.define(
  "PushSubscription",
  {
    userId: { type: DataTypes.INTEGER, allowNull: false },
    endpoint: { type: DataTypes.TEXT, allowNull: false, unique: true },
    p256dh: { type: DataTypes.TEXT, allowNull: false },
    auth: { type: DataTypes.TEXT, allowNull: false },
  },
  { timestamps: true }
);

export default PushSubscription;
