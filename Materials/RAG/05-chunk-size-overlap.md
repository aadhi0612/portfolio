# Chunk size and overlap

![Chunk size and overlap example](05-chunk-size-overlap.svg)

[Open the full-size diagram](05-chunk-size-overlap.svg)

## Chunk size

Chunk size controls how much text is included in each chunk. Depending on the implementation, size can be measured in characters, words or tokens. A token is not necessarily a whole word. Our experiment counts **words** because they are easy to inspect.

Small chunks can lose necessary context; large chunks can include unrelated content and use more of the model's input budget. Useful size and boundaries depend on the document, questions and retrieval method.

## Overlap

Overlap repeats content at the boundary between neighboring chunks. It can help a fact near a boundary appear with more context, but it cannot guarantee that a rule and its exception appear together. Overlap also duplicates content, increasing storage and potentially producing duplicate search results.

For fixed-size word windows:

```text
step = chunk size - overlap
```

For this simple approach, use a positive chunk size and an overlap of at least zero and **less than** the chunk size, so `step` stays positive.

## Practical experiment

Input text:

```text
Employees may carry forward five leave days with manager approval.
```

### Five words per chunk, two-word overlap

```text
Employees may carry forward five
forward five leave days with
days with manager approval.
```

The chunks repeat words at the boundaries. None contains the complete rule and approval condition.

### Eight words per chunk, two-word overlap

```text
Employees may carry forward five leave days with
days with manager approval.
```

The first chunk contains more context, but it still does not contain the complete phrase “manager approval.” The second contains the condition but not the complete rule. Increasing size helped, but did not fully preserve the sentence.

## How the practice code works

In `Testing/overlap.js`, `split(/\s+/)` creates an array of words. Each loop takes `words.slice(start, start + chunkSize)`, joins the words, and moves `start` forward by `step`. The `break` stops after a chunk reaches the end, avoiding a final chunk that contains only repeated words.

This fixed-word technique is an educational example: it does not understand sentences or meaning. Paragraph and section boundaries are other possible approaches. In a real system, compare strategies against representative questions and examine the actual retrieved chunks and generated answers.

## Self-check

1. With size 8 and overlap 2, what is the step? **6 words.**
2. Does overlap guarantee the whole rule and exception occur together? **No.**
3. Why can too much overlap be costly? **It duplicates content and can produce repeated search results.**
