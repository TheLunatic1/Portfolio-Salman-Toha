import { useEffect, useState } from "react";
import { FiMail, FiRefreshCw, FiTrash2 } from "react-icons/fi";
import { api } from "./api";

const formatDate = (iso) =>
  new Date(iso).toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" });

// Contact form inbox. Messages are stored encrypted and only readable here.
export default function Messages({ onCount }) {
  const [state, setState] = useState({ loading: true, messages: [], unreadable: 0, error: "" });

  const load = () => {
    setState((current) => ({ ...current, loading: true, error: "" }));
    api("/api/admin?action=messages")
      .then((data) => {
        setState({ loading: false, messages: data.messages, unreadable: data.unreadable, error: "" });
        onCount(data.messages.length);
      })
      .catch((err) => setState((current) => ({ ...current, loading: false, error: err.message })));
  };

  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(load, []);

  const remove = async (message) => {
    if (!window.confirm(`Delete the message from ${message.name}? This cannot be undone.`)) return;
    try {
      await api("/api/admin?action=message-delete", { method: "POST", body: JSON.stringify({ id: message.id }) });
      const messages = state.messages.filter((m) => m.id !== message.id);
      setState((current) => ({ ...current, messages }));
      onCount(messages.length);
    } catch (err) {
      setState((current) => ({ ...current, error: `Could not delete: ${err.message}` }));
    }
  };

  return (
    <div className="w-full max-w-5xl mx-auto space-y-4">
      <header className="neo-box rounded-2xl px-4 sm:px-6 py-3 flex items-center justify-between gap-3">
        <div>
          <h1 className="font-display font-black text-lg sm:text-xl text-[var(--neo-text)] leading-tight">Messages</h1>
          <p className="font-mono text-[11px] text-[var(--neo-text-muted)]">Sent through the contact form on the site</p>
        </div>
        <button onClick={load} disabled={state.loading} className="neo-btn neo-btn-surface rounded-xl px-3 py-2 text-xs">
          <FiRefreshCw aria-hidden="true" /> <span>{state.loading ? "Loading…" : "Refresh"}</span>
        </button>
      </header>

      {state.error && <p role="alert" className="neo-box-sm rounded-xl px-4 py-2.5 text-xs font-mono font-bold text-rose-600">{state.error}</p>}
      {state.unreadable > 0 && (
        <p className="neo-box-sm rounded-xl px-4 py-2.5 text-xs font-mono text-[var(--neo-text)]">
          {state.unreadable} older message{state.unreadable === 1 ? "" : "s"} cannot be read because the admin password changed since they were sent.
        </p>
      )}
      {!state.loading && !state.error && state.messages.length === 0 && (
        <p className="neo-box rounded-2xl p-8 text-center text-sm text-[var(--neo-text-muted)]">No messages yet.</p>
      )}

      <ul className="space-y-3">
        {state.messages.map((message) => (
          <li key={message.id} className="neo-box rounded-2xl p-4 sm:p-5">
            <div className="flex flex-wrap items-start justify-between gap-3 mb-3">
              <div className="min-w-0">
                <p className="font-display font-bold text-base text-[var(--neo-text)] break-words">{message.name}</p>
                <p className="font-mono text-xs text-[var(--neo-text-muted)] break-all">{message.email}</p>
                <p className="font-mono text-[11px] text-[var(--neo-text-subtle)]">{formatDate(message.at)}</p>
              </div>
              <div className="flex gap-2">
                <a href={`mailto:${encodeURIComponent(message.email)}?subject=${encodeURIComponent("Re: your message")}`} className="neo-btn neo-btn-primary rounded-lg px-3 py-2 text-xs">
                  <FiMail aria-hidden="true" /> <span>Reply</span>
                </a>
                <button onClick={() => remove(message)} aria-label={`Delete message from ${message.name}`} title="Delete" className="neo-btn neo-btn-surface rounded-lg p-2 text-sm hover:text-rose-600">
                  <FiTrash2 aria-hidden="true" />
                </button>
              </div>
            </div>
            <p className="text-sm text-[var(--neo-text)] whitespace-pre-wrap break-words leading-relaxed">{message.message}</p>
          </li>
        ))}
      </ul>
    </div>
  );
}
