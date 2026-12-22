import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import useNotifications from "../../hooks/useNotifications";
import { useAuth } from "../../hooks/useAuth";
import { disablePush, enablePush, getPushState, isPushSupported } from "../../utils/push";
import { toast } from "react-hot-toast";

/**
 * NotificationBell — جرس الإشعارات مع عدد غير المقروء وقائمة منسدلة
 * الإشعارات بتاعت المستخدم الحالي بس (السيرفر بيفلتر بالتوكن)
 */
export default function NotificationBell() {
  const [open, setOpen] = useState(false);
  const boxRef = useRef(null);
  const navigate = useNavigate();
  const { items, unread, loading, load, markRead, markAll } = useNotifications();
  const { token } = useAuth();
  const [pushState, setPushState] = useState("off");
  const [pushBusy, setPushBusy] = useState(false);

  useEffect(() => {
    if (!isPushSupported()) return;
    getPushState().then(setPushState).catch(() => setPushState("off"));
  }, []);

  const handleEnablePush = async () => {
    try {
      setPushBusy(true);
      await enablePush(token);
      setPushState("subscribed");
      toast.success("تم تفعيل إشعارات الموبايل 🔔");
    } catch (error) {
      toast.error(error.message || "تعذر تفعيل الإشعارات");
    } finally {
      setPushBusy(false);
    }
  };

  const handleDisablePush = async () => {
    try {
      setPushBusy(true);
      await disablePush(token);
      setPushState(await getPushState());
      toast.success("تم إيقاف إشعارات الموبايل");
    } catch {
      toast.error("تعذر إيقاف الإشعارات");
    } finally {
      setPushBusy(false);
    }
  };

  // قفل القائمة لما تدوس براها
  useEffect(() => {
    if (!open) return;

    const onClick = (event) => {
      if (boxRef.current && !boxRef.current.contains(event.target)) {
        setOpen(false);
      }
    };

    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, [open]);

  const toggle = () => {
    const next = !open;
    setOpen(next);
    if (next) load();
  };

  const handleItemClick = async (item) => {
    if (!item.isRead) await markRead(item.id);
    setOpen(false);
    if (item.link) navigate(item.link);
  };

  return (
    <div className="relative" ref={boxRef}>
      <button
        onClick={toggle}
        className="relative p-2 rounded-xl hover:bg-slate-100 text-slate-600 transition-colors"
        title="الإشعارات"
        aria-label="الإشعارات"
      >
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="1.8"
            d="M15 17h5l-1.4-1.4A2 2 0 0118 14.2V11a6 6 0 10-12 0v3.2c0 .5-.2 1-.6 1.4L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9"
          />
        </svg>

        {unread > 0 && (
          <span className="absolute -top-0.5 -left-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-red-500 text-white text-[11px] font-black flex items-center justify-center">
            {unread > 9 ? "9+" : unread}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute left-0 mt-2 w-80 max-w-[85vw] bg-white rounded-2xl shadow-2xl border border-slate-100 z-[200] overflow-hidden">
          <div className="flex items-center justify-between px-4 py-3 border-b border-slate-100">
            <h3 className="font-black text-slate-800 text-sm">الإشعارات</h3>
            {unread > 0 && (
              <button
                onClick={markAll}
                className="text-xs font-bold text-blue-600 hover:text-blue-700"
              >
                تعليم الكل كمقروء
              </button>
            )}
          </div>

          <div className="max-h-80 overflow-y-auto">
            {loading && items.length === 0 ? (
              <p className="text-center text-slate-400 text-sm py-8">جاري التحميل...</p>
            ) : items.length === 0 ? (
              <p className="text-center text-slate-400 text-sm py-8">مفيش إشعارات لحد الآن</p>
            ) : (
              items.map((item) => (
                <button
                  key={item.id}
                  onClick={() => handleItemClick(item)}
                  className={`w-full text-right px-4 py-3 border-b border-slate-50 hover:bg-slate-50 transition-colors ${
                    item.isRead ? "bg-white" : "bg-blue-50/50"
                  }`}
                >
                  <div className="flex items-start gap-2">
                    {!item.isRead && (
                      <span className="w-2 h-2 rounded-full bg-blue-500 mt-1.5 shrink-0" />
                    )}
                    <div className="flex-1">
                      <p className={`text-sm ${item.isRead ? "text-slate-600" : "text-slate-900 font-bold"}`}>
                        {item.title}
                      </p>
                      {item.message && (
                        <p className="text-xs text-slate-500 mt-1 leading-relaxed">{item.message}</p>
                      )}
                      <p className="text-[11px] text-slate-400 mt-1">
                        {new Date(item.createdAt).toLocaleString("ar-EG", {
                          day: "numeric",
                          month: "short",
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </p>
                    </div>
                  </div>
                </button>
              ))
            )}
          </div>

          {isPushSupported() && (
            <div className="px-4 py-3 bg-slate-50 border-t border-slate-100">
              {pushState === "subscribed" ? (
                <button
                  onClick={handleDisablePush}
                  disabled={pushBusy}
                  className="w-full text-xs font-bold text-slate-500 hover:text-red-600 disabled:opacity-60"
                >
                  إيقاف إشعارات الموبايل
                </button>
              ) : (
                <button
                  onClick={handleEnablePush}
                  disabled={pushBusy || pushState === "denied"}
                  className="w-full text-xs font-bold text-blue-600 hover:text-blue-700 disabled:opacity-60 disabled:cursor-not-allowed"
                >
                  {pushBusy
                    ? "جاري التفعيل..."
                    : pushState === "denied"
                    ? "الإشعارات متقفلة من إعدادات المتصفح"
                    : "🔔 شغّل إشعارات الموبايل"}
                </button>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
