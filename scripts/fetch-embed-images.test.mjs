import { describe, it, expect } from "vitest";
import { imageUrls, repostInfo } from "./fetch-embed-images.mjs";

describe("embed parsing", () => {
  it("keeps the largest variant per photo and skips avatars", () => {
    const html = `<img src="https://media.licdn.com/dms/image/v2/AAA/feedshare-shrink_800/B56x/0/111?e=1&amp;t=a">
      <img src="https://media.licdn.com/dms/image/v2/AAA/feedshare-shrink_1280/B56x/0/111?e=1&amp;t=b">
      <img src="https://media.licdn.com/dms/image/v2/BBB/profile-displayphoto-shrink_400_400/profile-displayphoto-shrink_400_400/0/9?e=1">`;
    const urls = imageUrls(html);
    expect(urls).toHaveLength(1);
    expect(urls[0]).toContain("feedshare-shrink_1280");
    expect(urls[0]).toContain("&t=b");
  });
  it("extracts repost commentary and author", () => {
    const html = `<p>Aadhityaa SB reposted this</p><span>Janhavi Bhende</span><span>1w</span>
      <p class="x" data-test-id="main-feed-activity-embed-card__commentary">Hiring <strong>now</strong><br>Apply</p>`;
    const r = repostInfo(html);
    expect(r.text).toBe("Hiring now\nApply");
    expect(r.author).toBe("Janhavi Bhende");
  });
});
