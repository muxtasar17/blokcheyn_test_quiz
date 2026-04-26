import { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import ProgressBar from "../components/ProgressBar";
import { getQuiz, saveResult } from "../services/api";
import {
  clearProgress,
  getOrCreateUserId,
  getProgress,
  saveLastResult,
  saveProgress
} from "../utils/storage";
import localQuestions from "../data/blockchainQuestions.json";

const AUTO_NEXT_DELAY_MS = 1400;

const shuffleArray = (arr) => {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
};

const shuffleOptions = (question) => {
  const mapped = question.options.map((text, index) => ({ text, index }));
  const shuffled = shuffleArray(mapped);
  return {
    ...question,
    options: shuffled.map((item) => item.text),
    correctIndex: shuffled.findIndex((item) => item.index === question.correctIndex)
  };
};

const buildLocalQuiz = (requestedLimit) => {
  const shuffledQuestions = shuffleArray(localQuestions).map((item, idx) => ({
    _id: item._id || `local-${idx + 1}`,
    question: item.question,
    options: item.options,
    correctIndex: item.correctIndex
  }));

  const limit =
    requestedLimit === "all"
      ? shuffledQuestions.length
      : Math.max(1, Math.min(Number(requestedLimit) || shuffledQuestions.length, shuffledQuestions.length));

  return shuffledQuestions.slice(0, limit).map((item) => shuffleOptions(item));
};

function QuizPage() {
  const { mode } = useParams();
  const navigate = useNavigate();

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [questions, setQuestions] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState({});
  const [feedback, setFeedback] = useState(null);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);

  const limit = useMemo(() => {
    if (mode === "all") return "all";
    const numeric = Number(mode);
    return Number.isNaN(numeric) ? 10 : numeric;
  }, [mode]);

  useEffect(() => {
    const loadQuiz = async () => {
      setLoading(true);
      setError("");
      try {
        const saved = getProgress();
        if (saved?.mode === mode && Array.isArray(saved?.questions) && saved.questions.length > 0) {
          setQuestions(saved.questions);
          setCurrentIndex(saved.currentIndex || 0);
          setAnswers(saved.answers || {});
          setFeedback(null);
          setElapsedSeconds(saved.elapsedSeconds || 0);
          setLoading(false);
          return;
        }

        const data = await getQuiz(limit);
        setQuestions(data.questions || []);
        setCurrentIndex(0);
        setAnswers({});
        setFeedback(null);
        setElapsedSeconds(0);
      } catch (err) {
        try {
          const localQuiz = buildLocalQuiz(limit);
          setQuestions(localQuiz);
          setCurrentIndex(0);
          setAnswers({});
          setFeedback(null);
          setElapsedSeconds(0);
          setError("");
        } catch (localErr) {
          setError(err.response?.data?.message || "Quiz yuklanmadi.");
        }
      } finally {
        setLoading(false);
      }
    };

    loadQuiz();
  }, [limit, mode]);

  useEffect(() => {
    if (loading) return undefined;
    const timer = setInterval(() => setElapsedSeconds((prev) => prev + 1), 1000);
    return () => clearInterval(timer);
  }, [loading]);

  useEffect(() => {
    if (!questions.length) return;
    saveProgress({ mode, questions, currentIndex, answers, elapsedSeconds });
  }, [answers, currentIndex, elapsedSeconds, mode, questions]);

  const currentQuestion = questions[currentIndex];
  const selectedIndex = currentQuestion ? answers[currentQuestion._id] : undefined;
  const isSelectionLocked = Boolean(feedback && feedback.questionId === currentQuestion?._id);

  const stats = useMemo(() => {
    let correct = 0;
    let wrong = 0;
    questions.forEach((question) => {
      const selected = answers[question._id];
      if (selected === undefined) return;
      if (selected === question.correctIndex) correct += 1;
      else wrong += 1;
    });
    return { correct, wrong };
  }, [answers, questions]);

  const finishQuiz = async (finalAnswers) => {
    const scored = questions.map((q) => {
      const selectedIndex = finalAnswers[q._id];
      const isCorrect = selectedIndex === q.correctIndex;
      return {
        questionId: q._id,
        question: q.question,
        options: q.options,
        selectedIndex,
        correctIndex: q.correctIndex,
        isCorrect
      };
    });

    const correct = scored.filter((item) => item.isCorrect).length;
    const wrong = scored.length - correct;
    const percentage = scored.length ? Number(((correct / scored.length) * 100).toFixed(2)) : 0;
    const mistakes = scored.filter((item) => !item.isCorrect);
    const payload = {
      userId: getOrCreateUserId(),
      mode,
      total: scored.length,
      correct,
      wrong,
      percentage,
      elapsedSeconds,
      mistakes
    };

    clearProgress();
    saveLastResult(payload);

    try {
      await saveResult(payload);
    } catch (err) {
      console.warn("Result save failed:", err.message);
    }

    navigate("/result", { replace: true, state: payload });
  };

  const handleSelect = (optionIndex) => {
    if (!currentQuestion) return;
    if (isSelectionLocked || answers[currentQuestion._id] !== undefined) return;

    const updated = { ...answers, [currentQuestion._id]: optionIndex };
    setAnswers(updated);
    setFeedback({
      questionId: currentQuestion._id,
      selectedIndex: optionIndex,
      isCorrect: optionIndex === currentQuestion.correctIndex,
      correctIndex: currentQuestion.correctIndex
    });

    if (currentIndex + 1 >= questions.length) {
      setTimeout(() => finishQuiz(updated), AUTO_NEXT_DELAY_MS);
      return;
    }

    setTimeout(() => {
      setFeedback(null);
      setCurrentIndex((prev) => prev + 1);
    }, AUTO_NEXT_DELAY_MS);
  };

  if (loading) {
    return <p className="rounded-xl bg-white/70 p-6 dark:bg-slate-900/70">Quiz yuklanmoqda...</p>;
  }

  if (error) {
    return (
      <div className="space-y-3 rounded-xl border border-red-300 bg-red-50 p-5 dark:border-red-900 dark:bg-red-950/40">
        <p className="font-semibold text-red-700 dark:text-red-300">{error}</p>
        <button
          className="rounded-lg bg-brand-600 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-700"
          onClick={() => navigate("/")}
          type="button"
        >
          Bosh sahifa
        </button>
      </div>
    );
  }

  if (!currentQuestion) {
    return (
      <div className="space-y-3 rounded-xl bg-white p-5 shadow-card dark:bg-slate-900">
        <p>Hozircha savollar topilmadi. Backendga DOCX import qilinganini tekshiring.</p>
        <button
          className="rounded-lg bg-brand-600 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-700"
          onClick={() => navigate("/")}
          type="button"
        >
          Bosh sahifa
        </button>
      </div>
    );
  }

  return (
    <section className="space-y-4">
      <div className="rounded-2xl bg-white/80 p-4 shadow-card dark:bg-slate-900/80 sm:p-6">
        <div className="mb-4 flex items-center justify-between text-sm font-semibold text-slate-600 dark:text-slate-300">
          <span>Rejim: {mode === "all" ? "Barcha testlar" : `${mode} ta test`}</span>
          <span>Timer: {elapsedSeconds}s</span>
        </div>
        <ProgressBar current={currentIndex + 1} total={questions.length} />
        <div className="mt-3 flex gap-2 text-xs font-bold">
          <span className="rounded-full bg-emerald-100 px-3 py-1 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300">
            To'g'ri: {stats.correct}
          </span>
          <span className="rounded-full bg-rose-100 px-3 py-1 text-rose-700 dark:bg-rose-900/40 dark:text-rose-300">
            Noto'g'ri: {stats.wrong}
          </span>
        </div>
      </div>

      <article className="animate-rise rounded-2xl bg-white p-5 shadow-card dark:bg-slate-900 sm:p-7">
        <h2 className="text-lg font-bold leading-7 sm:text-2xl">{currentQuestion.question}</h2>
        <div className="mt-5 grid gap-3">
          {currentQuestion.options.map((option, idx) => (
            <button
              key={`${currentQuestion._id}_${idx}`}
              className={`rounded-xl border p-4 text-left text-sm font-semibold transition ${
                feedback?.questionId === currentQuestion._id
                  ? idx === currentQuestion.correctIndex
                    ? "border-emerald-500 bg-emerald-50 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-200"
                    : idx === feedback.selectedIndex && !feedback.isCorrect
                      ? "border-rose-500 bg-rose-50 text-rose-800 dark:bg-rose-900/30 dark:text-rose-200"
                      : "border-slate-300 bg-slate-50 text-slate-500 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-300"
                  : "border-slate-300 bg-slate-50 hover:border-brand-500 hover:bg-brand-50 dark:border-slate-700 dark:bg-slate-950 dark:hover:bg-slate-800"
              }`}
              disabled={isSelectionLocked}
              onClick={() => handleSelect(idx)}
              type="button"
            >
              {option}
            </button>
          ))}
        </div>
        {feedback?.questionId === currentQuestion._id ? (
          <div
            className={`mt-4 rounded-xl border p-4 text-sm font-semibold ${
              feedback.isCorrect
                ? "border-emerald-300 bg-emerald-50 text-emerald-700 dark:border-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-300"
                : "border-rose-300 bg-rose-50 text-rose-700 dark:border-rose-800 dark:bg-rose-900/30 dark:text-rose-300"
            }`}
          >
            {feedback.isCorrect ? "To'g'ri javob." : "Noto'g'ri javob."} To'g'ri javob:{" "}
            <span className="font-extrabold">{currentQuestion.options[feedback.correctIndex]}</span>
          </div>
        ) : null}
      </article>
    </section>
  );
}

export default QuizPage;
