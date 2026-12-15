import { describe, it, expect } from "vitest";
import { handleRequest } from "./core.mjs";
import { createRateLimiter } from "./logic.mjs";

const ORIGIN = "https://main.abc.amplifyapp.com";
const mkEvent = (over = {}) => ({
  rawPath: "/",
  headers: { origin: ORIGIN },
  body: JSON.stringify({ question: "hi" }),
  isBase64Encoded: false,
  requestContext: { http: { method: "POST", sourceIp: "9.9.9.9" } },
  ...over,
});
const sse = () => new Response("data: hello\n\n").body;
const mkDeps = (over = {}) => ({
  getKey: async () => "sk-or-SECRET-VALUE",
  fetchFn: async () => ({ ok: true, status: 200, body: sse() }),
  data: { profile: { name: "A" } },
  limiter: createRateLimiter({ limit: 10, windowMs: 60_000 }),
  allowedOrigins: [ORIGIN],
  ...over,
});

describe("handleRequest", () => {
  it("health_returns_ok", async () => {
    const r = await handleRequest(mkEvent({ rawPath: "/health", requestContext: { http: { method: "GET", sourceIp: "1.1.1.1" } } }), mkDeps());
    expect(r.statusCode).toBe(200);
    expect(JSON.parse(r.body)).toEqual({ status: "ok" });
  });

  it("preflight_returns_204_with_cors_for_allowed_origin", async () => {
    const r = await handleRequest(mkEvent({ requestContext: { http: { method: "OPTIONS", sourceIp: "1.1.1.1" } } }), mkDeps());
    expect(r.statusCode).toBe(204);
    expect(r.headers["Access-Control-Allow-Origin"]).toBe(ORIGIN);
  });

  it("disallowed_origin_gets_403_and_no_cors_header", async () => {
    const r = await handleRequest(mkEvent({ headers: { origin: "https://evil.example" } }), mkDeps());
    expect(r.statusCode).toBe(403);
    expect(r.headers["Access-Control-Allow-Origin"]).toBeUndefined();
  });

  it("bad_body_returns_400_without_calling_model", async () => {
    let called = false;
    const r = await handleRequest(mkEvent({ body: "not json" }), mkDeps({ fetchFn: async () => { called = true; } }));
    expect(r.statusCode).toBe(400);
    expect(called).toBe(false);
  });

  it("decodes_base64_body", async () => {
    const body = Buffer.from(JSON.stringify({ question: "hi" })).toString("base64");
    const r = await handleRequest(mkEvent({ body, isBase64Encoded: true }), mkDeps());
    expect(r.statusCode).toBe(200);
  });

  it("rate_limited_returns_429", async () => {
    const deps = mkDeps({ limiter: createRateLimiter({ limit: 1, windowMs: 60_000 }) });
    expect((await handleRequest(mkEvent(), deps)).statusCode).toBe(200);
    expect((await handleRequest(mkEvent(), deps)).statusCode).toBe(429);
  });

  it("secret_failure_returns_generic_502_without_leaking", async () => {
    const r = await handleRequest(mkEvent(), mkDeps({ getKey: async () => { throw new Error("AccessDenied arn:aws:secretsmanager:secret"); } }));
    expect(r.statusCode).toBe(502);
    expect(r.body).not.toMatch(/arn:|AccessDenied|sk-or/);
  });

  it("upstream_failure_returns_generic_502", async () => {
    const r = await handleRequest(mkEvent(), mkDeps({ fetchFn: async () => ({ ok: false, status: 500, body: null }) }));
    expect(r.statusCode).toBe(502);
    expect(JSON.parse(r.body).error).toBe("The AI service request failed.");
  });

  it("success_streams_upstream_body_with_sse_headers_and_sends_bearer_key", async () => {
    let seen;
    const r = await handleRequest(mkEvent(), mkDeps({ fetchFn: async (url, init) => { seen = { url, init }; return { ok: true, status: 200, body: sse() }; } }));
    expect(r.statusCode).toBe(200);
    expect(r.headers["Content-Type"]).toMatch(/text\/event-stream/);
    expect(seen.init.headers.Authorization).toBe("Bearer sk-or-SECRET-VALUE");
    const sent = JSON.parse(seen.init.body);
    expect(sent.stream).toBe(true);
    expect(sent.messages.at(-1)).toEqual({ role: "user", content: "hi" });
    let text = "";
    for await (const chunk of r.body) text += Buffer.from(chunk).toString();
    expect(text).toContain("data: hello");
  });

  it("unknown_route_returns_404", async () => {
    const r = await handleRequest(mkEvent({ rawPath: "/nope", requestContext: { http: { method: "GET", sourceIp: "1.1.1.1" } } }), mkDeps());
    expect(r.statusCode).toBe(404);
  });
});
