import { Navigate } from "react-router-dom";

// 🔒 أي حد مسجل دخول
export const RequireAuth = ({ children }) => {
  const token = localStorage.getItem("token");
  if (!token) return <Navigate to="/login" replace />;
  return children;
};

// 🔒 أدمن أو معلم
export const RequireStaff = ({ children }) => {
  const token = localStorage.getItem("token");
  const user = JSON.parse(localStorage.getItem("user") || "{}");
  const isStaff = user.role === "admin" || user.role === "instructor";

  if (!token || !isStaff) {
    return <Navigate to="/login" replace />;
  }

  return children;
};
