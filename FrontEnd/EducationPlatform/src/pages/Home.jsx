import { Link } from "react-router-dom";

export default function Home() {
  return (
    <div className="relative min-h-screen bg-slate-50 overflow-hidden" dir="rtl">
      {/* Decorative Backgrounds */}
      <div className="absolute top-[-10%] left-[-10%] w-96 h-96 bg-blue-400 rounded-full mix-blend-multiply filter blur-3xl opacity-30 animate-blob"></div>
      <div className="absolute top-[20%] right-[-10%] w-96 h-96 bg-indigo-400 rounded-full mix-blend-multiply filter blur-3xl opacity-30 animate-blob animation-delay-2000"></div>

      {/* Hero Section */}
      <div className="relative z-10 pt-32 pb-16 px-4 text-center max-w-5xl mx-auto animate-slide-up">
        <h1 className="text-[2rem] sm:text-5xl md:text-6xl lg:text-7xl font-black text-slate-800 mb-6 leading-[1.5] sm:leading-[1.3] [overflow-wrap:anywhere] [text-wrap:balance] py-1">
          ارتقِ بمهاراتك مع{" "}
          <span className="text-gradient">منصة تعليمية متكاملة</span>
        </h1>

        <p className="mt-6 text-base sm:text-lg md:text-xl text-slate-600 max-w-2xl mx-auto leading-relaxed">
          كورسات فيديو، امتحانات بتصحيح تلقائي على السيرفر، متابعة تقدم لكل درس، ولوحة تحكم كاملة
          للمعلم — من أول التسجيل لحد الشهادة.
        </p>

        <div className="mt-10 flex flex-col sm:flex-row gap-4 justify-center items-center">
          <Link
            to="/courses"
            className="px-8 py-4 bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-bold rounded-2xl shadow-xl hover:shadow-2xl hover:scale-105 transition-all text-lg w-full sm:w-auto"
          >
            تصفح الكورسات
          </Link>
          <Link
            to="/register"
            className="px-8 py-4 bg-white text-blue-600 font-bold rounded-2xl shadow-md border border-slate-200 hover:bg-slate-50 hover:scale-105 transition-all text-lg w-full sm:w-auto"
          >
            اعمل حساب مجاني
          </Link>
        </div>

        {/* Tech strip — بيوضح الاستاك اللي المشروع مبني بيه */}
        <div className="mt-12 flex flex-wrap justify-center items-center gap-3 text-sm font-bold text-slate-500">
          {["React", "Node.js", "Express", "PostgreSQL", "Sequelize", "JWT"].map((tech) => (
            <span
              key={tech}
              className="bg-white border border-slate-200 rounded-full px-4 py-1.5 shadow-sm"
              dir="ltr"
            >
              {tech}
            </span>
          ))}
        </div>
      </div>

      {/* Features */}
      <div className="relative z-10 grid md:grid-cols-3 gap-8 mt-16 px-6 max-w-6xl mx-auto pb-24">
        {[
          {
            title: "كورسات فيديو",
            desc: "دروس مرتبة في مسار واضح، والفيديو بيفتح للطالب المشترك بس.",
            icon: "📚",
          },
          {
            title: "امتحانات بتصحيح تلقائي",
            desc: "تايمر، وتصحيح على السيرفر، ودرجة محفوظة في ملفك بعد كل محاولة.",
            icon: "📝",
          },
          {
            title: "شهادة إتمام",
            desc: "بتظهر تلقائي لما تخلص 100% من دروس الكورس.",
            icon: "🎓",
          },
        ].map((item, index) => (
          <div
            key={item.title}
            className="glass p-8 rounded-3xl hover-scale animate-slide-up text-center border-t-4 border-t-blue-500"
            style={{ animationDelay: `${index * 150}ms` }}
          >
            <div className="text-5xl mb-4">{item.icon}</div>
            <h3 className="font-extrabold text-2xl mb-3 text-slate-800">{item.title}</h3>
            <p className="text-slate-600 leading-relaxed">{item.desc}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
