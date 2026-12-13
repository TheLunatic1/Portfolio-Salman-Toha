import { useState } from "react";
import { FiShield } from "react-icons/fi";
import { api } from "./api";

const inputClass =
  "w-full rounded-lg border-2 border-[var(--neo-border)] bg-[var(--neo-surface)] text-[var(--neo-text)] px-3 py-2 text-sm font-mono focus:outline-none focus:border-indigo-600";

// Two-step sign-in setup. The server cannot change its own settings, so turning
// it on means saving the secret as the ADMIN_TOTP_SECRET environment variable.
export default function Security({ twoStep }) {
  const [setup, setSetup] = useState(null);
  const [code, setCode] = useState("");
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");

  const start = async () => {
    setError("");
    setResult(null);
    try {
      setSetup(await api("/api/admin?action=totp-new"));
    } catch (err) {
      setError(err.message);
    }
  };

  const test = async (e) => {
    e.preventDefault();
    setError("");
    try {
      const data = await api("/api/admin?action=totp-check", { method: "POST", body: JSON.stringify({ secret: setup.secret, code }) });
      setResult(data.ok);
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="w-full max-w-3xl mx-auto space-y-4">
      <header className="neo-box rounded-2xl px-4 sm:px-6 py-3 flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-indigo-600 text-white flex items-center justify-center border-2 border-[var(--neo-border)] shadow-[2px_2px_0px_var(--neo-shadow)]">
          <FiShield aria-hidden="true" />
        </div>
        <div>
          <h1 className="font-display font-black text-lg sm:text-xl text-[var(--neo-text)] leading-tight">Two-step sign-in</h1>
          <p className="font-mono text-[11px] text-[var(--neo-text-muted)]">
            {twoStep ? "On: signing in needs your password and a 6-digit code" : "Off: signing in needs only your password"}
          </p>
        </div>
      </header>

      <div className="neo-box rounded-2xl p-5 sm:p-6 space-y-4 text-sm text-[var(--neo-text)]">
        {twoStep ? (
          <p>
            Two-step sign-in is active. To turn it off, remove the <code>ADMIN_TOTP_SECRET</code> environment variable and redeploy.
            To move to a new phone, set up a new secret below and replace the old value.
          </p>
        ) : (
          <p>
            With two-step sign-in, someone who learns your password still cannot get in without the code from the authenticator app on your phone
            (Google Authenticator, Microsoft Authenticator, Aegis and similar).
          </p>
        )}

        {!setup && (
          <button onClick={start} className="neo-btn neo-btn-primary rounded-xl px-4 py-2.5 text-xs">
            {twoStep ? "Create a new secret" : "Set up two-step sign-in"}
          </button>
        )}

        {setup && (
          <ol className="space-y-4 list-decimal pl-5">
            <li>
              In your authenticator app choose "enter a setup key" and type this key (account name: Portfolio Admin, type: time-based):
              <code className="block mt-2 p-3 rounded-lg border-2 border-[var(--neo-border)] bg-[var(--neo-surface-subtle)] font-mono text-sm break-all select-all">
                {setup.secret}
              </code>
              <a href={setup.uri} className="inline-block mt-1 font-mono text-xs text-indigo-600 dark:text-indigo-400 hover:underline">
                Or open it in an authenticator app on this device
              </a>
            </li>
            <li>
              Check that it works by typing the 6-digit code the app shows:
              <form onSubmit={test} className="mt-2 flex gap-2 max-w-xs">
                <input
                  className={inputClass}
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  pattern="[0-9]{6}"
                  maxLength={6}
                  value={code}
                  onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))}
                  aria-label="6-digit code"
                  required
                />
                <button type="submit" className="neo-btn neo-btn-surface rounded-lg px-3 py-2 text-xs">Test</button>
              </form>
              {result === true && <p className="mt-1 font-mono text-xs font-bold text-emerald-600">Code accepted.</p>}
              {result === false && <p className="mt-1 font-mono text-xs font-bold text-rose-600">That code did not match. Check the key and your phone's clock.</p>}
            </li>
            <li>
              Save the same key as an environment variable named <code>ADMIN_TOTP_SECRET</code> (in Vercel for the live site, or in <code>.env.local</code> on
              your machine), then redeploy or restart. You will be signed out and asked for a code from then on.
            </li>
          </ol>
        )}

        {error && <p role="alert" className="font-mono text-xs font-bold text-rose-600">{error}</p>}
        <p className="text-xs text-[var(--neo-text-muted)]">
          Keep a copy of the key somewhere safe. If you lose your phone, remove <code>ADMIN_TOTP_SECRET</code> to sign in with the password alone.
        </p>
      </div>
    </div>
  );
}
