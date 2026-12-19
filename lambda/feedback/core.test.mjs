import { describe, it, expect, vi } from "vitest";
import { handleRequest } from "./core.mjs";

const ORIGIN = "https://withaadhi.com";
const mk = (over = {}) => ({
  allowedOrigins: [ORIGIN],
  limiter: () => true,
  save: vi.fn(async () => {}),
  now: () => new Date("2026-12-18T10:00:00Z"),
  newId: () => "id-1",
  ...over,
});
const post = (body, headers = { origin: ORIGIN }) => ({
  requestContext: { http: { method: "POST", sourceIp: "1.2.3.4" } },
  rawPath: "/",
  headers,
  body: typeof body === "string" ? body : JSON.stringify(body),
});
const good = { message: "Great portfolio, loved the projects page!", rating: 5, name: "Sam", email: "sam@example.com" };

describe("feedback handleRequest", () => {
  it("health_returns_ok", async () => {
    const r = await handleRequest({ requestContext: { http: { method: "GET" } }, rawPath: "/health", headers: {} }, mk());
    expect(r.statusCode).toBe(200);
  });

  it("rejects_disallowed_origin_without_saving", async () => {
    const d = mk();
    const r = await handleRequest(post(good, { origin: "https://evil.example" }), d);
    expect(r.statusCode).toBe(403);
    expect(d.save).not.toHaveBeenCalled();
  });

  it("answers_preflight_with_cors", async () => {
    const r = await handleRequest({ requestContext: { http: { method: "OPTIONS" } }, rawPath: "/", headers: { origin: ORIGIN } }, mk());
    expect(r.statusCode).toBe(204);
    expect(r.headers["Access-Control-Allow-Origin"]).toBe(ORIGIN);
  });

  it("saves_valid_feedback_and_returns_201", async () => {
    const d = mk();
    const r = await handleRequest(post(good), d);
    expect(r.statusCode).toBe(201);
    expect(d.save).toHaveBeenCalledWith({
      id: "id-1", type: "feedback", createdAt: "2026-12-18T10:00:00.000Z", message: good.message, rating: 5, name: "Sam", email: "sam@example.com",
    });
  });

  it("accepts_message_only", async () => {
    const d = mk();
    const r = await handleRequest(post({ message: "Nice work, keep it up." }), d);
    expect(r.statusCode).toBe(201);
    expect(d.save.mock.calls[0][0]).toMatchObject({ message: "Nice work, keep it up." });
  });

  it("rejects_short_message", async () => {
    const d = mk();
    expect((await handleRequest(post({ message: "hi" }), d)).statusCode).toBe(400);
    expect(d.save).not.toHaveBeenCalled();
  });

  it("rejects_message_over_2000_chars", async () => {
    expect((await handleRequest(post({ message: "x".repeat(2001) }), mk())).statusCode).toBe(400);
  });

  it("rejects_rating_outside_1_to_5", async () => {
    expect((await handleRequest(post({ ...good, rating: 6 }), mk())).statusCode).toBe(400);
    expect((await handleRequest(post({ ...good, rating: 0 }), mk())).statusCode).toBe(400);
  });

  it("rejects_invalid_email", async () => {
    expect((await handleRequest(post({ ...good, email: "not-an-email" }), mk())).statusCode).toBe(400);
  });

  it("rejects_invalid_json", async () => {
    expect((await handleRequest(post("{ nope"), mk())).statusCode).toBe(400);
  });

  it("pretends_success_but_drops_honeypot_submissions", async () => {
    const d = mk();
    const r = await handleRequest(post({ ...good, website: "http://spam.example" }), d);
    expect(r.statusCode).toBe(201);
    expect(d.save).not.toHaveBeenCalled();
  });

  it("returns_429_when_rate_limited", async () => {
    const d = mk({ limiter: () => false });
    expect((await handleRequest(post(good), d)).statusCode).toBe(429);
    expect(d.save).not.toHaveBeenCalled();
  });

  it("returns_generic_500_when_save_fails", async () => {
    const d = mk({ save: vi.fn(async () => { throw new Error("ddb secret detail"); }) });
    const r = await handleRequest(post(good), d);
    expect(r.statusCode).toBe(500);
    expect(r.body).not.toContain("ddb secret detail");
  });

  it("trims_and_strips_control_characters", async () => {
    const d = mk();
    await handleRequest(post({ message: "  hello\u0000 there friend  ", name: " A\u0007B " }), d);
    expect(d.save.mock.calls[0][0]).toMatchObject({ message: "hello there friend", name: "AB" });
  });
  it("saves_event_feedback_with_the_event_name_and_type", async () => {
    const d = mk();
    const r = await handleRequest(post({ ...good, event: "AWS UG Puducherry" }), d);
    expect(r.statusCode).toBe(201);
    expect(d.save).toHaveBeenCalledWith(expect.objectContaining({ type: "feedback", event: "AWS UG Puducherry" }));
  });

  const speaker = { type: "speaker", name: "Priya", email: "priya@example.com", topic: "Agentic AI on AWS", message: "A 30 minute demo of a multi-agent runtime with guardrails.", format: "virtual", linkedin: "https://linkedin.com/in/priya" };

  it("saves_a_speaker_request", async () => {
    const d = mk();
    const r = await handleRequest(post(speaker), d);
    expect(r.statusCode).toBe(201);
    expect(d.save).toHaveBeenCalledWith(expect.objectContaining({ type: "speaker", name: "Priya", email: "priya@example.com", topic: "Agentic AI on AWS", format: "virtual" }));
  });

  it("speaker_request_needs_name_email_and_topic", async () => {
    for (const bad of [{ ...speaker, name: "" }, { ...speaker, email: "" }, { ...speaker, topic: "" }, { ...speaker, email: "nope" }, { ...speaker, format: "hologram" }]) {
      const d = mk();
      const r = await handleRequest(post(bad), d);
      expect(r.statusCode).toBe(400);
      expect(d.save).not.toHaveBeenCalled();
    }
  });

  it("speaker_honeypot_is_not_saved", async () => {
    const d = mk();
    const r = await handleRequest(post({ ...speaker, website: "http://spam" }), d);
    expect(r.statusCode).toBe(201);
    expect(d.save).not.toHaveBeenCalled();
  });

  it("rejects_unknown_type", async () => {
    const d = mk();
    expect((await handleRequest(post({ ...good, type: "admin" }), d)).statusCode).toBe(400);
  });

  it("saves_event_details_with_feedback", async () => {
    const d = mk();
    const r = await handleRequest(post({ ...good, event: "Community Day", eventDetails: "27 Jul 2026, Chennai, in person" }), d);
    expect(r.statusCode).toBe(201);
    expect(d.save).toHaveBeenCalledWith(expect.objectContaining({ event: "Community Day", eventDetails: "27 Jul 2026, Chennai, in person" }));
  });

  it("saves_a_hello_message_needing_name_and_email", async () => {
    const d = mk();
    const hello = { type: "hello", name: "Sam", email: "sam@example.com", message: "Loved your talk, can we chat?" };
    expect((await handleRequest(post(hello), d)).statusCode).toBe(201);
    expect(d.save).toHaveBeenCalledWith(expect.objectContaining({ type: "hello", name: "Sam", email: "sam@example.com" }));
    const d2 = mk();
    expect((await handleRequest(post({ ...hello, email: "" }), d2)).statusCode).toBe(400);
    expect(d2.save).not.toHaveBeenCalled();
  });
});
