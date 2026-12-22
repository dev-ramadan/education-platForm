import { apiFetch } from "./config";

export const createQuiz = async (quizData, token) => {
  const data = await apiFetch("/api/quiz", { method: "POST", body: quizData, token });
  return data.data;
};

export const createQuestion = async ({ quizId, question }, token) => {
  const data = await apiFetch("/api/question", { method: "POST", body: { quizId, question }, token });
  return data.data;
};

export const createOptions = async ({ questionId, options }, token) => {
  await apiFetch("/api/option", { method: "POST", body: { questionId, options }, token });
};

// تسليم الامتحان — السيرفر هو اللي بيصحح
export const submitQuiz = async ({ quizId, answers }, token) => {
  const data = await apiFetch("/api/result", { method: "POST", body: { quizId, answers }, token });
  return data.data;
};

export const fetchMyResults = async (token) => {
  const data = await apiFetch("/api/result/my-results", { token });
  return data.data || [];
};
