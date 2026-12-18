import { describe, it, expect } from "vitest";
import { cleanText, parseCsv, kindOf, titleOf, mediaMinute } from "./import-archive.mjs";

describe("cleanText", () => {
  it("strips per-line quote wrappers and collapses blank lines", () => {
    expect(cleanText('"Hello"\n""\n""\n"World"')).toBe("Hello\n\nWorld");
  });
});

describe("title normalisation", () => {
  it("folds styled unicode letters to plain text", () => {
    expect(titleOf("𝐖𝐞’𝐫𝐞 𝐇𝐢𝐫𝐢𝐧𝐠 EY")).toBe("We’re Hiring EY");
  });
});

describe("import-archive helpers", () => {
  it("parses quoted multiline CSV fields", () => {
    expect(parseCsv('a,b\n1,"x, ""y""\nz"\n')).toEqual([{ a: "1", b: 'x, "y"\nz' }]);
  });
  it("classifies events vs plain posts", () => {
    expect(kindOf("AWS Summit Bangalore today")).toBe("event");
    expect(kindOf("Happy new year!")).toBe("post");
  });
  it("builds a short clean title from the first line", () => {
    expect(titleOf('☁️ AWS Kickstart 2026 | First Step\n\nmore')).toBe("AWS Kickstart 2026 | First Step");
  });
  it("converts a media description to a minute key", () => {
    expect(mediaMinute("You uploaded a feed photo on April 29, 2024 at 8:43 PM (GMT)")).toBe("2024-04-29 20:43");
    expect(mediaMinute("You uploaded a feed photo on July 11, 2026 at 12:05 AM (GMT)")).toBe("2026-07-11 00:05");
  });
});
