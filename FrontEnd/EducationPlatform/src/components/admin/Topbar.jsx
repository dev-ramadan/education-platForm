import { useNavigate, Link } from "react-router-dom";
import NotificationBell from "../common/NotificationBell";

export default function Topbar({ onMenuToggle }) {
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem("user") || "{}");

  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/login");
  };

  return (
    <div className="bg-white border-b border-slate-100 px-6 py-4 flex justify-between items-center shadow-sm">
      <div className="flex items-center gap-4">
        <button
          onClick={onMenuToggle}
          className="p-2 rounded-xl hover:bg-slate-100 md:hidden text-slate-600 focus:outline-none"
          title="افتح القائمة"
        >
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 12h16M4 18h16" />
          </svg>
        </button>
        <h2 className="text-xl font-black text-slate-800 hidden sm:block">لوحة التحكم</h2>
      </div>

      <div className="flex items-center gap-3">
        <NotificationBell />
        <Link
          to="/"
          className="hidden sm:inline text-sm font-bold text-slate-500 hover:text-blue-600 transition-colors"
        >
          الموقع الرئيسي
        </Link>

        <button
          onClick={logout}
          className="text-sm font-bold text-red-600 bg-red-50 hover:bg-red-100 px-4 py-2 rounded-xl transition-colors"
        >
          خروج
        </button>

        <div className="flex items-center gap-3">
          <div className="text-right hidden sm:block">
            <p className="font-bold text-slate-800 text-sm">{user.name || "المسؤول"}</p>
            <p className="text-xs text-slate-400">
              {user.role === "admin" ? "مدير النظام" : "معلم"}
            </p>
          </div>
          <div className="w-10 h-10 bg-gradient-to-tr from-blue-500 to-indigo-600 rounded-full flex items-center justify-center text-white font-bold shadow-md">
            {user.name?.charAt(0) || "A"}
          </div>
        </div>
      </div>
    </div>
  );
}
