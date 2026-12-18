import { describe, it, expect } from "vitest";
import { projects, events, posts } from "./data";
import original from "./__fixtures__/original.json";

describe("content files", () => {
  it("content_matches_original_data", () => {
    expect(projects).toEqual(original.projects);
    expect(events).toEqual(original.events);
  });

  it("ids_unique", () => {
    for (const list of [projects, events]) {
      const ids = list.map((x) => x.id);
      expect(new Set(ids).size).toBe(ids.length);
    }
  });

  it("every_image_name_has_extension", () => {
    for (const item of [...projects, ...events]) {
      for (const img of item.images) expect(img).toMatch(/\.[a-z0-9]+$/i);
    }
  });
});

describe("posts", () => {
  it("are_sorted_newest_first", () => {
    const dates = posts.map((p) => p.date);
    expect(dates).toEqual([...dates].sort().reverse());
  });
  it("have_unique_ids", () => {
    expect(new Set(posts.map((p) => p.id)).size).toBe(posts.length);
  });
  it("every_post_photo_exists_on_disk", () => {
    const files = new Set(Object.keys(import.meta.glob("/public/images/**/*")));
    for (const p of posts) for (const img of p.images) expect(files.has(`/public/images/${img}`), img).toBe(true);
  });
  it("includes_the_latest_2026_events", () => {
    expect(posts.length).toBeGreaterThan(200);
    expect(posts[0].date.startsWith("2026")).toBe(true);
  });
});
