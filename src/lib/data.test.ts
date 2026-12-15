import { describe, it, expect } from "vitest";
import { projects, events } from "./data";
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
