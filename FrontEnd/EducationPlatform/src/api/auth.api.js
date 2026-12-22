import { apiFetch } from "./config";

// كل المستخدمين (أدمن فقط)
export const fetchAllUsers = async (token) => {
  const data = await apiFetch("/auth/users", { token });
  return data.data || [];
};

export const loginRequest = async ({ email, password }) => {
  const data = await apiFetch("/auth/login", { method: "POST", body: { email, password } });
  return data.data;
};

export const registerRequest = async ({ name, email, password }) => {
  const data = await apiFetch("/auth/create", { method: "POST", body: { name, email, password } });
  return data.data;
};
