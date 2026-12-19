import { useState, type FormEvent } from "react";
import { events } from "../lib/data";
import { submitFeedback } from "../lib/feedback";

export const field = "w-full rounded-2xl border border-stroke bg-bg/60 px-5 py-3.5 text-sm outline-none transition placeholder:text-muted focus:border-cyan";
export const submitBtn = "w-full rounded-full accent-gradient py-4 font-semibold text-black transition hover:scale-[1.02] hover:shadow-lg hover:shadow-cyan/30 disabled:opacity-60";

/** Event feedback form: posts privately to the feedback endpoint (type "feedback"). */
export default function FeedbackForm() {
  const [rating, setRating] = useState(0);
  const [hover, setHover] = useState(0);
  const [event, setEvent] = useState("");
  const [eventDetails, setEventDetails] = useState("");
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
        type: "feedback", message, website,
        ...(rating ? { rating } : {}),
        ...(event.trim() ? { event } : {}),
        ...(eventDetails.trim() ? { eventDetails } : {}),
        ...(name.trim() ? { name } : {}),
        ...(email.trim() ? { email } : {}),
      });
      setState("sent");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
      setState("idle");
    }
  };

  if (state === "sent") {
    return (
      <div role="status" className="py-10 text-center">
        <div className="gradient-text font-display text-4xl font-bold">Thank you!</div>
        <p className="mt-3 text-muted">Your feedback was received.</p>
      </div>
    );
  }

  return (
    <form onSubmit={send} className="space-y-4">
      <input required list="event-names" value={event} maxLength={120} onChange={(e) => setEvent(e.target.value)}
        placeholder="Event name (pick or type)" aria-label="Event name" className={field} />
      <datalist id="event-names">
        {events.map((ev) => <option key={ev.id} value={ev.title} />)}
      </datalist>
      <input value={eventDetails} maxLength={200} onChange={(e) => setEventDetails(e.target.value)}
        placeholder="Event details: date, city or online (optional)" aria-label="Event details" className={field} />
      <fieldset>
        <legend className="mb-2 text-sm text-muted">How was it? (optional)</legend>
        <div className="flex gap-1" onMouseLeave={() => setHover(0)}>
          {[1, 2, 3, 4, 5].map((n) => (
            <button key={n} type="button" aria-label={`${n} star${n > 1 ? "s" : ""}`} aria-pressed={rating === n}
              onClick={() => setRating(rating === n ? 0 : n)} onMouseEnter={() => setHover(n)}
              className={`text-3xl transition ${n <= (hover || rating) ? "text-yellow-300" : "text-white/25"}`}>★</button>
          ))}
        </div>
      </fieldset>
      <textarea required minLength={5} maxLength={2000} rows={5} value={message} onChange={(e) => setMessage(e.target.value)}
        placeholder="What worked, what didn't, what should I cover next?" aria-label="Your feedback" className={field} />
      <div className="grid gap-4 sm:grid-cols-2">
        <input value={name} maxLength={80} onChange={(e) => setName(e.target.value)} placeholder="Name (optional)" aria-label="Name (optional)" className={field} />
        <input type="email" value={email} maxLength={120} onChange={(e) => setEmail(e.target.value)} placeholder="Email (optional)" aria-label="Email (optional)" className={field} />
      </div>
      <input tabIndex={-1} autoComplete="off" aria-hidden="true" value={website} onChange={(e) => setWebsite(e.target.value)}
        className="absolute left-[-9999px] h-0 w-0 opacity-0" name="website" />
      {error && <p role="alert" className="text-sm text-pink">{error}</p>}
      <button disabled={state === "sending"} className={submitBtn}>{state === "sending" ? "Sending…" : "Send feedback →"}</button>
      <p className="text-center text-xs text-muted">Only I can read this. Name and email are optional.</p>
    </form>
  );
}
