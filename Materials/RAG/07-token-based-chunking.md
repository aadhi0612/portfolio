# Token-based chunking

![Token-based chunking and overlap](07-token-based-chunking.svg)

[Open the diagram](07-token-based-chunking.svg)

## The idea

Token-based chunking measures and splits text according to a tokenizer rather than a whitespace-based word count. A simple experiment can encode a string into token IDs, select windows of IDs, and decode each window for inspection:

```text
Text → encode → token IDs → select token windows → decode each window
```

The tokenizer must match the relevant model when an exact model-specific limit is needed. Counts from one tokenizer are not guaranteed to match another. Embedding and generation models can have different tokenizers and input limits.

## Window size and overlap

For the fixed-window experiment:

```text
step = chunkSize - overlap
```

Use `chunkSize > 0` and `0 <= overlap < chunkSize` so the step is positive. Overlap repeats token IDs at neighboring boundaries; it does not guarantee that a chunk contains a complete word, sentence, rule or exception.

## Experiment 1: a policy sentence

Using the selected `gpt-tokenizer` encoding, the sentence `Employees may carry forward five leave days with manager approval.` produced **11 tokens**. With a chunk size of 8 and overlap of 2, the two decoded chunks were:

```text
Employees may carry forward five leave days with
 days with manager approval.
```

The two chunks overlap on the token IDs `3376, 483`, which decode together to ` days with` in this test. Even so, neither chunk contains the complete policy and approval condition.

## Experiment 2: tokenization depends on context

```text
Text: unbelievable unbelievable unbelievable
Token IDs: [373, 9880, 45794, 83614, 83614]
```

This was **three whitespace-separated words but five tokens**. The standalone first occurrence used three IDs; each following occurrence with its surrounding space was represented by one ID in this encoding. Tokenization is context-dependent, so multiplying the token count of an isolated word does not necessarily give the count in a sentence.

With size 3 and overlap 1:

```text
IDs [373, 9880, 45794]       → unbelievable
IDs [45794, 83614, 83614]    → ievable unbelievable unbelievable
```

The repeated ID `45794` produces `ievable` at the start of the second decoded chunk in this experiment. The leading fragment shows that a token boundary does not have to be a word boundary. These IDs and decoded pieces are specific to the tokenizer and the exact text used here.

## Practical limitations

- Fixed token windows do not understand meaning or sentence structure; they can separate related information.
- Overlap duplicates content and may produce redundant search results.
- Independently decoding arbitrary token slices can cause problems with multibyte Unicode characters when a boundary falls inside their byte sequence. For real text, use a suitable tested chunker and inspect its Unicode handling; do not assume every slice decodes cleanly.
- Chunking by structure first and measuring against the appropriate token budget can preserve meaning better than blindly slicing, but must still be evaluated on the real documents and questions.

**Status:** this experiment creates chunks in memory. It does not yet persist chunks, build an index, retrieve results or call a model.

## Self-check

1. In the second experiment, why did the second chunk begin with `ievable`?
2. Does a token limit automatically create meaningful chunk boundaries?
3. Why might token counts differ between an embedding model and a generation model?
