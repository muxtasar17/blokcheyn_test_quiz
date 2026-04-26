import { useEffect, useState } from "react";
import { getResults } from "../services/api";
import { getOrCreateUserId } from "../utils/storage";

function ResultsPage() {
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchResults = async () => {
      setLoading(true);
      setError("");
      try {
        const data = await getResults(getOrCreateUserId());
        setResults(data);
      } catch (err) {
        setError(err.response?.data?.message || "Natijalar yuklanmadi.");
      } finally {
        setLoading(false);
      }
    };
    fetchResults();
  }, []);

  if (loading) return <p className="rounded-xl bg-white/80 p-6 dark:bg-slate-900/80">Natijalar yuklanmoqda...</p>;
  if (error) return <p className="rounded-xl bg-red-50 p-6 text-red-700 dark:bg-red-950/40 dark:text-red-300">{error}</p>;

  return (
    <section className="space-y-4">
      <h1 className="text-2xl font-extrabold sm:text-3xl">Natijalar tarixi</h1>
      <div className="overflow-x-auto rounded-2xl bg-white p-4 shadow-card dark:bg-slate-900">
        <table className="w-full min-w-[640px] text-left text-sm">
          <thead>
            <tr className="border-b border-slate-200 dark:border-slate-800">
              <th className="px-3 py-3">Sana</th>
              <th className="px-3 py-3">Rejim</th>
              <th className="px-3 py-3">To'g'ri</th>
              <th className="px-3 py-3">Noto'g'ri</th>
              <th className="px-3 py-3">Foiz</th>
            </tr>
          </thead>
          <tbody>
            {results.length > 0 ? (
              results.map((item) => (
                <tr className="border-b border-slate-100 dark:border-slate-800" key={item._id}>
                  <td className="px-3 py-3">{new Date(item.createdAt).toLocaleString()}</td>
                  <td className="px-3 py-3">{item.mode === "all" ? "Barchasi" : `${item.mode} ta`}</td>
                  <td className="px-3 py-3 text-emerald-600 dark:text-emerald-300">{item.correct}</td>
                  <td className="px-3 py-3 text-rose-600 dark:text-rose-300">{item.wrong}</td>
                  <td className="px-3 py-3 font-bold text-brand-600 dark:text-brand-300">{item.percentage}%</td>
                </tr>
              ))
            ) : (
              <tr>
                <td className="px-3 py-5 text-slate-500 dark:text-slate-300" colSpan={5}>
                  Hali natija yo'q.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}

export default ResultsPage;
