const text =
  "Employees may carry forward five leave days with manager approval.";

const words = text.split(/\s+/);

const chunkSize = 8;
const overlap = 2;
const step = chunkSize - overlap;

const chunks = [];

for (let start = 0; start < words.length; start += step) {
  const chunkWords = words.slice(start, start + chunkSize);
  chunks.push(chunkWords.join(" "));

  if (start + chunkSize >= words.length) {
    break;
  }
}

console.log("Words:", words);
console.log("Chunks:", chunks);