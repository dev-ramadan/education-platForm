import { useState, useEffect, useCallback } from "react";
import { fetchAllEnrollments, approveEnrollment, rejectEnrollment } from "../api/enrollment.api";
import { useAuth } from "./useAuth";
import { toast } from "react-hot-toast";

/**
 * useEnrollments — إدارة طلبات الاشتراك (للأدمن)
 */
export default function useEnrollments() {
  const [enrollments, setEnrollments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const { token } = useAuth();

  const load = useCallback(async () => {
    try {
      const data = await fetchAllEnrollments(token);
      setEnrollments(data);
      setError("");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [token]);

  const approve = async (id) => {
    try {
      await approveEnrollment(id, token);
      setEnrollments((prev) =>
        prev.map((item) => (item.id === id ? { ...item, status: "active" } : item))
      );
      toast.success("تم قبول الطلب بنجاح ✅");
    } catch {
      toast.error("حدث خطأ أثناء قبول الطلب");
    }
  };

  const reject = async (id) => {
    if (!window.confirm("هل أنت متأكد من رفض هذا الطلب؟")) return;
    try {
      await rejectEnrollment(id, token);
      setEnrollments((prev) =>
        prev.map((item) => (item.id === id ? { ...item, status: "rejected" } : item))
      );
      toast.success("تم رفض الطلب بنجاح");
    } catch {
      toast.error("حدث خطأ أثناء رفض الطلب");
    }
  };

  useEffect(() => {
    load();
  }, [load]);

  return { enrollments, loading, error, approve, reject };
}
