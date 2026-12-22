import { useState, useEffect, useCallback } from "react";
import { useParams } from "react-router-dom";
import { fetchCourseById, fetchCourseContent, fetchInstructor } from "../api/courses.api";
import { fetchMyEnrollments, fetchCourseEnrollment } from "../api/enrollment.api";
import { useAuth } from "./useAuth";

/**
 * useCourseDetails — بيانات الكورس + المحاضر + حالة الاشتراك + المحتوى
 * المحتوى (الفيديوهات والأسئلة) بييجي من السيرفر للمشتركين بس
 */
export default function useCourseDetails() {
  const { id } = useParams();
  const { token } = useAuth();

  const [course, setCourse] = useState(null);
  const [content, setContent] = useState(null);
  const [instructor, setInstructor] = useState(null);
  const [enrollmentStatus, setEnrollmentStatus] = useState(false);
  const [enrollmentData, setEnrollmentData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const load = useCallback(async () => {
    try {
      const courseData = await fetchCourseById(id);
      setCourse(courseData);
      setError(null);

      if (courseData?.instructorId) {
        const instructorData = await fetchInstructor(courseData.instructorId).catch(() => null);
        setInstructor(instructorData);
      }

      if (!token) {
        setEnrollmentStatus(false);
        return;
      }

      const enrollments = await fetchMyEnrollments(token).catch(() => []);
      const mine = enrollments.find((item) => Number(item.courseId) === Number(id));
      setEnrollmentStatus(mine ? mine.status : false);

      if (mine?.status === "active") {
        const [contentData, fullEnrollment] = await Promise.all([
          fetchCourseContent(id, token),
          fetchCourseEnrollment(id, token).catch(() => []),
        ]);
        setContent(contentData);
        setEnrollmentData(fullEnrollment[0] || null);
      }
    } catch (err) {
      setError(err.message || "حدث خطأ في تحميل الكورس");
    } finally {
      setLoading(false);
    }
  }, [id, token]);

  useEffect(() => {
    if (id) load();
  }, [id, load]);

  const reload = async () => {
    setLoading(true);
    await load();
  };

  return {
    course,
    content,
    instructor,
    enrollmentStatus,
    enrollmentData,
    loading,
    error,
    reload,
  };
}
