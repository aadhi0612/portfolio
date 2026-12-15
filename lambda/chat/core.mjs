import { parseChatBody, corsHeaders, buildSystemPrompt } from "./logic.mjs";

const OPENROUTER_URL = "https://openrouter.ai/api/v1/chat/completions";
const json = (statusCode, obj, headers = {}) => ({
  statusCode,
  headers: { "Content-Type": "application/json", ...headers },
  body: JSON.stringify(obj),
});

/**
 * Pure request handler. deps: { getKey, fetchFn, data, limiter, allowedOrigins }.
 * Returns { statusCode, headers, body } where body is a string or an async iterable of chunks.
 */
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
  const parsed = parseChatBody(raw);
  if (!parsed.ok) return json(parsed.status, { error: parsed.error }, cors);

  if (!deps.limiter(ip)) return json(429, { error: "Too many requests. Please slow down." }, cors);

  let key;
  try {
    key = await deps.getKey();
  } catch (err) {
    console.error("Secret lookup failed:", err?.name);
    return json(502, { error: "Could not get an AI response." }, cors);
  }

  try {
    const upstream = await deps.fetchFn(OPENROUTER_URL, {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        model: "openrouter/free",
        stream: true,
        messages: [
          { role: "system", content: buildSystemPrompt(deps.data) },
          ...parsed.history,
          { role: "user", content: parsed.question },
        ],
      }),
    });
    if (!upstream.ok || !upstream.body) {
      console.error("OpenRouter returned status:", upstream.status);
      return json(502, { error: "The AI service request failed." }, cors);
    }
    return {
      statusCode: 200,
      headers: { "Content-Type": "text/event-stream; charset=utf-8", "Cache-Control": "no-cache", ...cors },
      body: upstream.body,
    };
  } catch (err) {
    console.error("AI request failed:", err?.name);
    return json(502, { error: "Could not get an AI response." }, cors);
  }
}
