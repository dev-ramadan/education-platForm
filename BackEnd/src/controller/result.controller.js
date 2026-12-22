import { submitResult, getMyResults, getAllResults } from "../services/result.js";
import { resMsg } from "../utils/globaleMessage.js";

// التصحيح بيحصل على السيرفر، والعميل يبعت اختياراته بس
export const add = async (req, res) => {
  const result = await submitResult(req);
  resMsg(res, 201, "تم تصحيح الامتحان وحفظ النتيجة", result);
};

export const myResults = async (req, res) => {
  const results = await getMyResults(req);
  resMsg(res, 200, "تم جلب النتائج بنجاح", results);
};

export const allResults = async (req, res) => {
  const results = await getAllResults(req);
  resMsg(res, 200, "تم جلب جميع النتائج بنجاح", results);
};
