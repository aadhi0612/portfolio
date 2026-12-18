import { readdirSync, readFileSync, writeFileSync, existsSync, mkdirSync } from "node:fs";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const KINDS = ["events", "projects"];

function readKind(root, kind) {
  const dir = join(root, "src/content", kind);
  if (!existsSync(dir)) return [];
  const entries = readdirSync(dir)
    .filter((f) => f.endsWith(".json"))
    .sort()
    .map((file) => {
      let data;
      try {
        data = JSON.parse(readFileSync(join(dir, file), "utf8"));
      } catch (err) {
        throw new Error(`Invalid JSON in ${kind}/${file}: ${err.message}`);
      }
      return { file, data };
    });

  const seen = new Set();
  for (const { file, data } of entries) {
    if (seen.has(data.id)) throw new Error(`Duplicate id "${data.id}" in ${kind}/${file}`);
    seen.add(data.id);
  }

  return entries
    .sort((a, b) => (a.data.order ?? 0) - (b.data.order ?? 0) || a.file.localeCompare(b.file))
    .map(({ data }) => {
      const { order, ...rest } = data;
      return rest;
    });
}

/** Merges src/content/{events,projects}/*.json into ordered arrays. */
export function buildContent(root) {
  const [events, projects] = KINDS.map((k) => readKind(root, k));
  const posts = readKind(root, "posts").sort((a, b) => String(b.date).localeCompare(String(a.date)));
  return { events, projects, posts };
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const root = resolve(fileURLToPath(import.meta.url), "../..");
  const { events, projects, posts } = buildContent(root);
  mkdirSync(join(root, "src/content"), { recursive: true });
  writeFileSync(join(root, "src/content/events.generated.json"), JSON.stringify(events, null, 2));
  writeFileSync(join(root, "src/content/projects.generated.json"), JSON.stringify(projects, null, 2));
  writeFileSync(join(root, "src/content/posts.generated.json"), JSON.stringify(posts));
  console.log(`content: ${events.length} events, ${projects.length} projects, ${posts.length} posts`);
}
