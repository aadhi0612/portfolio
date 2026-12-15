# Oversized paragraphs and parent–child chunks

![Parent–child chunk lookup](09-parent-child-chunks.svg)

[Open the full-size diagram](09-parent-child-chunks.svg)

## When a paragraph exceeds the target

A paragraph-preserving chunker can encounter a paragraph larger than its chosen token target. Possible responses include increasing the target if the actual model and application limits allow it, splitting into smaller units, or marking it for further handling. A target is not a hard limit if the program allows oversized content through.

Our paragraph was **23 tokens** in the tested tokenizer. With a 10-token target, sentence splitting produced sentences of 13 and 10 tokens: the first still exceeded the target. With a 15-token target, each sentence fit, but the full paragraph did not. Counts depend on the tokenizer and exact text.

## Size versus meaning

```text
Sentence 1: Employees may carry forward up to 5 unused annual leave days.
Sentence 2: This applies only when their manager approves the request.
```

Separate sentences fit the 15-token child target, but sentence 2's “This” refers to sentence 1. Returning just one sentence may omit necessary context.

## Parent–child design

Keep the whole paragraph as a **parent** and associate each smaller **child** with it:

```text
Parent: policy-1 (23 tokens)
 ├── Child: policy-1-1 (13 tokens), parentId: policy-1
 └── Child: policy-1-2 (10 tokens), parentId: policy-1
```

A possible retrieval design searches smaller children and then looks up the parent for context. This can help reconnect related sentences, but a child can still be missed or be ambiguous. Returning a larger parent consumes more input tokens and only works if it fits the relevant model's available budget.

## Our practical test

`Testing/sentences.js` used `Intl.Segmenter` with English sentence granularity to divide an example paragraph. It created a parent object and child objects whose `parentId` matched the parent's `id`.

We manually selected the second child and looked up its parent:

```js
const selectedChild = children[1]; // manually selected, not search
const matchingParent = parents.find(
  (item) => item.id === selectedChild.parentId
);
```

`find` returns the first match or `undefined` if no parent matches. The test printed the approval sentence and then the entire paragraph. Parents and children were only held in memory; we did not build retrieval, persistent storage or an index.

## Self-check

1. Why might a sentence fit a token target but still lack enough meaning?
2. What does `parentId` let us find?
3. If the parent itself exceeds a model's available input budget, does parent lookup solve the limit? **No.**
