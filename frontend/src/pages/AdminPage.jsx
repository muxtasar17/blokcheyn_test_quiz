import { useEffect, useState } from "react";
import { createQuestion, deleteQuestion, getQuestions, importDocx } from "../services/api";

const initialForm = {
  question: "",
  options: ["", "", "", ""],
  correctIndex: 0
};

function AdminPage() {
  const [questions, setQuestions] = useState([]);
  const [form, setForm] = useState(initialForm);
  const [docxFile, setDocxFile] = useState(null);
  const [answerKey, setAnswerKey] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const loadQuestions = async () => {
    const data = await getQuestions();
    setQuestions(data);
  };

  useEffect(() => {
    loadQuestions().catch((err) => setError(err.response?.data?.message || "Savollar yuklanmadi."));
  }, []);

  const onAddQuestion = async (e) => {
    e.preventDefault();
    setMessage("");
    setError("");
    setLoading(true);
    try {
      await createQuestion({
        question: form.question,
        options: form.options,
        correctIndex: Number(form.correctIndex)
      });
      setForm(initialForm);
      setMessage("Savol qo'shildi.");
      await loadQuestions();
    } catch (err) {
      setError(err.response?.data?.message || "Savol qo'shishda xatolik.");
    } finally {
      setLoading(false);
    }
  };

  const onDelete = async (id) => {
    if (!window.confirm("Savol o'chirilsinmi?")) return;
    setError("");
    setMessage("");
    try {
      await deleteQuestion(id);
      setMessage("Savol o'chirildi.");
      await loadQuestions();
    } catch (err) {
      setError(err.response?.data?.message || "Savolni o'chirib bo'lmadi.");
    }
  };

  const onImport = async (e) => {
    e.preventDefault();
    if (!docxFile) {
      setError("DOCX fayl tanlang.");
      return;
    }

    setLoading(true);
    setError("");
    setMessage("");
    try {
      const data = await importDocx(docxFile, answerKey.trim());
      setMessage(data.message || "Import yakunlandi.");
      setDocxFile(null);
      setAnswerKey("");
      await loadQuestions();
    } catch (err) {
      setError(err.response?.data?.message || "Importda xatolik.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="space-y-6">
      <h1 className="text-2xl font-extrabold sm:text-3xl">Admin panel</h1>

      {message ? (
        <p className="rounded-xl bg-emerald-100 p-3 text-sm font-semibold text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300">
          {message}
        </p>
      ) : null}
      {error ? (
        <p className="rounded-xl bg-rose-100 p-3 text-sm font-semibold text-rose-700 dark:bg-rose-900/40 dark:text-rose-300">
          {error}
        </p>
      ) : null}

      <form className="space-y-3 rounded-2xl bg-white p-5 shadow-card dark:bg-slate-900" onSubmit={onAddQuestion}>
        <h2 className="text-lg font-bold">Yangi savol qo'shish</h2>
        <input
          className="w-full rounded-lg border border-slate-300 bg-transparent px-3 py-2 dark:border-slate-700"
          onChange={(e) => setForm((prev) => ({ ...prev, question: e.target.value }))}
          placeholder="Savol matni"
          required
          value={form.question}
        />
        <div className="grid gap-2 sm:grid-cols-2">
          {form.options.map((item, idx) => (
            <input
              className="rounded-lg border border-slate-300 bg-transparent px-3 py-2 dark:border-slate-700"
              key={`option-${idx}`}
              onChange={(e) =>
                setForm((prev) => {
                  const copy = [...prev.options];
                  copy[idx] = e.target.value;
                  return { ...prev, options: copy };
                })
              }
              placeholder={`${idx + 1}-variant`}
              required
              value={item}
            />
          ))}
        </div>
        <label className="text-sm font-semibold">
          To'g'ri javob indeksi:
          <select
            className="mt-1 w-full rounded-lg border border-slate-300 bg-transparent px-3 py-2 dark:border-slate-700"
            onChange={(e) => setForm((prev) => ({ ...prev, correctIndex: Number(e.target.value) }))}
            value={form.correctIndex}
          >
            <option value={0}>1-variant</option>
            <option value={1}>2-variant</option>
            <option value={2}>3-variant</option>
            <option value={3}>4-variant</option>
          </select>
        </label>
        <button
          className="rounded-lg bg-brand-600 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-700 disabled:opacity-60"
          disabled={loading}
          type="submit"
        >
          Qo'shish
        </button>
      </form>

      <form className="space-y-3 rounded-2xl bg-white p-5 shadow-card dark:bg-slate-900" onSubmit={onImport}>
        <h2 className="text-lg font-bold">Word fayldan import (.docx)</h2>
        <input
          accept=".docx"
          className="w-full rounded-lg border border-slate-300 p-2 file:mr-3 file:rounded-md file:border-0 file:bg-brand-100 file:px-3 file:py-1 file:text-brand-700 dark:border-slate-700 dark:file:bg-brand-900/50 dark:file:text-brand-300"
          onChange={(e) => setDocxFile(e.target.files?.[0] || null)}
          type="file"
        />
        <textarea
          className="h-28 w-full rounded-lg border border-slate-300 bg-transparent px-3 py-2 text-sm dark:border-slate-700"
          onChange={(e) => setAnswerKey(e.target.value)}
          placeholder='Ixtiyoriy answer key JSON. Misol: ["a","c","b","d"] yoki {"1":"a","2":"c"}'
          value={answerKey}
        />
        <button
          className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-700 disabled:opacity-60 dark:bg-slate-100 dark:text-slate-900 dark:hover:bg-slate-300"
          disabled={loading}
          type="submit"
        >
          Import qilish
        </button>
      </form>

      <div className="rounded-2xl bg-white p-5 shadow-card dark:bg-slate-900">
        <h2 className="text-lg font-bold">Savollar ro'yxati ({questions.length})</h2>
        <div className="mt-4 space-y-3">
          {questions.map((q) => (
            <article className="rounded-xl border border-slate-200 p-4 dark:border-slate-800" key={q._id}>
              <p className="font-semibold">{q.question}</p>
              <ol className="mt-2 list-decimal space-y-1 pl-5 text-sm text-slate-600 dark:text-slate-300">
                {q.options.map((option, idx) => (
                  <li className={idx === q.correctIndex ? "font-bold text-emerald-600 dark:text-emerald-300" : ""} key={idx}>
                    {option}
                  </li>
                ))}
              </ol>
              <button
                className="mt-3 rounded-md bg-rose-600 px-3 py-1 text-xs font-bold text-white hover:bg-rose-700"
                onClick={() => onDelete(q._id)}
                type="button"
              >
                O'chirish
              </button>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

export default AdminPage;
