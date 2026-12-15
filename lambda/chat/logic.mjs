const MAX_BODY_CHARS = 20_000;
const MAX_HISTORY = 6;
const MAX_MESSAGE_CHARS = 4000;

export function parseChatBody(raw) {
  const bad = (error) => ({ ok: false, status: 400, error });
  if (typeof raw !== "string" || raw.length > MAX_BODY_CHARS) return bad("Invalid request.");
  let data;
  try {
    data = JSON.parse(raw);
  } catch {
    return bad("Invalid JSON.");
  }
  if (typeof data?.question !== "string" || !data.question.trim()) return bad("Please provide a question.");
  const history = Array.isArray(data.history)
    ? data.history
        .filter(
          (m) =>
            (m?.role === "user" || m?.role === "assistant") &&
            typeof m.content === "string" &&
            m.content.length <= MAX_MESSAGE_CHARS,
        )
        .slice(-MAX_HISTORY)
    : [];
  return { ok: true, question: data.question, history };
}

/** Sliding-window limiter. Returns allow(key) -> boolean. */
export function createRateLimiter({ limit, windowMs, now = Date.now }) {
  const hits = new Map();
  return (key) => {
    const t = now();
    const recent = (hits.get(key) ?? []).filter((ts) => t - ts < windowMs);
    if (recent.length >= limit) {
      hits.set(key, recent);
      return false;
    }
    recent.push(t);
    hits.set(key, recent);
    return true;
  };
}

export function corsHeaders(origin, allowed) {
  if (!origin || !allowed.includes(origin)) return {};
  return {
    "Access-Control-Allow-Origin": origin,
    "Access-Control-Allow-Methods": "POST, GET, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
    Vary: "Origin",
  };
}

export function buildSystemPrompt(data) {
  return [
    "You are the assistant for Aadhityaa SB's portfolio.",
    "Answer questions using only the portfolio information below.",
    "If the information does not contain the answer, say you don't know.",
    "Do not invent experience, projects, or qualifications.",
    "",
    "Portfolio information:",
    JSON.stringify(data, null, 2),
  ].join("\n");
}
