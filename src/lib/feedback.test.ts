import { describe, it, expect, vi } from "vitest";
import { submitFeedback } from "./feedback";

const url = "https://fb.example/";
const payload = { message: "Lovely site, thanks for sharing", rating: 5 };

describe("submitFeedback", () => {
  it("posts_json_and_resolves_on_success", async () => {
    const f = vi.fn(async () => new Response(JSON.stringify({ ok: true }), { status: 201 }));
    await expect(submitFeedback(url, payload, f as unknown as typeof fetch)).resolves.toBeUndefined();
    const [calledUrl, init] = f.mock.calls[0] as unknown as [string, RequestInit];
    expect(calledUrl).toBe(url);
    expect(init.method).toBe("POST");
    expect(JSON.parse(init.body as string)).toEqual(payload);
  });

  it("surfaces_the_server_validation_message", async () => {
    const f = vi.fn(async () => new Response(JSON.stringify({ error: "Please write a little more." }), { status: 400 }));
    await expect(submitFeedback(url, payload, f as unknown as typeof fetch)).rejects.toThrow("Please write a little more.");
  });

  it("uses_a_friendly_message_when_the_network_fails", async () => {
    const f = vi.fn(async () => { throw new TypeError("Failed to fetch"); });
    await expect(submitFeedback(url, payload, f as unknown as typeof fetch)).rejects.toThrow(/could not reach/i);
  });

  it("rejects_when_no_endpoint_is_configured", async () => {
    await expect(submitFeedback(undefined, payload)).rejects.toThrow(/not available/i);
  });
});
