import { useMemo } from "react";
import { Link, useLocation } from "react-router-dom";
import { getLastResult } from "../utils/storage";

function ResultPage() {
  const location = useLocation();
  const result = useMemo(() => location.state || getLastResult(), [location.state]);

  if (!result) {
    return (
      <div className="rounded-2xl bg-white p-6 shadow-card dark:bg-slate-900">
        <p className="text-sm">Natija topilmadi. Avval test ishlang.</p>
        <Link className="mt-4 inline-block rounded-lg bg-brand-600 px-4 py-2 text-white" to="/">
          Bosh sahifa
        </Link>
      </div>
    );
  }

  return (
    <section className="space-y-5">
      <div className="rounded-2xl bg-white p-6 shadow-card dark:bg-slate-900">
        <h1 className="text-2xl font-extrabold">Test yakunlandi</h1>
        <div className="mt-4 grid gap-3 sm:grid-cols-4">
          <div className="rounded-xl bg-slate-100 p-4 dark:bg-slate-800">
            <p className="text-sm text-slate-500 dark:text-slate-300">Jami</p>
            <p className="text-xl font-extrabold">{result.total}</p>
          </div>
          <div className="rounded-xl bg-emerald-100 p-4 dark:bg-emerald-900/40">
            <p className="text-sm text-emerald-700 dark:text-emerald-300">To'g'ri</p>
            <p className="text-xl font-extrabold text-emerald-700 dark:text-emerald-300">{result.correct}</p>
          </div>
          <div className="rounded-xl bg-rose-100 p-4 dark:bg-rose-900/40">
            <p className="text-sm text-rose-700 dark:text-rose-300">Noto'g'ri</p>
            <p className="text-xl font-extrabold text-rose-700 dark:text-rose-300">{result.wrong}</p>
          </div>
          <div className="rounded-xl bg-brand-100 p-4 dark:bg-brand-900/50">
            <p className="text-sm text-brand-700 dark:text-brand-300">Foiz</p>
            <p className="text-xl font-extrabold text-brand-700 dark:text-brand-300">{result.percentage}%</p>
          </div>
        </div>
        <div className="mt-5 flex flex-wrap gap-3">
          <Link className="rounded-lg bg-brand-600 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-700" to="/">
            Qayta boshlash
          </Link>
          <Link
            className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold hover:bg-slate-100 dark:border-slate-700 dark:hover:bg-slate-800"
            to="/results"
          >
            Natijalar tarixi
          </Link>
        </div>
      </div>

      {result.mistakes?.length > 0 ? (
        <div className="space-y-3">
          <h2 className="text-xl font-bold">Xato qilingan savollar</h2>
          {result.mistakes.map((item, index) => (
            <article
              className="rounded-xl border border-rose-200 bg-white p-5 shadow-card dark:border-rose-900 dark:bg-slate-900"
              key={`${item.questionId}_${index}`}
            >
              <p className="font-bold">{item.question}</p>
              <p className="mt-2 text-sm text-rose-600 dark:text-rose-300">
                Siz: {item.options[item.selectedIndex] ?? "Javobsiz"}
              </p>
              <p className="text-sm text-emerald-600 dark:text-emerald-300">To'g'ri: {item.options[item.correctIndex]}</p>
            </article>
          ))}
        </div>
      ) : (
        <div className="rounded-xl bg-emerald-100 p-4 font-semibold text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300">
          Ajoyib. Barcha savollarga to'g'ri javob berdingiz.
        </div>
      )}
    </section>
  );
}

export default ResultPage;
