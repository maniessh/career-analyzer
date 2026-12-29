import { useRef, useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  createUserWithEmailAndPassword,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
} from "firebase/auth";
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff,
  KeyRound,
  Lock,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { auth, googleProvider } from "../firebase";
import { recordUserLogin } from "../services/firestoreCatalog";
import { useApp } from "../ctx";
import { btnPrimary, inputCls, labelCls } from "../components/UI";

function friendlyAuthError(err: unknown): string {
  const code = (err as { code?: string })?.code || "";
  switch (code) {
    case "auth/invalid-credential":
    case "auth/wrong-password":
    case "auth/user-not-found":
      return "Email or password did not match. Double-check your details or reset your password.";
    case "auth/invalid-email":
      return "Enter a valid email address (for example, name@gmail.com).";
    case "auth/email-already-in-use":
      return "An account with this email already exists. Switch to Sign in instead.";
    case "auth/weak-password":
      return "Choose a stronger password with at least 6 characters.";
    case "auth/popup-closed-by-user":
    case "auth/cancelled-popup-request":
      return "Google sign-in window was closed before completing. Try again anytime.";
    case "auth/too-many-requests":
      return "Too many attempts. Wait a minute before trying again, or reset your password.";
    case "auth/network-request-failed":
      return "Network error. Check your internet connection and retry.";
    case "auth/unauthorized-domain":
      return "This domain is not yet authorized in Firebase Authentication settings.";
    default:
      return err instanceof Error ? err.message : "Could not complete sign-in. Please try again.";
  }
}

function GoogleIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true" className="shrink-0">
      <path fill="#4285F4" d="M23.52 12.27c0-.85-.08-1.68-.22-2.48H12v4.69h6.46a5.52 5.52 0 0 1-2.4 3.62v3.01h3.88c2.27-2.09 3.58-5.17 3.58-8.84Z" />
      <path fill="#34A853" d="M12 24c3.24 0 5.95-1.07 7.94-2.9l-3.88-3.01c-1.07.72-2.44 1.15-4.06 1.15-3.12 0-5.77-2.11-6.71-4.95H1.28v3.1A12 12 0 0 0 12 24Z" />
      <path fill="#FBBC05" d="M5.29 14.29A7.2 7.2 0 0 1 4.91 12c0-.8.14-1.57.38-2.29V6.61H1.28A12 12 0 0 0 0 12c0 1.94.46 3.77 1.28 5.39l4.01-3.1Z" />
      <path fill="#EA4335" d="M12 4.76c1.76 0 3.34.6 4.58 1.79l3.44-3.44C17.94 1.19 15.24 0 12 0A12 12 0 0 0 1.28 6.61l4.01 3.1c.94-2.84 3.59-4.95 6.71-4.95Z" />
    </svg>
  );
}

