import { corsHeaders } from "../chat/logic.mjs";

const json = (statusCode, obj, headers = {}) => ({
  statusCode,
  headers: { "Content-Type": "application/json", ...headers },
  body: JSON.stringify(obj),
});

const clean = (v, max) => (typeof v === "string" ? v.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "").trim().slice(0, max) : "");
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** Validates a feedback submission. Returns { ok: true, value } or { ok: false, error }. */
export function parseFeedback(raw) {
  let b;
  try { b = JSON.parse(raw ?? ""); } catch { return { ok: false, error: "Invalid request body." }; }
  if (!b || typeof b !== "object") return { ok: false, error: "Invalid request body." };
  const message = clean(b.message, 5000);
  if (message.length < 5) return { ok: false, error: "Please write a little more (at least 5 characters)." };
  if (message.length > 2000) return { ok: false, error: "Feedback is too long (2000 characters max)." };
  const value = { message };
  if (b.rating !== undefined && b.rating !== null && b.rating !== "") {
    const rating = Number(b.rating);
    if (!Number.isInteger(rating) || rating < 1 || rating > 5) return { ok: false, error: "Rating must be 1 to 5." };
    value.rating = rating;
  }
  const name = clean(b.name, 80);
  if (name) value.name = name;
  const email = clean(b.email, 120);
  if (email) {
    if (!EMAIL.test(email)) return { ok: false, error: "That email address does not look right." };
    value.email = email;
  }
  return { ok: true, value, honeypot: clean(b.website, 200) !== "" };
}

/** Pure handler. deps: { allowedOrigins, limiter, save, now, newId }. Feedback is write-only (no read route). */
export async function handleRequest(event, deps) {
  const method = event.requestContext?.http?.method;
  const path = event.rawPath || "/";
  const origin = event.headers?.origin;
  const ip = event.requestContext?.http?.sourceIp ?? "unknown";

  if (method === "GET" && path === "/health") return json(200, { status: "ok" });
  if (origin && !deps.allowedOrigins.includes(origin)) return json(403, { error: "Origin not allowed." });
  const cors = corsHeaders(origin, deps.allowedOrigins);

  if (method === "OPTIONS") return { statusCode: 204, headers: cors, body: "" };
  if (method !== "POST" || path !== "/") return json(404, { error: "Route not found" }, cors);

  const raw = event.isBase64Encoded && event.body ? Buffer.from(event.body, "base64").toString("utf8") : event.body;
  const parsed = parseFeedback(raw);
  if (!parsed.ok) return json(400, { error: parsed.error }, cors);
  if (parsed.honeypot) return json(201, { ok: true }, cors); // bots think it worked
  if (!deps.limiter(ip)) return json(429, { error: "Too many submissions. Please try again later." }, cors);

  try {
    await deps.save({ id: deps.newId(), createdAt: deps.now().toISOString(), ...parsed.value });
  } catch (err) {
    console.error("Feedback save failed:", err?.name);
    return json(500, { error: "Could not save your feedback. Please try again." }, cors);
  }
  return json(201, { ok: true }, cors);
}
