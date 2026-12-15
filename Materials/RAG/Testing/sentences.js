import { encode } from "gpt-tokenizer";

const paragraph =
  "Employees may carry forward up to 5 unused annual leave days. " +
  "This applies only when their manager approves the request.";

const maxTokens = 15;

const segmenter = new Intl.Segmenter("en", {
  granularity: "sentence",
});

const sentences = [...segmenter.segment(paragraph)]
  .map((item) => item.segment.trim())
  .filter((sentence) => sentence.length > 0);

console.log("Paragraph tokens:", encode(paragraph).length);

for (const [index, sentence] of sentences.entries()) {
    console.log(`\nSentence ${index + 1}:`, sentence);
    const tokenCount = encode(sentence).length;

    console.log("Tokens:", tokenCount);
    console.log("Fits target:", tokenCount <= maxTokens);
}

console.log("Paragraph fits target:", encode(paragraph).length <= maxTokens);

const parent = {
  id: "policy-1",
  content: paragraph,
};

const children = sentences.map((sentence, index) => ({
  id: `policy-1-${index + 1}`,
  parentId: parent.id,
  content: sentence,
  tokenCount: encode(sentence).length,
}));

console.log("\nParent:");
console.log(parent);

console.log("\nChildren:");
console.log(children);

const parents = [parent];

// Pretend a search selected the second child.
const selectedChild = children[1];

const matchingParent = parents.find(
  (item) => item.id === selectedChild.parentId
);

console.log("\nSelected child:");
console.log(selectedChild.content);

console.log("\nMatching parent:");
if (matchingParent) {
  console.log(matchingParent.content);
} else {
  console.log("Parent not found.");
}