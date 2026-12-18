import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { mkdtempSync, mkdirSync, writeFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { buildContent } from "./build-content.mjs";

let root;
const put = (kind, file, body) => {
  const dir = join(root, "src/content", kind);
  mkdirSync(dir, { recursive: true });
  writeFileSync(join(dir, file), typeof body === "string" ? body : JSON.stringify(body));
};

beforeEach(() => {
  root = mkdtempSync(join(tmpdir(), "content-"));
});
afterEach(() => rmSync(root, { recursive: true, force: true }));

describe("buildContent", () => {
  it("orders by order field then filename", () => {
    put("events", "b.json", { id: "b", order: 1 });
    put("events", "a.json", { id: "a", order: 1 });
    put("events", "z.json", { id: "z", order: 0 });
    expect(buildContent(root).events.map((e) => e.id)).toEqual(["z", "a", "b"]);
  });

  it("strips the order field", () => {
    put("projects", "p.json", { id: "p", order: 3, title: "T" });
    expect(buildContent(root).projects).toEqual([{ id: "p", title: "T" }]);
  });

  it("throws naming the file on invalid JSON", () => {
    put("events", "broken.json", "{ nope");
    expect(() => buildContent(root)).toThrow(/broken\.json/);
  });

  it("throws on duplicate id", () => {
    put("events", "one.json", { id: "dup", order: 0 });
    put("events", "two.json", { id: "dup", order: 1 });
    expect(() => buildContent(root)).toThrow(/duplicate.*dup/i);
  });

  it("returns empty arrays when dirs are empty or missing", () => {
    expect(buildContent(root)).toEqual({ events: [], projects: [], posts: [] });
  });

  it("returns posts sorted newest first by date", () => {
    put("posts", "a.json", { id: "a", date: "2023-01-05T10:00:00Z" });
    put("posts", "b.json", { id: "b", date: "2026-09-12T17:41:34Z" });
    put("posts", "c.json", { id: "c", date: "2024-04-29T08:43:00Z" });
    expect(buildContent(root).posts.map((p) => p.id)).toEqual(["b", "c", "a"]);
  });

  it("returns empty posts when the posts dir is missing", () => {
    expect(buildContent(root).posts).toEqual([]);
  });
});
