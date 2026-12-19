import { corsHeaders } from "../chat/logic.mjs";

const json = (statusCode, obj, headers = {}) => ({
  statusCode,
  headers: { "Content-Type": "application/json", ...headers },
  body: JSON.stringify(obj),
});

const clean = (v, max) => (typeof v === "string" ? v.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "").trim().slice(0, max) : "");
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const FORMATS = ["in-person", "virtual", "either"];
const bad = (error) => ({ ok: false, error });

/** Validates a submission: event feedback (default) or a speaker request. Returns { ok: true, value, honeypot } or { ok: false, error }. */
export function parseFeedback(raw) {
  let b;
  try { b = JSON.parse(raw ?? ""); } catch { return bad("Invalid request body."); }
  if (!b || typeof b !== "object") return bad("Invalid request body.");
  const type = b.type ?? "feedback";
  if (type !== "feedback" && type !== "speaker" && type !== "hello") return bad("Unknown form type.");
  const honeypot = clean(b.website, 200) !== "";
  const name = clean(b.name, 80);
  const email = clean(b.email, 120);
  if (email && !EMAIL.test(email)) return bad("That email address does not look right.");

  if (type === "hello") {
    const message = clean(b.message, 5000);
    if (!name) return bad("Please tell me your name.");
    if (!email) return bad("Please add an email so I can reply.");
    if (message.length < 5) return bad("Please write a little more (at least 5 characters).");
    if (message.length > 2000) return bad("The message is too long (2000 characters max).");
    return { ok: true, value: { type, name, email, message }, honeypot };
  }

  if (type === "speaker") {
    const topic = clean(b.topic, 120);
    const message = clean(b.message, 5000);
    if (!name) return bad("Please tell me your name.");
    if (!email) return bad("Please add an email so I can reach you.");
    if (topic.length < 3) return bad("Please add a talk topic.");
    if (message.length < 10) return bad("Please describe your talk in a few lines (at least 10 characters).");
    if (message.length > 2000) return bad("The description is too long (2000 characters max).");
    const value = { type, name, email, topic, message };
    if (b.format !== undefined && b.format !== "") {
      if (!FORMATS.includes(b.format)) return bad("Format must be in-person, virtual or either.");
      value.format = b.format;
    }
    const linkedin = clean(b.linkedin, 200);
    if (linkedin) value.linkedin = linkedin;
    return { ok: true, value, honeypot };
  }

  const message = clean(b.message, 5000);
  if (message.length < 5) return bad("Please write a little more (at least 5 characters).");
  if (message.length > 2000) return bad("Feedback is too long (2000 characters max).");
  const value = { type, message };
  if (b.rating !== undefined && b.rating !== null && b.rating !== "") {
    const rating = Number(b.rating);
    if (!Number.isInteger(rating) || rating < 1 || rating > 5) return bad("Rating must be 1 to 5.");
    value.rating = rating;
  }
  if (name) value.name = name;
  if (email) value.email = email;
  const event = clean(b.event, 120);
  if (event) value.event = event;
  const eventDetails = clean(b.eventDetails, 200);
  if (eventDetails) value.eventDetails = eventDetails;
  return { ok: true, value, honeypot };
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
