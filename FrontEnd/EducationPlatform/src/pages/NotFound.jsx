import { Link } from "react-router-dom";

export default function NotFound() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-slate-50 px-4" dir="rtl">
      <p className="text-7xl font-black text-blue-600 mb-4">404</p>
      <h1 className="text-2xl font-black text-slate-800 mb-2">الصفحة غير موجودة</h1>
      <p className="text-slate-500 mb-8 text-center">
        الرابط اللي فتحته مش موجود أو اتغيّر.
      </p>
      <div className="flex gap-3">
        <Link
          to="/"
          className="bg-blue-600 text-white font-bold px-6 py-3 rounded-xl hover:bg-blue-700 transition-colors"
        >
          الرئيسية
        </Link>
        <Link
          to="/courses"
          className="bg-white border border-slate-200 text-slate-700 font-bold px-6 py-3 rounded-xl hover:bg-slate-50 transition-colors"
        >
          الكورسات
        </Link>
      </div>
    </div>
  );
}
