import { encode, decode } from "gpt-tokenizer";

const examples = [
  "Employees may carry forward five leave days.",
  "unbelievable",
  "Hello, world!",
];

for (const text of examples) {
  const words = text.trim().split(/\s+/);
  const tokenIds = encode(text);
  const decodedText = decode(tokenIds);

  console.log("\nText:", text);
  console.log("Word count:", words.length);
  console.log("Token IDs:", tokenIds);
  console.log("Token count:", tokenIds.length);
  console.log("Decoded text:", decodedText);
}