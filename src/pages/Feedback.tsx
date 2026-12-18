import { useState, type FormEvent } from "react";
import { submitFeedback } from "../lib/feedback";
import { PageHeader, SpotlightCard, container } from "../components/ui";

const field = "w-full rounded-2xl border border-stroke bg-bg/60 px-5 py-3.5 text-sm outline-none transition placeholder:text-muted focus:border-cyan";

export default function Feedback() {
  const [rating, setRating] = useState(0);
  const [hover, setHover] = useState(0);
  const [message, setMessage] = useState("");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [website, setWebsite] = useState(""); // honeypot: real visitors never see or fill this
  const [state, setState] = useState<"idle" | "sending" | "sent">("idle");
  const [error, setError] = useState("");

  const send = async (e: FormEvent) => {
    e.preventDefault();
    setState("sending");
    setError("");
    try {
      await submitFeedback(import.meta.env.VITE_FEEDBACK_URL, {
        message, website,
        ...(rating ? { rating } : {}),
        ...(name.trim() ? { name } : {}),
        ...(email.trim() ? { email } : {}),
      });
      setState("sent");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
      setState("idle");
    }
  };

  return (
    <div className={container}>
      <PageHeader eyebrow="feedback" title="Tell me what" accent="you think" sub="Found something useful, confusing or broken? A line or two helps. Your note goes straight to me and is never shown publicly." />
      <div className="mx-auto max-w-2xl pb-8">
        <SpotlightCard className="p-8 md:p-10" tilt={false}>
          {state === "sent" ? (
            <div role="status" className="py-10 text-center">
              <div className="gradient-text font-display text-4xl font-bold">Thank you!</div>
              <p className="mt-3 text-muted">Your feedback was received.</p>
            </div>
          ) : (
            <form onSubmit={send} className="space-y-4">
              <fieldset>
                <legend className="mb-2 text-sm text-muted">How was your visit? (optional)</legend>
                <div className="flex gap-1" onMouseLeave={() => setHover(0)}>
                  {[1, 2, 3, 4, 5].map((n) => (
                    <button key={n} type="button" aria-label={`${n} star${n > 1 ? "s" : ""}`} aria-pressed={rating === n}
                      onClick={() => setRating(rating === n ? 0 : n)} onMouseEnter={() => setHover(n)}
                      className={`text-3xl transition ${n <= (hover || rating) ? "text-yellow-300" : "text-white/25"}`}>★</button>
                  ))}
                </div>
              </fieldset>
              <textarea required minLength={5} maxLength={2000} rows={6} value={message} onChange={(e) => setMessage(e.target.value)}
                placeholder="Your feedback" aria-label="Your feedback" className={field} />
              <div className="grid gap-4 sm:grid-cols-2">
                <input value={name} maxLength={80} onChange={(e) => setName(e.target.value)} placeholder="Name (optional)" aria-label="Name (optional)" className={field} />
                <input type="email" value={email} maxLength={120} onChange={(e) => setEmail(e.target.value)} placeholder="Email, if you'd like a reply (optional)" aria-label="Email (optional)" className={field} />
              </div>
              <input tabIndex={-1} autoComplete="off" aria-hidden="true" value={website} onChange={(e) => setWebsite(e.target.value)}
                className="absolute left-[-9999px] h-0 w-0 opacity-0" name="website" />
              {error && <p role="alert" className="text-sm text-pink">{error}</p>}
              <button disabled={state === "sending"} className="w-full rounded-full accent-gradient py-4 font-semibold text-black transition hover:scale-[1.02] hover:shadow-lg hover:shadow-cyan/30 disabled:opacity-60">
                {state === "sending" ? "Sending…" : "Send feedback →"}
              </button>
              <p className="text-center text-xs text-muted">Only I can read this. Name and email are optional.</p>
            </form>
          )}
        </SpotlightCard>
      </div>
    </div>
  );
}
