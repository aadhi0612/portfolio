# Grouping paragraphs within a token target

![Grouping paragraphs into chunks](08-paragraph-token-budget.svg)

[Open the full-size diagram](08-paragraph-token-budget.svg)

## Goal

Keep whole paragraphs together while grouping them into chunks whose token count aims to stay under a target. This combines a structural boundary (paragraphs) with a token measurement. It does not guarantee meaningful chunks for every document.

## Three important values

- **`currentParagraphs`**: the paragraphs being collected for the current chunk.
- **`candidate`**: a trial group containing `currentParagraphs` plus the next paragraph.
- **`chunks`**: the finished chunk objects, each with content and metadata.

## The decision

For each paragraph, join the trial group with blank lines and count its tokens:

```text
Candidate fits → keep collecting it.
Candidate exceeds target and current group is not empty →
  save current group; start a new group with the new paragraph.
After the loop → save the remaining group.
```

The combined text is tokenized as a whole; token counts of separate pieces do not always add up to the combined count because tokenization depends on surrounding text.

## Our test

With a target of 40 tokens, the sample produced:

```text
Chunk 1: paragraphs 1, 2 and 3 → 36 tokens
Chunk 2: paragraphs 4 and 5    → 35 tokens
```

When the trial group containing paragraphs 1–4 exceeded the target, the first three were saved and paragraph 4 started the next group. The last two related sentences in paragraph 5 stayed together. Counts are for the selected tokenizer and exact text.

## Saving a chunk

`saveChunk` joins its paragraphs, counts the final text, and appends an object to `chunks` with `content`, copied source metadata, `chunkNumber`, `tokenCount` and `exceedsLimit`. The final call after the loop is essential: it saves the last group that has not yet overflowed.

In the sample output, `\n` means a newline and `\r\n` is a Windows-style newline. Node's `+` display for a long string is not a separate field.

## Limitation: an oversized paragraph

If one paragraph alone is larger than the target, this exercise keeps it intact and marks `exceedsLimit: true`. Thus the target is **not a hard limit**. In a real pipeline we must decide how to handle an oversized paragraph, for example by splitting it into smaller units with a tested strategy. A single paragraph can contain related information that would be damaged by an arbitrary split.

The current exercise creates chunks in memory only; it does not yet store or index them.
