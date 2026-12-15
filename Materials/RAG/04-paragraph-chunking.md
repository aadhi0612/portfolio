# Paragraph-based chunking

![Line and paragraph chunking compared](04-paragraph-chunking.svg)

## The problem with splitting every line

Related information may span multiple lines. For example:

```text
Employees may carry forward up to 5 unused annual leave days.
This applies only when their manager approves the request.
```

If each line becomes its own chunk, the first chunk lacks the approval condition, while the second starts with an unclear “This.” If only one is later retrieved, the answer may miss important context. Chunking alone does not determine what a retriever will actually return.

## The paragraph approach

Separate independent paragraphs with a blank line, while keeping related sentences together. In the exercise, splitting on blank lines creates a single chunk containing both the rule and its condition.

```js
const paragraphs = document.content
  .split(/\r?\n\s*\r?\n/)
  .map((paragraph) => paragraph.trim())
  .filter((paragraph) => paragraph.length > 0);

const chunks = paragraphs.slice(1).map((paragraph, index) => ({
  content: paragraph,
  metadata: { ...document.metadata, chunkNumber: index + 1 },
}));
```

The regular expression matches a blank-line boundary and handles both Windows-style `\r\n` and Unix-style `\n` line endings, including whitespace on the blank line. `slice(1)` skips the sample's title; it is not a general rule for every document.

## Experiment result

The sample produced **five chunks**. Chunk 5 contains both the carry-forward rule and the manager-approval condition and retains the original source metadata. `\r\n` in the console display represents the line break inside the chunk.

## Trade-offs

Paragraphs can preserve related sentences, but they are not always ideal: one paragraph can be very long, document formatting can be inconsistent, and a rule and exception can still be in different paragraphs. Chunk quality should be evaluated against the source and the questions people ask.

**Not done yet:** this exercise only creates chunks in memory. It does not index, search or send them to a model.
