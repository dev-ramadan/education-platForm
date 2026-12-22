import {
  getMyNotifications,
  getUnreadCount,
  markAllAsRead,
  markAsRead,
} from "../services/notification.js";
import { resMsg } from "../utils/globaleMessage.js";

export const getAll = async (req, res) => {
  const notifications = await getMyNotifications(req);
  resMsg(res, 200, "تم جلب الإشعارات", notifications);
};

export const unreadCount = async (req, res) => {
  const data = await getUnreadCount(req);
  resMsg(res, 200, "عدد الإشعارات غير المقروءة", data);
};

export const read = async (req, res) => {
  const notification = await markAsRead(req);
  resMsg(res, 200, "تم تعليم الإشعار كمقروء", notification);
};

export const readAll = async (req, res) => {
  const data = await markAllAsRead(req);
  resMsg(res, 200, "تم تعليم كل الإشعارات كمقروءة", data);
};
