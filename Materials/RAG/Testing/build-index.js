import { readFile, writeFile } from "node:fs/promises";

const chunksUrl = new URL("./chunks.json", import.meta.url);
const indexUrl = new URL("./keyword-index.json", import.meta.url);

async function main() {
  const json = await readFile(chunksUrl, "utf8");
  const chunks = JSON.parse(json);

  const index = {};

  for (const chunk of chunks) {
    const chunkNumber = chunk.metadata.chunkNumber;

    const words = chunk.content
      .toLowerCase()
      .match(/[a-z0-9]+/g) ?? [];

    for (const word of new Set(words)) {
      if (!index[word]) {
        index[word] = [];
      }

      index[word].push(chunkNumber);
    }
  }

  const indexJson = JSON.stringify(index, null, 2);

  await writeFile(indexUrl, indexJson, "utf8");

  console.log("Keyword index saved.");

  console.log("Index entries:");
  console.log(index);
}

main().catch((error) => {
  console.error("Could not build the index:", error.message);
});