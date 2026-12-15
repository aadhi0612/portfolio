import { encode, decode } from "gpt-tokenizer";

const text = "unbelievable unbelievable unbelievable";

const tokenIds = encode(text);

const chunkSize = 3;
const overlap = 1;
const step = chunkSize - overlap;

const chunks = [];

for (let start = 0; start < tokenIds.length; start += step) {
  const chunkIds = tokenIds.slice(start, start + chunkSize);

  chunks.push({
    tokenIds: chunkIds,
    tokenCount: chunkIds.length,
    text: decode(chunkIds),
  });

  if (start + chunkSize >= tokenIds.length) {
    break;
  }
}

console.log("Original text:", text);
console.log("Total tokens:", tokenIds.length);
console.log("Token-based chunks:", chunks);