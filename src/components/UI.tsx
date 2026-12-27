import type { ReactNode } from "react";
import { CheckCircle2, Clock3, ExternalLink, ShieldCheck, Target, TrendingUp } from "lucide-react";
import type { MatchBucket, SourceMeta, VerificationStatus } from "../types/domain";

function learningLinks(skill: string): [string, string][] {
  const q = encodeURIComponent;
  return [
    ["NPTEL", `https://www.google.com/search?q=${q("site:nptel.ac.in " + skill)}`],
    ["YouTube", `https://www.youtube.com/results?search_query=${q(skill + " tutorial beginners")}`],
    ["freeCodeCamp", `https://www.freecodecamp.org/news/search/?query=${q(skill)}`],
    ["Coursera", `https://www.coursera.org/search?query=${q(skill)}`],
  ];
}

export function LogoMark() {
  return (
    <svg
      width="30"
      height="30"
      viewBox="0 0 30 30"
      fill="none"
      aria-hidden="true"
      className="shrink-0"
    >
      <rect width="30" height="30" rx="8" fill="var(--brand)" />
      <path d="M8.5 21.5L13.5 9.5L21.5 16.5L15 15L8.5 21.5Z" fill="var(--text-on-brand)" />
      <circle cx="20.5" cy="9.5" r="2.2" fill="var(--accent)" />
    </svg>
  );
}

export function Panel({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <div
      className={`print-surface rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-5 sm:p-6 ${className}`}
    >
      {children}
    </div>
  );
}

export function PageHeader({
  title,
  sub,
  action,
}: {
  title: string;
  sub?: string;
  action?: ReactNode;
}) {
  return (
    <div className="mb-8 flex flex-wrap items-end justify-between gap-4 border-b border-[var(--border-subtle)] pb-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-[var(--text-main)] sm:text-3xl">
          {title}
        </h1>
        {sub && (
          <p className="mt-2 max-w-[68ch] text-sm text-[var(--text-muted)] sm:text-base">{sub}</p>
        )}
      </div>
      {action && <div className="no-print flex flex-wrap items-center gap-2">{action}</div>}
    </div>
  );
}

export function BucketBadge({ bucket }: { bucket: MatchBucket }) {
  if (bucket === "safe") {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-[var(--status-safe-soft)] px-2.5 py-0.5 text-xs font-semibold text-[var(--status-safe)]">
        <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
        Safe
      </span>
    );
  }
  if (bucket === "target") {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-[var(--status-target-soft)] px-2.5 py-0.5 text-xs font-semibold text-[var(--status-target)]">
        <Target className="h-3.5 w-3.5" aria-hidden="true" />
        Target
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-[var(--status-reach-soft)] px-2.5 py-0.5 text-xs font-semibold text-[var(--status-reach)]">
      <TrendingUp className="h-3.5 w-3.5" aria-hidden="true" />
      Reach
    </span>
  );
}

export function SourceBadge({
  status,
  year,
  url,
}: {
  status: VerificationStatus;
  year?: string;
  url?: string;
}) {
  const isVerified = status === "verified";
  const content = (
    <span
      className={`inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-medium ${
        isVerified
          ? "bg-[var(--brand-soft)] text-[var(--brand)]"
          : "bg-[var(--bg-muted)] text-[var(--text-secondary)]"
      }`}
    >
      {isVerified ? (
        <ShieldCheck className="h-3 w-3" aria-hidden="true" />
      ) : (
        <Clock3 className="h-3 w-3" aria-hidden="true" />
      )}
      {isVerified ? "Official source" : "Historical band"}
      {year ? ` · ${year}` : ""}
      {url && <ExternalLink className="h-2.5 w-2.5" aria-hidden="true" />}
    </span>
  );
  if (url) {
    return (
      <a href={url} target="_blank" rel="noreferrer" className="hover:opacity-85">
        {content}
      </a>
    );
  }
  return content;
}

export function MetaLink({ meta }: { meta?: SourceMeta }) {
  if (!meta) return null;
  return <SourceBadge status={meta.verificationStatus} year={meta.academicYear} url={meta.sourceUrl} />;
}

export function MeterBar({
  label,
  value,
  max = 100,
  tone = "brand",
}: {
  label: string;
  value: number;
  max?: number;
  tone?: "brand" | "safe" | "target" | "accent";
}) {
  const pct = max ? Math.min(100, Math.max(0, Math.round((value / max) * 100))) : 0;
  const barBg =
    tone === "safe"
      ? "bg-[var(--status-safe)]"
      : tone === "target"
        ? "bg-[var(--status-target)]"
        : tone === "accent"
          ? "bg-[var(--accent)]"
          : "bg-[var(--brand)]";
  return (
    <div>
      <div className="mb-1 flex items-center justify-between gap-2 text-sm">
        <span className="font-medium text-[var(--text-main)]">{label}</span>
        <span className="tabular-nums font-semibold text-[var(--text-secondary)]">
          {max === 100 ? `${pct}%` : `${value}/${max}`}
        </span>
      </div>
      <div className="h-2 w-full overflow-hidden rounded-full bg-[var(--bg-muted)]">
        <div
          className={`h-full rounded-full transition-all duration-300 ${barBg}`}
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}

export function LearningResourceLinks({ skill }: { skill: string }) {
  return (
    <div className="mt-1.5 flex flex-wrap gap-x-3.5 gap-y-1">
      {learningLinks(skill).map(([name, url]) => (
        <a
          key={name}
          href={url}
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--brand)] hover:underline"
        >
          {name}
          <ExternalLink className="h-3 w-3" aria-hidden="true" />
        </a>
      ))}
    </div>
  );
}

export function EmptyState({
  title,
  body,
  action,
}: {
  title: string;
  body: string;
  action?: ReactNode;
}) {
  return (
    <div className="rounded-2xl border border-dashed border-[var(--border-strong)] bg-[var(--bg-card)] px-6 py-12 text-center">
      <h2 className="text-lg font-semibold text-[var(--text-main)]">{title}</h2>
      <p className="mx-auto mt-1.5 max-w-md text-sm text-[var(--text-muted)]">{body}</p>
      {action && <div className="mt-5 flex justify-center gap-2">{action}</div>}
    </div>
  );
}

export const btnPrimary =
  "inline-flex items-center justify-center gap-2 rounded-xl bg-[var(--brand)] px-4 py-2.5 text-sm font-semibold text-[var(--text-on-brand)] transition hover:bg-[var(--brand-hover)] disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer";

export const btnSecondary =
  "inline-flex items-center justify-center gap-2 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-card)] px-4 py-2.5 text-sm font-semibold text-[var(--text-main)] transition hover:bg-[var(--bg-muted)] disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer";

export const btnGhost =
  "inline-flex items-center justify-center gap-1.5 rounded-lg px-2.5 py-1.5 text-sm font-medium text-[var(--text-secondary)] transition hover:bg-[var(--bg-muted)] hover:text-[var(--text-main)] cursor-pointer";

export const inputCls =
  "w-full rounded-xl border border-[var(--border-strong)] bg-[var(--bg-card)] px-3.5 py-2.5 text-sm text-[var(--text-main)] placeholder:text-[var(--text-muted)] transition focus:border-[var(--brand)] focus:outline-none";

export const labelCls = "mb-1.5 block text-xs font-semibold text-[var(--text-secondary)]";
