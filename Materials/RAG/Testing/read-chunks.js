import { readFile } from "node:fs/promises";

const chunksUrl = new URL("./chunks.json", import.meta.url);

async function main() {
  const json = await readFile(chunksUrl, "utf8");
  const chunks = JSON.parse(json);

  console.log("Number of saved chunks:", chunks.length);

  for (const chunk of chunks) {
    console.log(`\nChunk ${chunk.metadata.chunkNumber}:`);
    console.log("Source:", chunk.metadata.source);
    console.log("Tokens:", chunk.metadata.tokenCount);
    console.log("Content:", chunk.content);
  }
}

main().catch((error) => {
  console.error("Could not read the chunks:", error.message);
});