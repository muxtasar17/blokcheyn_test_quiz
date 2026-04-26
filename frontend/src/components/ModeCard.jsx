import { Link } from "react-router-dom";

function ModeCard({ title, description, to }) {
  return (
    <Link
      to={to}
      className="group animate-rise rounded-2xl border border-slate-200 bg-white p-5 shadow-card transition hover:-translate-y-1 hover:border-brand-300 hover:shadow-xl dark:border-slate-800 dark:bg-slate-900 dark:hover:border-brand-500"
    >
      <h3 className="text-lg font-bold text-slate-900 dark:text-slate-50">{title}</h3>
      <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">{description}</p>
      <span className="mt-4 inline-block text-sm font-bold text-brand-600 group-hover:text-brand-500">
        Boshlash
      </span>
    </Link>
  );
}

export default ModeCard;
