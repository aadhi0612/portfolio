import { useState, type FormEvent } from "react";
import { submitFeedback } from "../lib/feedback";
import { field, submitBtn } from "./FeedbackForm";

type Format = "in-person" | "virtual" | "either";

/** "Want to be a speaker?" request form: posts privately to the same endpoint (type "speaker"). */
export default function SpeakerForm() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [topic, setTopic] = useState("");
  const [message, setMessage] = useState("");
  const [format, setFormat] = useState<Format>("either");
  const [linkedin, setLinkedin] = useState("");
  const [website, setWebsite] = useState(""); // honeypot
  const [state, setState] = useState<"idle" | "sending" | "sent">("idle");
  const [error, setError] = useState("");

  const send = async (e: FormEvent) => {
    e.preventDefault();
    setState("sending");
    setError("");
    try {
      await submitFeedback(import.meta.env.VITE_FEEDBACK_URL, {
        type: "speaker", name, email, topic, message, format, website,
        ...(linkedin.trim() ? { linkedin } : {}),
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
        <div className="gradient-text font-display text-4xl font-bold">Got it!</div>
        <p className="mt-3 text-muted">Thanks for putting your hand up. I'll get back to you about the next meetup.</p>
      </div>
    );
  }

  return (
    <form onSubmit={send} className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <input required value={name} maxLength={80} onChange={(e) => setName(e.target.value)} placeholder="Your name" aria-label="Your name" className={field} />
        <input required type="email" value={email} maxLength={120} onChange={(e) => setEmail(e.target.value)} placeholder="Your email" aria-label="Your email" className={field} />
      </div>
      <input required minLength={3} maxLength={120} value={topic} onChange={(e) => setTopic(e.target.value)} placeholder="Talk topic" aria-label="Talk topic" className={field} />
      <textarea required minLength={10} maxLength={2000} rows={4} value={message} onChange={(e) => setMessage(e.target.value)}
        placeholder="What will you cover, and who is it for?" aria-label="Talk description" className={field} />
      <div className="grid gap-4 sm:grid-cols-2">
        <select value={format} onChange={(e) => setFormat(e.target.value as Format)} aria-label="Format" className={field}>
          <option value="either">In person or virtual</option>
          <option value="in-person">In person</option>
          <option value="virtual">Virtual</option>
        </select>
        <input value={linkedin} maxLength={200} onChange={(e) => setLinkedin(e.target.value)} placeholder="LinkedIn (optional)" aria-label="LinkedIn (optional)" className={field} />
      </div>
      <input tabIndex={-1} autoComplete="off" aria-hidden="true" value={website} onChange={(e) => setWebsite(e.target.value)}
        className="absolute left-[-9999px] h-0 w-0 opacity-0" name="website" />
      {error && <p role="alert" className="text-sm text-pink">{error}</p>}
      <button disabled={state === "sending"} className={submitBtn}>{state === "sending" ? "Sending…" : "Request a speaker slot →"}</button>
      <p className="text-center text-xs text-muted">Goes privately to me. No account needed.</p>
    </form>
  );
}
