import type { StudentTrack } from "../types/domain";

/**
 * Phase-2 Integration Seam — see `docs/ai-copilot-plan.md`.
 * Live AI calls are intentionally deferred until Phase 2 backend/App Check setup.
 */
export const AI_COPILOT_ENABLED = import.meta.env.VITE_ENABLE_AI_COPILOT === "true";

export type CopilotIntent =
  | "explain_assessment"
  | "cutoff_advice"
  | "compare_colleges"
  | "career_pivot"
  | "resume_feedback"
  | "exam_strategy"
  | "general_qa";

export interface CopilotCitation {
  collection: "careers" | "colleges" | "exams" | "scholarships" | "cutoffs";
  id: string;
  label: string;
  sourceUrl?: string;
  academicYear?: string;
  verificationStatus: "verified" | "indicative";
}

export interface CopilotAction {
  type: "open_compare" | "add_shortlist" | "open_career" | "add_task" | "open_exam";
  label: string;
  targetId: string;
}

export interface CopilotRequest {
  message: string;
  track: StudentTrack;
  intent?: CopilotIntent;
  contextIds?: string[];
}

export interface CopilotResponse {
  answerMarkdown: string;
  intent: CopilotIntent;
  citations: CopilotCitation[];
  suggestedActions: CopilotAction[];
  followUpPrompts: string[];
  disclaimer: string;
}

export async function sendCopilotMessage(_req: CopilotRequest): Promise<CopilotResponse> {
  throw new Error(
    "AI Career Copilot is planned for Phase 2. See docs/ai-copilot-plan.md for activation instructions.",
  );
}
