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

const AUTO_NEXT_DELAY_MS = 250;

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
          setElapsedSeconds(saved.elapsedSeconds || 0);
          setLoading(false);
          return;
        }

        const data = await getQuiz(limit);
        setQuestions(data.questions || []);
        setCurrentIndex(0);
        setAnswers({});
        setElapsedSeconds(0);
      } catch (err) {
        try {
          const localQuiz = buildLocalQuiz(limit);
          setQuestions(localQuiz);
          setCurrentIndex(0);
          setAnswers({});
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
    if (answers[currentQuestion._id] !== undefined) return;

    const updated = { ...answers, [currentQuestion._id]: optionIndex };
    setAnswers(updated);

    if (currentIndex + 1 >= questions.length) {
      setTimeout(() => finishQuiz(updated), AUTO_NEXT_DELAY_MS);
      return;
    }

    setTimeout(() => {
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
      </div>

      <article className="animate-rise rounded-2xl bg-white p-5 shadow-card dark:bg-slate-900 sm:p-7">
        <h2 className="text-lg font-bold leading-7 sm:text-2xl">{currentQuestion.question}</h2>
        <div className="mt-5 grid gap-3">
          {currentQuestion.options.map((option, idx) => (
            <button
              key={`${currentQuestion._id}_${idx}`}
              className="rounded-xl border border-slate-300 bg-slate-50 p-4 text-left text-sm font-semibold transition hover:border-brand-500 hover:bg-brand-50 dark:border-slate-700 dark:bg-slate-950 dark:hover:bg-slate-800"
              onClick={() => handleSelect(idx)}
              type="button"
            >
              {option}
            </button>
          ))}
        </div>
      </article>
    </section>
  );
}

export default QuizPage;
