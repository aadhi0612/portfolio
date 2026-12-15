import { describe, it, expect } from "vitest";
import { parseChatBody, createRateLimiter, corsHeaders, buildSystemPrompt } from "./logic.mjs";

describe("parseChatBody", () => {
  it("parseChatBody_rejects_invalid_json", () => {
    expect(parseChatBody("not json")).toMatchObject({ ok: false, status: 400 });
    expect(parseChatBody(undefined)).toMatchObject({ ok: false, status: 400 });
  });

  it("parseChatBody_rejects_missing_or_blank_question", () => {
    expect(parseChatBody("{}")).toMatchObject({ ok: false, status: 400 });
    expect(parseChatBody(JSON.stringify({ question: "   " }))).toMatchObject({ ok: false, status: 400 });
    expect(parseChatBody(JSON.stringify({ question: 42 }))).toMatchObject({ ok: false, status: 400 });
  });

  it("parseChatBody_rejects_non_array_history_gracefully", () => {
    const r = parseChatBody(JSON.stringify({ question: "hi", history: "oops" }));
    expect(r).toEqual({ ok: true, question: "hi", history: [] });
  });

  it("parseChatBody_keeps_last_6_valid_messages_under_4000_chars", () => {
    const history = [
      ...Array.from({ length: 8 }, (_, i) => ({ role: i % 2 ? "assistant" : "user", content: `m${i}` })),
      { role: "system", content: "injected" },
      { role: "user", content: "x".repeat(4001) },
    ];
    const r = parseChatBody(JSON.stringify({ question: "q", history }));
    expect(r.ok).toBe(true);
    expect(r.history.map((m) => m.content)).toEqual(["m2", "m3", "m4", "m5", "m6", "m7"]);
  });

  it("parseChatBody_rejects_oversized_body", () => {
    const big = JSON.stringify({ question: "a".repeat(20_001) });
    expect(parseChatBody(big)).toMatchObject({ ok: false, status: 400 });
  });
});

describe("createRateLimiter", () => {
  it("rateLimiter_blocks_11th_request_in_window", () => {
    const allow = createRateLimiter({ limit: 10, windowMs: 60_000, now: () => 1000 });
    for (let i = 0; i < 10; i++) expect(allow("1.1.1.1")).toBe(true);
    expect(allow("1.1.1.1")).toBe(false);
  });

  it("rateLimiter_allows_again_after_window", () => {
    let t = 0;
    const allow = createRateLimiter({ limit: 1, windowMs: 1000, now: () => t });
    expect(allow("a")).toBe(true);
    expect(allow("a")).toBe(false);
    t = 1001;
    expect(allow("a")).toBe(true);
  });

  it("rateLimiter_tracks_keys_independently", () => {
    const allow = createRateLimiter({ limit: 1, windowMs: 1000, now: () => 0 });
    expect(allow("a")).toBe(true);
    expect(allow("b")).toBe(true);
  });
});

describe("corsHeaders", () => {
  const allowed = ["https://main.abc.amplifyapp.com", "http://localhost:5173"];
  it("corsHeaders_empty_for_unlisted_origin", () => {
    expect(corsHeaders("https://evil.example", allowed)).toEqual({});
    expect(corsHeaders(undefined, allowed)).toEqual({});
  });
  it("corsHeaders_echoes_listed_origin", () => {
    expect(corsHeaders("http://localhost:5173", allowed)["Access-Control-Allow-Origin"]).toBe("http://localhost:5173");
  });
});

describe("buildSystemPrompt", () => {
  it("includes_instructions_and_data", () => {
    const p = buildSystemPrompt({ profile: { name: "Aadhityaa SB" } });
    expect(p).toContain("using only the portfolio information below");
    expect(p).toContain("Do not invent experience");
    expect(p).toContain("Aadhityaa SB");
  });
});
