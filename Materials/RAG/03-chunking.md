# RAG lesson 3: chunking

![A document split into searchable chunks](03-chunking.svg)

[Open the full-size chunking diagram](03-chunking.svg)

## What is chunking?

Chunking splits extracted content into smaller pieces called **chunks**. A retrieval system can search these pieces and supply selected content to a model. Useful chunks should retain enough related information to make sense on their own.

For example, a long employee handbook may contain information about leave, expenses and remote work. When a user asks about sick leave, retrieving the relevant passage can be more useful than sending the entire handbook.

## Our first experiment: split by line

In the sample text file, each policy statement is on a separate line. We extracted the file, stored it in a document object, and then created one chunk per non-empty policy line:

```js
const lines = document.content
  .split("\n")
  .map((line) => line.trim())
  .filter((line) => line.length > 0);

const chunks = lines.slice(1).map((line, index) => ({
  content: line,
  metadata: {
    ...document.metadata,
    chunkNumber: index + 1,
  },
}));
```

1. `split("\n")` creates an array of lines.
2. `trim()` removes whitespace around each line, including the `\r` from Windows-style line endings.
3. `filter(...)` removes empty lines.
4. `slice(1)` skips the first non-empty line, which is the title in **this specific sample**.
5. `map(...)` creates a chunk for each remaining line.
6. `...document.metadata` copies the existing metadata into the chunk; `chunkNumber` adds its position.

## Example output

```js
{
  content: "Employees receive 20 days of annual leave per year.",
  metadata: {
    source: "leave-policy.txt",
    type: "text/plain",
    chunkNumber: 1,
  },
}
```

The experiment produces four chunks. Each has the policy text, source filename, content type and chunk number. Keeping the source helps trace a retrieved chunk back to the document; the number identifies its position **within this document**.

## Why chunk size and boundaries matter

- A chunk that is **too small** may leave out context needed to understand it.
- A chunk that is **too large** may mix unrelated topics and use more of the model's available input.
- A boundary can separate information that belongs together, such as a rule and its exception.

There is no single chunk size that works for every source and question. Later we can explore paragraph, section, token-based and overlapping chunks and compare their results.

## Limits of this exercise

Line splitting is useful here because the sample was written with one complete statement per line. Real documents can have headings, wrapped lines, tables, paragraphs and exceptions that cross line boundaries. Skipping the first line is also just an assumption about this particular file—it is not a general chunking rule.

At this stage the chunks are objects in memory. We have **not** yet built an index, searched the chunks, generated embeddings, or sent selected chunks to a model.

## Self-check

1. Why might a rule and its exception need to stay together?
2. What source information does each sample chunk retain?
3. Why might `slice(1)` remove useful content in a different document?
