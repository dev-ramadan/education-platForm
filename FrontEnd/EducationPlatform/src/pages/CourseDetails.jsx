import { useState } from "react";
import useCourseDetails from "../hooks/useCourseDetails";
import useProgress from "../hooks/useProgress";
import LessonSidebar from "../components/course/LessonSidebar";
import VideoSection from "../components/course/VideoSection";
import QuizSection from "../components/course/QuizSection";
import CertificateModal from "../components/course/CertificateModal";
import SubscribeModal from "../components/course/SubscribeModal";
import LoadingSpinner from "../components/common/LoadingSpinner";

export default function CourseDetails() {
  const {
    course,
    content,
    instructor,
    enrollmentStatus,
    enrollmentData,
    loading,
    error,
    reload,
  } = useCourseDetails();

  const [activeItem, setActiveItem] = useState(null);
  const [activeType, setActiveType] = useState("lesson");
  const [showCertificate, setShowCertificate] = useState(false);
  const [showSubscribe, setShowSubscribe] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const { completedLessons, markComplete, lessonProgress, updateLessonProgress } = useProgress(
    enrollmentData,
    course?.id
  );

  if (loading) return <LoadingSpinner fullScreen />;
  if (error) return <p className="text-center text-red-500 mt-24 text-xl font-bold">{error}</p>;
  if (!course) return <p className="text-center mt-24 text-xl font-bold">الكورس غير موجود</p>;

  const isActive = enrollmentStatus === "active" && content;
  const lessons = isActive ? content.Lessons || [] : course.Lessons || [];
  const quizzes = isActive ? content.Quizzes || [] : course.Quizzes || [];

  // ── واجهة الطالب المشترك ──
  if (isActive) {
    const totalLessons = lessons.length;

    const getLessonProgress = (lessonId) => {
      if (completedLessons.includes(lessonId)) return 100;
      return lessonProgress[lessonId] || 0;
    };

    const totalProgress = lessons.reduce((sum, lesson) => sum + getLessonProgress(lesson.id), 0);
    const progressPercent = totalLessons > 0 ? Math.round(totalProgress / totalLessons) : 0;
    const isCompleted = progressPercent === 100 && totalLessons > 0;

    const currentItem = activeItem || lessons[0];
    const currentType = activeItem ? activeType : lessons.length > 0 ? "lesson" : "none";

    return (
      <div className="min-h-screen bg-slate-50 flex flex-col md:flex-row pt-20" dir="rtl">
        <div className="md:hidden bg-white border-b border-slate-200 p-4 sticky top-20 z-20 flex justify-between items-center shadow-sm">
          <button
            onClick={() => setSidebarOpen(true)}
            className="flex items-center gap-2 bg-indigo-50 text-indigo-700 font-bold px-4 py-2.5 rounded-xl border border-indigo-100 transition-all active:scale-95"
            title="محتوى الكورس"
          >
            📚 محتوى الكورس ({progressPercent}%)
          </button>
          <span className="text-slate-700 font-bold text-sm truncate pl-2 max-w-[180px]">
            {currentType === "quiz" ? "📝 " : "🎥 "}
            {currentItem?.title || "اختر درس"}
          </span>
        </div>

        <LessonSidebar
          course={{ ...content, Lessons: lessons, Quizzes: quizzes }}
          completedLessons={completedLessons}
          lessonProgress={lessonProgress}
          currentItem={currentItem}
          currentType={currentType}
          progressPercent={progressPercent}
          isCompleted={isCompleted}
          onSelectLesson={(lesson) => {
            setActiveItem(lesson);
            setActiveType("lesson");
            setSidebarOpen(false);
          }}
          onSelectQuiz={(quiz) => {
            setActiveItem(quiz);
            setActiveType("quiz");
            setSidebarOpen(false);
          }}
          onShowCertificate={() => {
            setShowCertificate(true);
            setSidebarOpen(false);
          }}
          isOpen={sidebarOpen}
          onClose={() => setSidebarOpen(false)}
        />

        <div className="flex-1 p-4 md:p-8 overflow-y-auto relative">
          {currentType === "lesson" && currentItem ? (
            <VideoSection
              key={currentItem.id}
              lesson={currentItem}
              course={content}
              completedLessons={completedLessons}
              onMarkComplete={markComplete}
              onUpdateProgress={updateLessonProgress}
            />
          ) : currentType === "quiz" && currentItem ? (
            <QuizSection key={currentItem.id} quiz={currentItem} />
          ) : (
            <div className="flex items-center justify-center h-full text-slate-500 text-xl font-bold">
              لا توجد دروس في هذا الكورس لسه
            </div>
          )}
        </div>

        <CertificateModal
          isOpen={showCertificate}
          onClose={() => setShowCertificate(false)}
          course={course}
          instructor={instructor}
        />
      </div>
    );
  }

  // ── واجهة تفاصيل الكورس (غير مشترك) ──
  return (
    <div className="min-h-screen bg-slate-50 pt-24 pb-20 relative overflow-hidden" dir="rtl">
      <div className="absolute top-0 left-[-10%] w-96 h-96 bg-blue-300 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob" />

      <div className="max-w-5xl mx-auto px-4 grid md:grid-cols-3 gap-8 relative z-10">
        <div className="md:col-span-2 space-y-8 animate-slide-up">
          <div className="glass p-8 rounded-3xl">
            <h1 className="text-4xl font-black text-slate-800 mb-4">{course.title}</h1>
            <p className="text-lg text-slate-600 leading-relaxed">{course.description}</p>
          </div>

          {/* محتوى الكورس — عناوين بس، الفيديوهات بعد الاشتراك */}
          <div className="glass p-8 rounded-3xl">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold text-slate-800">محتوى الكورس</h2>
              <span className="text-sm font-bold text-slate-500">
                {lessons.length} درس · {quizzes.length} امتحان
              </span>
            </div>

            <div className="space-y-3">
              {lessons.map((lesson, index) => (
                <div
                  key={lesson.id}
                  className="flex items-center gap-3 p-4 rounded-xl bg-slate-50 border border-slate-100"
                >
                  <span className="w-8 h-8 rounded-full bg-white border border-slate-200 text-slate-500 text-sm font-black flex items-center justify-center">
                    {index + 1}
                  </span>
                  <span className="flex-1 font-bold text-slate-700">{lesson.title}</span>
                  <span className="text-slate-400 text-lg">🔒</span>
                </div>
              ))}

              {quizzes.map((quiz) => (
                <div
                  key={quiz.id}
                  className="flex items-center gap-3 p-4 rounded-xl bg-purple-50 border border-purple-100"
                >
                  <span className="text-xl">📝</span>
                  <span className="flex-1 font-bold text-purple-800">{quiz.title}</span>
                  <span className="text-xs font-bold text-purple-500">{quiz.duration} دقيقة</span>
                </div>
              ))}

              {lessons.length === 0 && quizzes.length === 0 && (
                <p className="text-slate-500 text-center py-6">لم تتم إضافة محتوى لهذا الكورس بعد.</p>
              )}
            </div>

            <p className="mt-6 text-sm text-slate-500 bg-blue-50 border border-blue-100 rounded-xl p-4">
              الفيديوهات والامتحانات بتتفتح بعد قبول الاشتراك — العناوين بس ظاهرة هنا.
            </p>
          </div>
        </div>

        <div className="md:col-span-1 animate-slide-up" style={{ animationDelay: "200ms" }}>
          <div className="glass-dark p-6 rounded-3xl sticky top-28 border-t-4 border-t-blue-500">
            <div className="text-center mb-6">
              <div className="text-4xl font-black mb-2 text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-indigo-300">
                {course.price} ج.م
              </div>
              <p className="text-slate-300 text-sm">ادفع مرة واحدة وتملك الكورس للأبد</p>
            </div>

            {enrollmentStatus === "pending" ? (
              <div className="bg-yellow-500/20 text-yellow-300 p-4 rounded-xl text-center font-bold border border-yellow-500/30">
                طلبك قيد المراجعة ⏳
              </div>
            ) : enrollmentStatus === "rejected" ? (
              <div className="bg-red-500/20 text-red-300 p-4 rounded-xl text-center font-bold border border-red-500/30">
                تم رفض الطلب ❌
              </div>
            ) : (
              <button
                onClick={() => setShowSubscribe(true)}
                className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-bold py-4 rounded-xl hover:shadow-[0_0_20px_rgba(79,70,229,0.4)] hover:scale-105 transition-all"
              >
                اشترك الآن
              </button>
            )}

            {instructor && (
              <div className="mt-8 pt-6 border-t border-slate-700/50 flex items-center gap-4">
                <div className="w-14 h-14 bg-slate-700 rounded-full flex items-center justify-center text-2xl">
                  👨‍🏫
                </div>
                <div>
                  <p className="font-bold text-slate-100">{instructor.name}</p>
                  <p className="text-sm text-slate-400">محاضر الكورس</p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      <SubscribeModal
        isOpen={showSubscribe}
        onClose={() => setShowSubscribe(false)}
        course={course}
        onSubscribed={reload}
      />
    </div>
  );
}
