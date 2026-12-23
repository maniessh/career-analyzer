import { Link, Route, Routes } from "react-router-dom";
import { AppShell } from "./components/AppShell";
import { btnPrimary, EmptyState } from "./components/UI";
import { HomePage } from "./pages/HomePage";
import { OnboardingPage } from "./pages/OnboardingPage";
import { AssessmentPage } from "./pages/AssessmentPage";
import { ReportPage } from "./pages/ReportPage";
import { CutoffPredictorPage } from "./pages/CutoffPredictorPage";
import { CompareCollegesPage } from "./pages/CompareCollegesPage";
import { UndergradHubPage } from "./pages/UndergradHubPage";
import { ResumePage } from "./pages/ResumePage";
import { SkillsPlanPage } from "./pages/SkillsPlanPage";
import { CareerDetailPage, CareersPage } from "./pages/CareersPage";
import { CollegesPage } from "./pages/CollegesPage";
import { ExamsPage } from "./pages/ExamsPage";
import { ScholarshipsPage } from "./pages/ScholarshipsPage";
import { TrackerPage } from "./pages/TrackerPage";
import { DashboardPage } from "./pages/DashboardPage";
import { ProfilePage } from "./pages/ProfilePage";
import { LoginPage } from "./pages/LoginPage";
import { AdminPage } from "./pages/AdminPage";

export default function App() {
  return (
    <AppShell>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/onboarding" element={<OnboardingPage />} />
        <Route path="/assessment" element={<AssessmentPage />} />
        <Route path="/quiz" element={<AssessmentPage />} />
        <Route path="/report" element={<ReportPage />} />
        <Route path="/results" element={<ReportPage />} />
        <Route path="/cutoff-predictor" element={<CutoffPredictorPage />} />
        <Route path="/compare" element={<CompareCollegesPage />} />
        <Route path="/undergrad" element={<UndergradHubPage />} />
        <Route path="/resume" element={<ResumePage />} />
        <Route path="/skills-plan" element={<SkillsPlanPage />} />
        <Route path="/skill-gap" element={<SkillsPlanPage />} />
        <Route path="/careers" element={<CareersPage />} />
        <Route path="/careers/:id" element={<CareerDetailPage />} />
        <Route path="/colleges" element={<CollegesPage />} />
        <Route path="/exams" element={<ExamsPage />} />
        <Route path="/scholarships" element={<ScholarshipsPage />} />
        <Route path="/tracker" element={<TrackerPage />} />
        <Route path="/dashboard" element={<DashboardPage />} />
        <Route path="/profile" element={<ProfilePage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/admin" element={<AdminPage />} />
        <Route
          path="*"
          element={
            <EmptyState
              title="Page not found"
              body="The page you requested does not exist."
              action={<Link to="/" className={btnPrimary}>Return home</Link>}
            />
          }
        />
      </Routes>
    </AppShell>
  );
}
