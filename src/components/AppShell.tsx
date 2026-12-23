import { useState, type ReactNode } from "react";
import { Link, NavLink } from "react-router-dom";
import { signOut } from "firebase/auth";
import { ChevronDown, Eye, Menu, Moon, Sun, Type, X } from "lucide-react";
import { auth, ADMIN_EMAIL } from "../firebase";
import { useApp } from "../ctx";
import { EN } from "../i18n/en";
import { btnPrimary, LogoMark } from "./UI";

export function AppShell({ children }: { children: ReactNode }) {
  const { user, profile, setTrack, a11y, setA11y, compareIds } = useApp();
  const [menuOpen, setMenuOpen] = useState(false);
  const [a11yOpen, setA11yOpen] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);

  const isSchool = profile.track === "school12";
  const primaryNav = isSchool
    ? [
        { to: "/assessment", label: "Assessment" },
        { to: "/cutoff-predictor", label: "Cutoffs" },
        { to: "/compare", label: compareIds.length ? `Compare (${compareIds.length})` : "Compare" },
        { to: "/colleges", label: "Colleges" },
        { to: "/careers", label: "Careers" },
        { to: "/tracker", label: "Tracker" },
      ]
    : [
        { to: "/undergrad", label: "UG Hub" },
        { to: "/resume", label: "Resume" },
        { to: "/skills-plan", label: "Skills & Proof" },
        { to: "/assessment", label: "Assessment" },
        { to: "/careers", label: "Careers" },
        { to: "/tracker", label: "Tracker" },
      ];

  const moreNav = [
    { to: "/exams", label: "Exam Calendar (.ics)" },
    { to: "/scholarships", label: "Scholarship Matcher" },
    { to: "/dashboard", label: "Student Dashboard" },
    { to: "/profile", label: "Profile & Privacy" },
    ...(isSchool
      ? [
          { to: "/undergrad", label: "UG Career Hub" },
          { to: "/resume", label: "Resume Analyzer" },
        ]
      : [
          { to: "/cutoff-predictor", label: "Cutoff Predictor" },
          { to: "/compare", label: "Compare Colleges" },
          { to: "/colleges", label: "Colleges Directory" },
        ]),
    ...(user?.email === ADMIN_EMAIL ? [{ to: "/admin", label: "Admin Console" }] : []),
  ];

  const linkCls = ({ isActive }: { isActive: boolean }) =>
    `whitespace-nowrap shrink-0 rounded-lg px-2.5 py-1.5 text-[13px] font-medium transition ${
      isActive
        ? "bg-[var(--brand-soft)] font-semibold text-[var(--brand)]"
        : "text-[var(--text-muted)] hover:bg-[var(--bg-muted)] hover:text-[var(--text-main)]"
    }`;

  return (
    <div className="flex min-h-screen flex-col">
      <header className="sticky top-0 z-30 border-b border-[var(--border-subtle)] bg-[var(--bg-card)]">
        <div className="mx-auto flex max-w-[1280px] items-center justify-between gap-4 px-4 py-3 sm:px-6">
          <div className="flex shrink-0 items-center gap-3">
            <Link to="/" className="flex shrink-0 items-center gap-2.5 whitespace-nowrap font-display text-lg font-bold text-[var(--text-main)]">
              <LogoMark />
              <span className="tracking-tight">{EN.brand}</span>
            </Link>

            <div
              className="hidden shrink-0 items-center rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-muted)] p-0.5 md:flex"
              role="group"
              aria-label={EN.tracks.switchLabel}
            >
              <button
                type="button"
                onClick={() => setTrack("school12")}
                className={`whitespace-nowrap shrink-0 rounded-md px-2.5 py-1 text-xs font-semibold transition cursor-pointer ${
                  isSchool
                    ? "bg-[var(--bg-card)] text-[var(--text-main)]"
                    : "text-[var(--text-muted)] hover:text-[var(--text-main)]"
                }`}
              >
                Class 12
              </button>
              <button
                type="button"
                onClick={() => setTrack("undergrad")}
                className={`whitespace-nowrap shrink-0 rounded-md px-2.5 py-1 text-xs font-semibold transition cursor-pointer ${
                  !isSchool
                    ? "bg-[var(--bg-card)] text-[var(--text-main)]"
                    : "text-[var(--text-muted)] hover:text-[var(--text-main)]"
                }`}
              >
                Undergrad
              </button>
            </div>
          </div>

          <nav className="hidden items-center gap-1 lg:flex" aria-label="Main navigation">
            {primaryNav.map((item) => (
              <NavLink key={item.to} to={item.to} className={linkCls}>
                {item.label}
              </NavLink>
            ))}

            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setMoreOpen((o) => !o);
                  setA11yOpen(false);
                }}
                aria-expanded={moreOpen}
                className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-lg px-2.5 py-1.5 text-[13px] font-medium text-[var(--text-muted)] transition hover:bg-[var(--bg-muted)] hover:text-[var(--text-main)] cursor-pointer"
              >
                More
                <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
              {moreOpen && (
                <div
                  className="absolute right-0 top-10 z-40 w-56 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-1.5"
                  style={{ boxShadow: "var(--shadow-popover)" }}
                >
                  {moreNav.map((m) => (
                    <Link
                      key={m.to}
                      to={m.to}
                      onClick={() => setMoreOpen(false)}
                      className="block rounded-lg px-3 py-2 text-[13px] font-medium text-[var(--text-main)] hover:bg-[var(--bg-muted)]"
                    >
                      {m.label}
                    </Link>
                  ))}
                </div>
              )}
            </div>
          </nav>

          <div className="relative flex shrink-0 items-center gap-2">
            <button
              type="button"
              onClick={() => {
                setA11yOpen((o) => !o);
                setMoreOpen(false);
              }}
              aria-label="Reading and display settings"
              aria-expanded={a11yOpen}
              className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[var(--border-subtle)] text-[var(--text-secondary)] transition hover:bg-[var(--bg-muted)] hover:text-[var(--text-main)] cursor-pointer"
            >
              <Eye className="h-4 w-4" aria-hidden="true" />
            </button>

            {a11yOpen && (
              <div
                className="absolute right-0 top-11 z-40 w-64 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-4"
                style={{ boxShadow: "var(--shadow-popover)" }}
              >
                <div className="mb-3 flex items-center justify-between">
                  <span className="text-xs font-bold text-[var(--text-main)]">Display &amp; Reading</span>
                  <button
                    type="button"
                    onClick={() => setA11yOpen(false)}
                    aria-label="Close display settings"
                    className="rounded p-0.5 text-[var(--text-muted)] hover:text-[var(--text-main)] cursor-pointer"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
                <div className="space-y-2.5 text-sm">
                  <button
                    type="button"
                    onClick={() => setA11y({ dark: !a11y.dark })}
                    className="flex w-full items-center justify-between rounded-lg border border-[var(--border-subtle)] px-3 py-2 text-left text-xs font-medium text-[var(--text-main)] hover:bg-[var(--bg-muted)] cursor-pointer"
                  >
                    <span className="flex items-center gap-2">
                      {a11y.dark ? <Sun className="h-3.5 w-3.5" /> : <Moon className="h-3.5 w-3.5" />}
                      Theme
                    </span>
                    <span className="font-semibold text-[var(--brand)]">{a11y.dark ? "Dark" : "Light"}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setA11y({ readableFont: !a11y.readableFont })}
                    className="flex w-full items-center justify-between rounded-lg border border-[var(--border-subtle)] px-3 py-2 text-left text-xs font-medium text-[var(--text-main)] hover:bg-[var(--bg-muted)] cursor-pointer"
                  >
                    <span className="flex items-center gap-2">
                      <Type className="h-3.5 w-3.5" />
                      Readable font
                    </span>
                    <span className="font-semibold text-[var(--brand)]">{a11y.readableFont ? "On" : "Off"}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setA11y({ highContrast: !a11y.highContrast })}
                    className="flex w-full items-center justify-between rounded-lg border border-[var(--border-subtle)] px-3 py-2 text-left text-xs font-medium text-[var(--text-main)] hover:bg-[var(--bg-muted)] cursor-pointer"
                  >
                    <span>High contrast borders</span>
                    <span className="font-semibold text-[var(--brand)]">{a11y.highContrast ? "On" : "Off"}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setA11y({ extraTime: !a11y.extraTime })}
                    className="flex w-full items-center justify-between rounded-lg border border-[var(--border-subtle)] px-3 py-2 text-left text-xs font-medium text-[var(--text-main)] hover:bg-[var(--bg-muted)] cursor-pointer"
                  >
                    <span>+25% assessment time</span>
                    <span className="font-semibold text-[var(--brand)]">{a11y.extraTime ? "On" : "Off"}</span>
                  </button>
                  <Link
                    to="/profile"
                    onClick={() => setA11yOpen(false)}
                    className="block pt-1 text-xs font-semibold text-[var(--brand)] hover:underline"
                  >
                    Open full profile &amp; settings
                  </Link>
                </div>
              </div>
            )}

            {user ? (
              <button
                type="button"
                onClick={() => void signOut(auth)}
                className="hidden shrink-0 whitespace-nowrap rounded-lg border border-[var(--border-strong)] px-3 py-1.5 text-xs font-semibold text-[var(--text-main)] transition hover:bg-[var(--bg-muted)] sm:inline-flex cursor-pointer"
              >
                {EN.nav.logout}
              </button>
            ) : (
              <Link
                to="/login"
                className="hidden shrink-0 whitespace-nowrap rounded-lg bg-[var(--brand)] px-3.5 py-2 text-xs font-semibold text-[var(--text-on-brand)] transition hover:bg-[var(--brand-hover)] sm:inline-flex"
              >
                {EN.nav.login}
              </Link>
            )}

            <button
              type="button"
              onClick={() => setMenuOpen((o) => !o)}
              aria-label="Toggle navigation menu"
              aria-expanded={menuOpen}
              className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[var(--border-subtle)] text-[var(--text-main)] lg:hidden cursor-pointer"
            >
              {menuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>
          </div>
        </div>

        {menuOpen && (
          <nav className="border-t border-[var(--border-subtle)] bg-[var(--bg-card)] px-4 py-4 lg:hidden">
            <div className="mb-3 flex gap-2">
              <button
                type="button"
                onClick={() => setTrack("school12")}
                className={`flex-1 rounded-lg border px-3 py-2 text-xs font-semibold cursor-pointer ${
                  isSchool
                    ? "border-[var(--brand)] bg-[var(--brand-soft)] text-[var(--brand)]"
                    : "border-[var(--border-subtle)] text-[var(--text-muted)]"
                }`}
              >
                Class 12 Track
              </button>
              <button
                type="button"
                onClick={() => setTrack("undergrad")}
                className={`flex-1 rounded-lg border px-3 py-2 text-xs font-semibold cursor-pointer ${
                  !isSchool
                    ? "border-[var(--brand)] bg-[var(--brand-soft)] text-[var(--brand)]"
                    : "border-[var(--border-subtle)] text-[var(--text-muted)]"
                }`}
              >
                Undergrad Track
              </button>
            </div>
            <div className="grid grid-cols-2 gap-1.5">
              {[
                { to: "/assessment", label: EN.nav.assess },
                { to: "/cutoff-predictor", label: EN.nav.cutoff },
                { to: "/compare", label: EN.nav.compare },
                { to: "/undergrad", label: EN.nav.undergrad },
                { to: "/resume", label: EN.nav.resume },
                { to: "/skills-plan", label: EN.nav.skills },
                { to: "/careers", label: EN.nav.careers },
                { to: "/colleges", label: EN.nav.colleges },
                { to: "/exams", label: EN.nav.exams },
                { to: "/scholarships", label: EN.nav.scholarships },
                { to: "/tracker", label: EN.nav.tracker },
                { to: "/dashboard", label: EN.nav.dashboard },
                { to: "/profile", label: EN.nav.profile },
              ].map((item) => (
                <NavLink key={item.to} to={item.to} className={linkCls} onClick={() => setMenuOpen(false)}>
                  {item.label}
                </NavLink>
              ))}
              {user?.email === ADMIN_EMAIL && (
                <NavLink to="/admin" className={linkCls} onClick={() => setMenuOpen(false)}>
                  {EN.nav.admin}
                </NavLink>
              )}
            </div>
            <div className="mt-4 border-t border-[var(--border-subtle)] pt-3">
              {user ? (
                <button
                  type="button"
                  onClick={() => {
                    void signOut(auth);
                    setMenuOpen(false);
                  }}
                  className="text-sm font-semibold text-[var(--text-main)] cursor-pointer"
                >
                  {EN.nav.logout} ({user.email})
                </button>
              ) : (
                <Link to="/login" onClick={() => setMenuOpen(false)} className={`${btnPrimary} w-full`}>
                  Sign in / Sync progress
                </Link>
              )}
            </div>
          </nav>
        )}
      </header>

      <main className="mx-auto w-full max-w-[1240px] flex-1 px-4 py-8 sm:px-6 sm:py-10">
        {children}
      </main>

      <footer className="no-print border-t border-[var(--border-subtle)] bg-[var(--bg-card)] py-8">
        <div className="mx-auto flex max-w-[1240px] flex-col gap-6 px-4 sm:px-6 md:flex-row md:items-start md:justify-between">
          <div className="max-w-md">
            <div className="flex items-center gap-2 font-display text-base font-bold text-[var(--text-main)]">
              <LogoMark />
              <span>{EN.brand}</span>
            </div>
            <p className="mt-2 text-xs leading-relaxed text-[var(--text-muted)]">{EN.disclaimer}</p>
          </div>
          <div className="grid grid-cols-2 gap-x-10 gap-y-2 text-xs font-medium text-[var(--text-secondary)] sm:grid-cols-3">
            <Link to="/assessment" className="hover:text-[var(--brand)]">5D Assessment</Link>
            <Link to="/cutoff-predictor" className="hover:text-[var(--brand)]">Cutoff Predictor</Link>
            <Link to="/compare" className="hover:text-[var(--brand)]">Compare Colleges</Link>
            <Link to="/undergrad" className="hover:text-[var(--brand)]">UG Career Hub</Link>
            <Link to="/resume" className="hover:text-[var(--brand)]">Resume Analyzer</Link>
            <Link to="/tracker" className="hover:text-[var(--brand)]">Admission Tracker</Link>
            <Link to="/exams" className="hover:text-[var(--brand)]">Exam Calendar</Link>
            <Link to="/scholarships" className="hover:text-[var(--brand)]">Scholarships</Link>
            <Link to="/profile" className="hover:text-[var(--brand)]">Privacy & Profile</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
