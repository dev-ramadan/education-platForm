import { getPublicKey, removeSubscription, saveSubscription } from "../services/push.js";
import { resMsg } from "../utils/globaleMessage.js";

export const publicKey = async (req, res) => {
  const data = getPublicKey();
  resMsg(res, 200, "مفتاح الإشعارات", data);
};

export const subscribe = async (req, res) => {
  const data = await saveSubscription(req);
  resMsg(res, 201, "تم تفعيل إشعارات الموبايل", data);
};

export const unsubscribe = async (req, res) => {
  const data = await removeSubscription(req);
  resMsg(res, 200, "تم إيقاف إشعارات الموبايل", data);
};
