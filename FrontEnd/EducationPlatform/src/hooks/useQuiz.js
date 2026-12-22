import { useState, useEffect, useCallback } from "react";
import { submitQuiz } from "../api/quiz.api";
import { useAuth } from "./useAuth";

/**
 * useQuiz — منطق الامتحان (إجابات، تايمر، تسليم)
 * السيرفر هو اللي بيصحح، والـ hook بيستقبل النتيجة والتفاصيل.
 * الحالة بتتصفر لما الامتحان يتغير لأن الكومبوننت بيتعملها remount بـ key.
 */
export default function useQuiz(quiz) {
  const { token } = useAuth();
  const [answers, setAnswers] = useState({});
  const [quizSubmitted, setQuizSubmitted] = useState(false);
  const [result, setResult] = useState(null);
  const [timeLeft, setTimeLeft] = useState(() => (quiz?.duration || 0) * 60);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const handleOptionSelect = (questionId, optionId) => {
    setAnswers((prev) => ({ ...prev, [questionId]: optionId }));
  };

  const handleSubmit = useCallback(async () => {
    if (!quiz || quizSubmitted || submitting) return;

    try {
      setSubmitting(true);
      setError("");

      const payload = Object.entries(answers).map(([questionId, optionId]) => ({
        questionId: Number(questionId),
        optionId: Number(optionId),
      }));

      const data = await submitQuiz({ quizId: quiz.id, answers: payload }, token);

      setResult(data);
      setQuizSubmitted(true);
    } catch (err) {
      setError(err.message || "تعذر تسليم الامتحان، جرب تاني");
    } finally {
      setSubmitting(false);
    }
  }, [answers, quiz, quizSubmitted, submitting, token]);

  // التايمر — بيسلّم تلقائي لما الوقت يخلص
  useEffect(() => {
    if (!quiz || quizSubmitted) return;

    const timer = setTimeout(() => {
      if (timeLeft <= 0) handleSubmit();
      else setTimeLeft((prev) => prev - 1);
    }, 1000);

    return () => clearTimeout(timer);
  }, [timeLeft, quiz, quizSubmitted, handleSubmit]);

  return {
    answers,
    quizSubmitted,
    result,
    timeLeft,
    submitting,
    error,
    handleOptionSelect,
    handleSubmit,
  };
}
