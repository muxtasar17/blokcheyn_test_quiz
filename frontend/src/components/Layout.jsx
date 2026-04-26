import { Link, NavLink, Outlet } from "react-router-dom";
import { useTheme } from "../context/ThemeContext";

function Layout() {
  const { isDark, toggleTheme } = useTheme();

  return (
    <div className="min-h-screen bg-slate-100 text-slate-900 transition-colors dark:bg-slate-950 dark:text-slate-100">
      <div className="fixed inset-0 -z-10 bg-[radial-gradient(circle_at_top_left,_#bfdbfe_0%,_#e2e8f0_38%,_#f8fafc_100%)] dark:bg-[radial-gradient(circle_at_top_left,_#1e3a8a_0%,_#0f172a_38%,_#020617_100%)]" />
      <header className="sticky top-0 z-30 border-b border-white/30 bg-white/60 backdrop-blur-xl dark:border-slate-800 dark:bg-slate-950/60">
        <div className="mx-auto flex w-full max-w-6xl items-center justify-between px-4 py-3 sm:px-6">
          <Link className="text-lg font-extrabold tracking-tight sm:text-xl" to="/">
            BlockQuiz
          </Link>
          <div className="flex items-center gap-2 sm:gap-4">
            <nav className="flex items-center gap-1 text-sm font-semibold sm:gap-2">
              <NavLink
                className={({ isActive }) =>
                  `rounded-lg px-3 py-2 transition ${
                    isActive ? "bg-brand-500 text-white" : "hover:bg-slate-200 dark:hover:bg-slate-800"
                  }`
                }
                to="/results"
              >
                Natijalar
              </NavLink>
              <NavLink
                className={({ isActive }) =>
                  `rounded-lg px-3 py-2 transition ${
                    isActive ? "bg-brand-500 text-white" : "hover:bg-slate-200 dark:hover:bg-slate-800"
                  }`
                }
                to="/admin"
              >
                Admin
              </NavLink>
            </nav>
            <button
              className="rounded-lg border border-slate-300 px-3 py-2 text-sm font-semibold hover:bg-slate-200 dark:border-slate-700 dark:hover:bg-slate-800"
              onClick={toggleTheme}
              type="button"
            >
              {isDark ? "Light" : "Dark"}
            </button>
          </div>
        </div>
      </header>
      <main className="mx-auto w-full max-w-6xl px-4 py-6 sm:px-6 sm:py-10">
        <Outlet />
      </main>
    </div>
  );
}

export default Layout;
