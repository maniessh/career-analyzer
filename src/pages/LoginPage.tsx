import { useState, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signInWithPopup,
} from "firebase/auth";
import { auth, googleProvider } from "../firebase";
import { btnPrimary, btnSecondary, inputCls, labelCls, PageHeader, Panel } from "../components/UI";

export function LoginPage() {
  const navigate = useNavigate();
  const [mode, setMode] = useState<"login" | "signup">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      if (mode === "login") {
        await signInWithEmailAndPassword(auth, email, password);
      } else {
        await createUserWithEmailAndPassword(auth, email, password);
      }
      navigate("/dashboard");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Authentication failed. Check your email/password and Firebase config.");
    } finally {
      setBusy(false);
    }
  };

  const withGoogle = async () => {
    setError("");
    setBusy(true);
    try {
      await signInWithPopup(auth, googleProvider);
      navigate("/dashboard");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Google Sign-In could not complete.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="mx-auto max-w-md">
      <PageHeader
        title={mode === "login" ? "Sign in" : "Create free account"}
        sub="Sync your college shortlist, choice-filling list, applications, resume history, and proof portfolio across devices. Free forever — no payment required."
      />

      <Panel className="space-y-4">
        <button type="button" onClick={withGoogle} disabled={busy} className={`${btnSecondary} w-full`}>
          Continue with Google
        </button>

        <div className="flex items-center gap-3 text-xs text-[var(--text-muted)]">
          <div className="h-px flex-1 bg-[var(--border-subtle)]" />
          or email
          <div className="h-px flex-1 bg-[var(--border-subtle)]" />
        </div>

        <form onSubmit={submit} className="space-y-3.5">
          <div>
            <label htmlFor="auth-email" className={labelCls}>Email</label>
            <input id="auth-email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} className={inputCls} />
          </div>
          <div>
            <label htmlFor="auth-pass" className={labelCls}>Password</label>
            <input id="auth-pass" type="password" minLength={6} required value={password} onChange={(e) => setPassword(e.target.value)} className={inputCls} />
          </div>
          {error && (
            <p className="rounded-xl bg-[var(--status-danger-soft)] px-3 py-2 text-xs font-medium text-[var(--status-danger)]">
              {error}
            </p>
          )}
          <button type="submit" disabled={busy} className={`${btnPrimary} w-full`}>
            {busy ? "Please wait..." : mode === "login" ? "Sign in" : "Create account"}
          </button>
        </form>

        <button
          type="button"
          onClick={() => setMode((m) => (m === "login" ? "signup" : "login"))}
          className="w-full pt-1 text-center text-xs font-semibold text-[var(--brand)] hover:underline cursor-pointer"
        >
          {mode === "login" ? "Need an account? Sign up" : "Already have an account? Sign in"}
        </button>
      </Panel>
    </div>
  );
}
