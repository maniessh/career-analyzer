import { Compass, ExternalLink } from "lucide-react";
import { links } from "./engine";

export function LogoMark() {
  return (
    <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-[var(--brand)] text-white">
      <Compass className="h-4.5 w-4.5" strokeWidth={2.2} aria-hidden="true" />
    </span>
  );
}

export function Card({ children, className = "" }) {
  return (
    <div className={`print-card rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-5 sm:p-6 ${className}`}>
      {children}
    </div>
  );
}

export function PageHeader({ title, sub, action }) {
  return (
    <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-[var(--text-main)] sm:text-3xl">{title}</h1>
        {sub && <p className="mt-1.5 max-w-2xl text-sm text-[var(--text-muted)] sm:text-base">{sub}</p>}
      </div>
      {action && <div className="no-print">{action}</div>}
    </div>
  );
}

export function ProgressBar({ label, value, max = 100, accent = false }) {
  const pct = max ? Math.min(100, Math.round((value / max) * 100)) : 0;
  return (
    <div className="mb-3 last:mb-0">
      <div className="mb-1 flex items-center justify-between text-sm">
        <span className="font-medium text-[var(--text-main)]">{label}</span>
        <span className="tabular-nums font-semibold text-[var(--text-muted)]">
          {max === 100 ? `${pct}%` : `${value}/${max}`}
        </span>
      </div>
      <div className="h-2.5 w-full overflow-hidden rounded-full bg-[var(--bg-muted)]">
        <div
          className={`h-full rounded-full transition-all duration-300 ${accent ? "bg-[var(--accent)]" : "bg-[var(--brand)]"}`}
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}

export function LearnLinks({ skill }) {
  return (
    <div className="mt-1.5 flex flex-wrap gap-x-3 gap-y-1">
      {links(skill).map(([name, url]) => (
        <a
          key={name}
          href={url}
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-1 text-xs font-medium text-[var(--brand)] hover:underline"
        >
          {name}
          <ExternalLink className="h-3 w-3" aria-hidden="true" />
        </a>
      ))}
    </div>
  );
}

export const btnPrimary =
  "inline-flex items-center justify-center gap-2 rounded-xl bg-[var(--brand)] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[var(--brand-hover)] disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer";

export const btnSecondary =
  "inline-flex items-center justify-center gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] px-4 py-2.5 text-sm font-semibold text-[var(--text-main)] transition hover:bg-[var(--bg-muted)] disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer";

export const inputCls =
  "w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] px-3.5 py-2.5 text-sm text-[var(--text-main)] placeholder:text-[var(--text-muted)] transition focus:border-[var(--brand)] focus:outline-none";
