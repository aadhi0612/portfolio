# Keyword indexing: an inverted index

![Building a keyword index](11-keyword-index.svg)

[Open the full-size diagram](11-keyword-index.svg)

## Why build an index?

One way to find a word is to check every stored chunk when a question arrives: a **linear scan**. For a small collection this can be perfectly adequate. Another approach is to prepare a lookup structure in advance: an **index**.

An inverted index maps each term to the identifiers of the chunks containing it:

```text
Chunk 1: red apple
Chunk 2: green apple

Index:
  red   → [1]
  green → [2]
  apple → [1, 2]
```

The original chunks map an identifier to content. The inverted index maps a term to chunk identifiers. The index complements the original content; it does not replace it.

## Our practical index

`Testing/build-index.js` reads `chunks.json`, creates an in-memory JavaScript object, then writes `keyword-index.json`:

1. Visit each chunk and get its chunk number.
2. Lowercase its content and extract simple words and numbers.
3. Use `new Set(words)` to process each distinct word only once per chunk.
4. Create a list for a new term, then add the current chunk number.
5. Convert the completed index to JSON and save it.

Examples from the test:

```text
sick    → [1]
manager → [3]
annual  → [1, 2, 3]
```

`annual → [1, 2, 3]` means the term appears in those three chunks. A numeric term such as `20 → [1]` is an indexed term; `1` is the chunk reference. Duplicate occurrences within a chunk are recorded once in this particular index.

## Nested loops

The **outer loop** visits one chunk at a time. The **inner loop** visits each unique word within that chunk. If a word already has a list, the current chunk reference is appended; otherwise, an empty list is created first.

## Files and updates

```text
chunks.json         → chunk content and metadata
keyword-index.json  → terms and chunk references
```

If the source changes and chunks are regenerated, rebuild the index so the two files agree. Re-running this practice index writer replaces its existing output. Our chunk numbers are only unique within the single sample source; multiple documents need identifiers unique across the collection.

## Limits

The sample extractor handles simple English letters and numbers. It does not provide robust tokenization for every language. A keyword index matches normalized terms; it does not inherently know that different words can have similar meanings. We have built and saved this index; using it to retrieve and rank results is the next topic.
