import { useState } from "react";
import { FiCheckCircle, FiSend } from "react-icons/fi";

const inputClass =
  "w-full rounded-xl border-2 border-[var(--neo-border)] bg-[var(--neo-surface)] text-[var(--neo-text)] px-3.5 py-2.5 text-sm focus:outline-none focus:border-indigo-600 placeholder:text-[var(--neo-text-subtle)]";
const labelClass = "block font-mono text-[11px] font-bold uppercase tracking-wide text-[var(--neo-text-muted)] mb-1.5";

const empty = { name: "", email: "", message: "", website: "" };

// Sends a message to the admin inbox (/admin). Email stays available as a fallback.
export default function ContactForm({ email }) {
  const [form, setForm] = useState(empty);
  const [status, setStatus] = useState("idle"); // idle | sending | sent
  const [error, setError] = useState("");

  const set = (field) => (e) => setForm((current) => ({ ...current, [field]: e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    setStatus("sending");
    setError("");
    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.error || "The message could not be sent. Please use email instead.");
      setForm(empty);
      setStatus("sent");
    } catch (err) {
      setError(err.message);
      setStatus("idle");
    }
  };

  return (
    <div className="contact-card neo-box rounded-2xl p-5 sm:p-8 lg:p-10 bg-[var(--neo-surface)] mb-14 sm:mb-20">
      <div className="mb-5 sm:mb-6">
        <h3 className="font-display font-bold text-base sm:text-xl 2xl:text-2xl text-[var(--neo-text)]">Send a Message</h3>
        <p className="text-xs sm:text-sm text-[var(--neo-text-muted)] mt-1.5">
          Tell me about your project or question and I'll reply by email.
        </p>
      </div>

      {status === "sent" ? (
        <div role="status" className="flex items-start gap-3 bg-[var(--neo-surface-subtle)] border-2 border-[var(--neo-border)] rounded-xl p-4">
          <FiCheckCircle className="text-emerald-500 text-xl mt-0.5 flex-shrink-0" aria-hidden="true" />
          <div>
            <p className="font-display font-bold text-sm sm:text-base text-[var(--neo-text)]">Message sent. Thank you.</p>
            <button onClick={() => setStatus("idle")} className="font-mono text-xs text-indigo-600 dark:text-indigo-400 hover:underline mt-1 cursor-pointer">
              Send another message
            </button>
          </div>
        </div>
      ) : (
        <form onSubmit={submit} className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label htmlFor="contact-name" className={labelClass}>Your name</label>
            <input id="contact-name" className={inputClass} value={form.name} onChange={set("name")} autoComplete="name" maxLength={80} required />
          </div>
          <div>
            <label htmlFor="contact-email" className={labelClass}>Your email</label>
            <input id="contact-email" type="email" className={inputClass} value={form.email} onChange={set("email")} autoComplete="email" maxLength={120} required />
          </div>
          <div className="md:col-span-2">
            <label htmlFor="contact-message" className={labelClass}>Message</label>
            <textarea id="contact-message" className={`${inputClass} min-h-[130px]`} value={form.message} onChange={set("message")} minLength={10} maxLength={3000} required />
          </div>

          {/* Hidden from people; only automated spam fills this in. */}
          <div className="hidden" aria-hidden="true">
            <label htmlFor="contact-website">Website</label>
            <input id="contact-website" tabIndex={-1} autoComplete="off" value={form.website} onChange={set("website")} />
          </div>

          <div className="md:col-span-2 flex flex-col sm:flex-row sm:items-center gap-3">
            <button type="submit" disabled={status === "sending"} className="neo-btn neo-btn-primary rounded-xl px-6 py-3 text-xs sm:text-sm disabled:opacity-60">
              <FiSend aria-hidden="true" />
              <span>{status === "sending" ? "Sending…" : "Send Message"}</span>
            </button>
            {error && (
              <p role="alert" className="font-mono text-xs font-bold text-rose-600">
                {error}{" "}
                <a href={`mailto:${email}`} className="underline">{email}</a>
              </p>
            )}
          </div>
        </form>
      )}
    </div>
  );
}
