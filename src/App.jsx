import { useEffect, useState } from "react";
import { NavLink, Link, Routes, Route } from "react-router-dom";
import { signOut } from "firebase/auth";
import { Sun, Moon, Menu, X } from "lucide-react";
import { auth, ADMIN } from "./firebase";
import { useApp } from "./ctx";
import { LogoMark, Card, btnPrimary } from "./components";
import * as P from "./pages";
import * as E from "./pagesExtra";

export default function App() {
  const { user } = useApp();
  const [dark, setDark] = useState(() => localStorage.getItem("ca_dark") === "1");
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", dark);
    localStorage.setItem("ca_dark", dark ? "1" : "0");
  }, [dark]);

  const linkCls = ({ isActive }) =>
    `whitespace-nowrap rounded-lg px-2.5 py-1.5 text-sm font-medium transition ${
      isActive
        ? "bg-[var(--brand-soft)] text-[var(--brand)] font-semibold"
        : "text-[var(--text-muted)] hover:bg-[var(--bg-muted)] hover:text-[var(--text-main)]"
    }`;

  const navItems = [
    ["/quiz", "Quiz"],
    ["/careers", "Careers"],
    ["/resume", "Resume"],
    ["/skills-plan", "Skills plan"],
    ["/compare", "Compare"],
    ["/colleges", "Colleges"],
    ["/exams", "Exams"],
    ["/scholarships", "Scholarships"],
  ];

  return (
    <div className="flex min-h-screen flex-col">
      <header className="sticky top-0 z-20 border-b border-[var(--border-subtle)] bg-[var(--bg-card)]/95 backdrop-blur">
        <div className="mx-auto flex max-w-[1100px] items-center justify-between gap-3 px-4 py-3">
          <Link to="/" className="flex items-center gap-2.5 font-display text-lg font-bold text-[var(--text-main)]">
            <LogoMark />
            <span>careerAnalyzer</span>
          </Link>

          <nav className="hidden flex-1 items-center gap-1 overflow-x-auto lg:flex">
            {navItems.map(([to, label]) => (
              <NavLink key={to} to={to} className={linkCls}>{label}</NavLink>
            ))}
            <NavLink to="/profile" className={linkCls}>Profile</NavLink>
            {user && <NavLink to="/dashboard" className={linkCls}>Dashboard</NavLink>}
            {user && user.email === ADMIN && <NavLink to="/admin" className={linkCls}>Admin</NavLink>}
          </nav>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setDark(!dark)}
              aria-label={dark ? "Switch to light theme" : "Switch to dark theme"}
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[var(--border-subtle)] text-[var(--text-main)] hover:bg-[var(--bg-muted)] cursor-pointer"
            >
              {dark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>

            {user ? (
              <button
                type="button"
                onClick={() => signOut(auth)}
                className="hidden rounded-lg border border-[var(--border-subtle)] px-3 py-1.5 text-sm font-semibold hover:bg-[var(--bg-muted)] sm:inline-flex cursor-pointer"
              >
                Log out
              </button>
            ) : (
              <Link to="/login" className="hidden rounded-lg bg-[var(--brand)] px-3.5 py-1.5 text-sm font-semibold text-white hover:bg-[var(--brand-hover)] sm:inline-flex">
                Log in
              </Link>
            )}

            <button
              type="button"
              onClick={() => setMenuOpen(!menuOpen)}
              aria-label="Toggle navigation menu"
              aria-expanded={menuOpen}
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[var(--border-subtle)] lg:hidden cursor-pointer"
            >
              {menuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>
          </div>
        </div>

        {menuOpen && (
          <nav className="border-t border-[var(--border-subtle)] bg-[var(--bg-card)] px-4 py-3 lg:hidden">
            <div className="grid grid-cols-2 gap-1.5">
              {navItems.map(([to, label]) => (
                <NavLink key={to} to={to} className={linkCls} onClick={() => setMenuOpen(false)}>{label}</NavLink>
              ))}
              <NavLink to="/profile" className={linkCls} onClick={() => setMenuOpen(false)}>Profile</NavLink>
              {user && <NavLink to="/dashboard" className={linkCls} onClick={() => setMenuOpen(false)}>Dashboard</NavLink>}
              {user && user.email === ADMIN && <NavLink to="/admin" className={linkCls} onClick={() => setMenuOpen(false)}>Admin</NavLink>}
            </div>
            <div className="mt-3 border-t border-[var(--border-subtle)] pt-3">
              {user ? (
                <button type="button" onClick={() => { signOut(auth); setMenuOpen(false); }} className="text-sm font-semibold text-[var(--text-main)]">
                  Log out ({user.email})
                </button>
              ) : (
                <Link to="/login" onClick={() => setMenuOpen(false)} className={`${btnPrimary} w-full`}>
                  Log in / Create account
                </Link>
              )}
            </div>
          </nav>
        )}
      </header>

      <main className="mx-auto w-full max-w-[1100px] flex-1 px-4 py-8">
        <Routes>
          <Route path="/" element={<P.Home />} />
          <Route path="/quiz" element={<P.Quiz />} />
          <Route path="/results" element={<P.Results />} />
          <Route path="/careers" element={<P.Careers />} />
          <Route path="/careers/:id" element={<P.CareerDetail />} />
          <Route path="/resume" element={<E.ResumeAnalyzer />} />
          <Route path="/skills-plan" element={<E.SkillsPlan />} />
          <Route path="/compare" element={<E.CompareCareers />} />
          <Route path="/profile" element={<E.Profile />} />
          <Route path="/dashboard" element={<P.Dashboard />} />
          <Route path="/exams" element={<P.Exams />} />
          <Route path="/colleges" element={<P.Colleges />} />
          <Route path="/skill-gap" element={<P.SkillGap />} />
          <Route path="/scholarships" element={<P.Scholarships />} />
          <Route path="/login" element={<P.Login />} />
          <Route path="/admin" element={<P.Admin />} />
          <Route
            path="*"
            element={
              <Card className="mx-auto max-w-md text-center">
                <h1 className="text-xl font-bold">Page not found</h1>
                <p className="mt-1.5 text-sm text-[var(--text-muted)]">The page you are looking for does not exist.</p>
                <Link to="/" className={`${btnPrimary} mt-4`}>Go home</Link>
              </Card>
            }
          />
        </Routes>
      </main>

      <footer className="border-t border-[var(--border-subtle)] py-6 text-center text-xs text-[var(--text-muted)]">
        Starter data — verify exam dates, fees, and salaries on official websites. Educational guidance only, not a final decision.
      </footer>
    </div>
  );
}
