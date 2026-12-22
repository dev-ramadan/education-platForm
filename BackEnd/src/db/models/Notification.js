import { DataTypes } from "sequelize";
import { sequelize } from "../connection.js";

// ✅ إشعار لمستخدم واحد (الطالب أو الأدمن أو المعلم)
const Notification = sequelize.define(
  "Notification",
  {
    userId: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    type: {
      type: DataTypes.ENUM(
        "enrollment_request",
        "enrollment_approved",
        "enrollment_rejected"
      ),
      allowNull: false,
    },
    title: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    message: {
      type: DataTypes.TEXT,
    },
    link: {
      type: DataTypes.STRING,
    },
    isRead: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
    },
  },
  { timestamps: true }
);

export default Notification;
