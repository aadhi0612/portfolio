export type FeedbackPayload = { type?: "feedback"; message: string; rating?: number; name?: string; email?: string; event?: string; eventDetails?: string; website?: string };
export type SpeakerPayload = { type: "speaker"; name: string; email: string; topic: string; message: string; format?: "in-person" | "virtual" | "either"; linkedin?: string; website?: string };

/** Sends visitor feedback to the private feedback endpoint. Throws an Error with a user-readable message on failure. */
export async function submitFeedback(url: string | undefined, payload: FeedbackPayload | SpeakerPayload | HelloPayload, fetchFn: typeof fetch = fetch): Promise<void> {
  if (!url) throw new Error("Feedback is not available right now.");
  let res: Response;
  try {
    res = await fetchFn(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
  } catch {
    throw new Error("Could not reach the server. Please check your connection and try again.");
  }
  if (res.ok) return;
  let msg = "Something went wrong. Please try again.";
  try { msg = (await res.json()).error ?? msg; } catch { /* keep default */ }
  throw new Error(msg);
}

export type HelloPayload = { type: "hello"; name: string; email: string; message: string; website?: string };
