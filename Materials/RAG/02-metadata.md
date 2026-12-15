# RAG lesson 2: document metadata

![Content and metadata diagram](02-metadata.svg)

[Open the metadata diagram](02-metadata.svg)

## What is metadata?

Metadata is information that **describes data**. In document preparation, the content is what a document says; its metadata describes the source or properties of that content.

For example:

```js
const document = {
  content: "Employees receive 20 days of annual leave per year.",
  metadata: {
    source: "leave-policy.txt",
    type: "text/plain",
  },
};
```

- `content` is the information we might search and provide to a model.
- `source` names the document the content came from.
- `type` describes the kind of source. `text/plain` is the media type for plain text.

This is an example document object; RAG tools can use different field names and formats.

## Why keep metadata?

Suppose a search finds this passage:

> Employees receive 20 days of annual leave per year.

The text provides the fact, but without source information we may not know which policy it came from. Metadata can help us trace a result to its source and show that source to the person reading the answer.

Depending on the source and application, metadata could include a filename, document ID, URL, title, page number, section, update date, or access permissions. Only record details that are actually known; don't invent page numbers or other attributes.

## What happens when we split content?

Later, when we split a document into chunks, we can carry source metadata with each chunk:

```text
Document: leave-policy.txt
    ├── Chunk 1: annual leave  + source: leave-policy.txt
    └── Chunk 2: sick leave    + source: leave-policy.txt
```

That way, a retrieved chunk can still be traced back to its document. Chunking and retrieval are separate stages; the current extraction exercise only reads a file and wraps its text with metadata.

## What did the terminal output mean?

Node displayed the extracted string using `\r\n` markers. These represent Windows-style line endings: `\r` is carriage return and `\n` is line feed. They are not extra policy sentences. The `+` signs are how the console displayed parts of a long string; they are not part of the original document.

Metadata helps with traceability, but a filename alone does not prove that content is correct or that an AI answer represents it accurately.

## Self-check

1. Which part of the example contains the policy text?
2. Why might each chunk keep the original filename?
3. Does a source name guarantee that a generated answer is correct?
