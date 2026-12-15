import { readFile, writeFile } from "node:fs/promises";
import { encode } from "gpt-tokenizer";

const fileUrl = new URL("./leave-policy.txt", import.meta.url);
const outputUrl = new URL("./chunks.json", import.meta.url);

async function main() {
    const text = await readFile(fileUrl, "utf8");

    const document = {
        content: text,
        metadata: {
            source: "leave-policy.txt",
            type: "text/plain",
        },
    };

    const paragraphs = document.content
    .split(/\r?\n\s*\r?\n/)
    .map((paragraph) => paragraph.trim())
    .filter((paragraph) => paragraph.length > 0);

    const maxTokens = 30;
    const chunks = [];
    let currentParagraphs = [];

    function saveChunk(chunkParagraphs) {
        if (chunkParagraphs.length === 0) return;

        const content = chunkParagraphs.join("\n\n");
        const tokenCount = encode(content).length;

        chunks.push({
            content,
            metadata: {
            ...document.metadata,
            chunkNumber: chunks.length + 1,
            tokenCount,
            exceedsLimit: tokenCount > maxTokens,
            },
        });
    }

    for (const paragraph of paragraphs.slice(1)) {
        const candidate = [...currentParagraphs, paragraph];
        const candidateText = candidate.join("\n\n");
        const candidateTokens = encode(candidateText).length;

        if (candidateTokens > maxTokens && currentParagraphs.length > 0) {
            saveChunk(currentParagraphs);
            currentParagraphs = [paragraph];
        } else {
            currentParagraphs = candidate;
        }
    }

    saveChunk(currentParagraphs);

    console.log("Chunks:");
    console.log(chunks);
    const json = JSON.stringify(chunks, null, 2);

    await writeFile(outputUrl, json, "utf8");

    console.log("Saved chunks to:", outputUrl.pathname);
}

main().catch((error) => {
  console.error("Could not read the document:", error.message);
});