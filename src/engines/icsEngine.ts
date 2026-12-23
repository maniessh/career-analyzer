import type { Exam } from "../types/domain";

function escapeIcs(text: string): string {
  return text.replace(/\\/g, "\\\\").replace(/\n/g, "\\n").replace(/,/g, "\\,").replace(/;/g, "\\;");
}

function toIcsDate(isoDate: string): string {
  return isoDate.replace(/-/g, "");
}

function nextDay(isoDate: string): string {
  const d = new Date(`${isoDate}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + 1);
  return d.toISOString().slice(0, 10).replace(/-/g, "");
}

export function buildExamIcs(exams: Exam[]): string {
  const events = exams
    .filter((e) => Boolean(e.icsDate))
    .map((e) => {
      const start = toIcsDate(e.icsDate!);
      const end = nextDay(e.icsDate!);
      const desc = `${e.icsNote || e.typicalWindow} | Official portal: ${e.officialUrl}`;
      return [
        "BEGIN:VEVENT",
        `UID:${e.id}@careeranalyzer.app`,
        `DTSTART;VALUE=DATE:${start}`,
        `DTEND;VALUE=DATE:${end}`,
        `SUMMARY:${escapeIcs(e.shortName + " — Check official schedule")}`,
        `DESCRIPTION:${escapeIcs(desc)}`,
        `URL:${e.officialUrl}`,
        "END:VEVENT",
      ].join("\r\n");
    });

  return [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//CareerAnalyzer//Exam Calendar//EN",
    "CALSCALE:GREGORIAN",
    ...events,
    "END:VCALENDAR",
  ].join("\r\n");
}

export function downloadExamsIcs(exams: Exam[], filename = "careeranalyzer-exams.ics"): void {
  const content = buildExamIcs(exams);
  const blob = new Blob([content], { type: "text/calendar;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}