export function LoginPage() {
  const navigate = useNavigate();
  const { colleges, scholarships } = useApp();
  const [mode, setMode] = useState<"login" | "signup" | "reset">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [error, setError] = useState("");
  const [info, setInfo] = useState("");
  const [busy, setBusy] = useState(false);
  const errorRef = useRef<HTMLDivElement>(null);

  const showError = (msg: string) => {
    setInfo("");
    setError(msg);
    window.setTimeout(() => errorRef.current?.focus(), 0);
  };

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setError("");
    setInfo("");
    if (!email.trim()) {
      showError("Please enter your email address.");
      return;
    }
    setBusy(true);
    try {
      if (mode === "reset") {
        await sendPasswordResetEmail(auth, email.trim());
        setInfo("Password reset link sent. Check your inbox (and spam folder) to continue.");
        setMode("login");
      } else if (mode === "login") {
        const cred = await signInWithEmailAndPassword(auth, email.trim(), password);
        await recordUserLogin(cred.user.uid, cred.user.email, "password", false);
        navigate("/dashboard");
      } else {
        const cred = await createUserWithEmailAndPassword(auth, email.trim(), password);
        await recordUserLogin(cred.user.uid, cred.user.email, "password", true);
        navigate("/dashboard");
      }
    } catch (err) {
      showError(friendlyAuthError(err));
    } finally {
      setBusy(false);
    }
  };

  const withGoogle = async () => {
    setError("");
    setInfo("");
    setBusy(true);
    try {
      const cred = await signInWithPopup(auth, googleProvider);
      await recordUserLogin(cred.user.uid, cred.user.email, "google", false);
      navigate("/dashboard");
    } catch (err) {
      showError(friendlyAuthError(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="ca-enter mx-auto max-w-5xl">
      <div className="grid overflow-hidden rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-card)] lg:grid-cols-12">
        {/* Editorial Left Panel */}
        <div className="flex flex-col justify-between gap-8 bg-[var(--bg-muted)] p-8 sm:p-10 lg:col-span-5">
          <div>
            <div className="inline-flex items-center gap-1.5 rounded-full bg-[var(--brand-soft)] px-3 py-1 text-xs font-semibold text-[var(--brand)]">
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              Free forever · Zero spam calls
            </div>
            <h1 className="mt-5 font-display text-3xl font-bold leading-tight text-[var(--text-main)]">
              Keep your entire career plan synced in one place.
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-[var(--text-muted)]">
              Move smoothly from Class 12 cutoff planning to undergraduate placements and PG
              exams — your shortlist, proof portfolio, and ATS resume history travel with you.
            </p>

            <ul className="mt-6 space-y-3 text-sm text-[var(--text-secondary)]">
              {[
                `Cloud-sync shortlist & comparisons across ${colleges.length}+ colleges`,
                `Save eligibility across ${scholarships.length}+ scholarship schemes`,
                "Store ATS resume scans, skill proof & placement checklists",
                "Track exam deadlines & request free mentor callbacks",
              ].map((item) => (
                <li key={item} className="flex items-start gap-2.5">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[var(--brand)]" aria-hidden="true" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="flex items-center gap-2.5 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] px-4 py-3 text-xs text-[var(--text-muted)]">
            <ShieldCheck className="h-4 w-4 shrink-0 text-[var(--status-safe)]" aria-hidden="true" />
            <span>
              Resume PDFs are scanned locally in your browser. We never sell student phone numbers or email IDs.
            </span>
          </div>
        </div>

        {/* Auth Right Panel */}
        <div className="p-8 sm:p-10 lg:col-span-7">
          {mode !== "reset" && (
            <div className="mb-6 flex rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-muted)] p-1" role="tablist" aria-label="Account mode">
              {([
                ["login", "Sign in"],
                ["signup", "Create account"],
              ] as const).map(([key, label]) => (
                <button
                  key={key}
                  type="button"
                  role="tab"
                  aria-selected={mode === key}
                  onClick={() => {
                    setMode(key);
                    setError("");
                    setInfo("");
                  }}
                  className={`flex-1 rounded-lg py-2 text-xs font-semibold transition cursor-pointer ${
                    mode === key
                      ? "bg-[var(--bg-card)] text-[var(--text-main)] shadow-sm"
                      : "text-[var(--text-muted)] hover:text-[var(--text-main)]"
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          )}

          <div className="mb-6">
            <h2 className="font-display text-2xl font-bold text-[var(--text-main)]">
              {mode === "login"
                ? "Welcome back"
                : mode === "signup"
                  ? "Create your free account"
                  : "Reset your password"}
            </h2>
            <p className="mt-1 text-sm text-[var(--text-muted)]">
              {mode === "reset"
                ? "Enter the email linked to your account and we will send a secure reset link."
                : "Sign in with Google in one click, or use your email and password."}
            </p>
          </div>

          {mode !== "reset" && (
            <>
              <button
                type="button"
                onClick={withGoogle}
                disabled={busy}
                className="flex w-full items-center justify-center gap-2.5 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-card)] px-4 py-3 text-sm font-semibold text-[var(--text-main)] transition hover:bg-[var(--bg-muted)] disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer"
              >
                <GoogleIcon />
                {busy ? "Connecting to Google..." : "Continue with Google"}
              </button>

              <div className="my-5 flex items-center gap-3 text-xs font-medium text-[var(--text-muted)]">
                <div className="h-px flex-1 bg-[var(--border-subtle)]" />
                or continue with email
                <div className="h-px flex-1 bg-[var(--border-subtle)]" />
              </div>
            </>
          )}

          {error && (
            <div
              ref={errorRef}
              role="alert"
              tabIndex={-1}
              className="mb-4 flex items-start gap-2.5 rounded-xl border border-[var(--status-danger)]/25 bg-[var(--status-danger-soft)] px-3.5 py-3 text-xs font-medium text-[var(--status-danger)] focus:outline-none"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{error}</span>
            </div>
          )}

          {info && (
            <div
              role="status"
              className="mb-4 flex items-start gap-2.5 rounded-xl border border-[var(--status-safe)]/25 bg-[var(--status-safe-soft)] px-3.5 py-3 text-xs font-medium text-[var(--status-safe)]"
            >
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{info}</span>
            </div>
          )}

          <form onSubmit={submit} className="space-y-4">
            <div>
              <label htmlFor="auth-email" className={labelCls}>Email address</label>
              <input
                id="auth-email"
                type="email"
                autoComplete="email"
                required
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className={inputCls}
              />
            </div>

            {mode !== "reset" && (
              <div>
                <div className="mb-1.5 flex items-center justify-between">
                  <label htmlFor="auth-pass" className="text-xs font-semibold text-[var(--text-secondary)]">
                    Password
                  </label>
                  {mode === "login" && (
                    <button
                      type="button"
                      onClick={() => {
                        setMode("reset");
                        setError("");
                        setInfo("");
                      }}
                      className="text-xs font-semibold text-[var(--brand)] hover:underline cursor-pointer"
                    >
                      Forgot password?
                    </button>
                  )}
                </div>
                <div className="relative">
                  <input
                    id="auth-pass"
                    type={showPass ? "text" : "password"}
                    autoComplete={mode === "login" ? "current-password" : "new-password"}
                    minLength={6}
                    required
                    placeholder={mode === "signup" ? "At least 6 characters" : "Enter your password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className={`${inputCls} pr-10`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPass((v) => !v)}
                    aria-label={showPass ? "Hide password" : "Show password"}
                    className="absolute right-2.5 top-2.5 rounded-md p-1 text-[var(--text-muted)] hover:text-[var(--text-main)] cursor-pointer"
                  >
                    {showPass ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>
            )}

            <button type="submit" disabled={busy} className={`${btnPrimary} w-full py-3`}>
              {mode === "reset" ? (
                <KeyRound className="h-4 w-4" aria-hidden="true" />
              ) : (
                <Lock className="h-4 w-4" aria-hidden="true" />
              )}
              {busy
                ? "Please wait..."
                : mode === "login"
                  ? "Sign in with email"
                  : mode === "signup"
                    ? "Create free account"
                    : "Send password reset email"}
            </button>
          </form>

          {mode === "reset" ? (
            <button
              type="button"
              onClick={() => {
                setMode("login");
                setError("");
                setInfo("");
              }}
              className="mt-4 w-full text-center text-xs font-semibold text-[var(--brand)] hover:underline cursor-pointer"
            >
              Back to Sign in
            </button>
          ) : (
            <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border-subtle)] pt-5 text-xs">
              <span className="text-[var(--text-muted)]">Prefer exploring without an account?</span>
              <Link
                to="/dashboard"
                className="inline-flex items-center gap-1 font-semibold text-[var(--brand)] hover:underline"
              >
                Continue as Guest
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
