# Embeddings and vectors

![From text to an embedding vector](12-embeddings.svg)

[Open the full-size diagram](12-embeddings.svg)

## Why use embeddings?

Exact keyword matching may miss related wording, such as “vacation” and “annual leave.” An embedding model converts text to an ordered list of numbers, called a **vector**, that can be compared with other compatible vectors. A search-oriented embedding model is trained so its representations can help identify relevance, including some cases where the wording differs.

This is not guaranteed: a model can miss a relationship or produce a similarity that is not useful for the task. Embedding retrieval should be evaluated with representative questions.

## What is a vector?

A vector is an ordered list of numerical values. The number of values is its **dimension**. For example, `[0.12, -0.08, 0.34]` is a made-up three-dimensional vector. Real embedding models can return hundreds or thousands of values.

We generally cannot interpret one individual value as a specific human concept. The complete representation and an appropriate comparison method are used together.

## Embedding versus generation

```text
Embedding model: text → vector of numbers
Generation model: instructions + question + context → generated text
```

A RAG application can use different models for these two jobs. During preparation, it associates each chunk's vector with its chunk ID and metadata. During retrieval, a question can be embedded and compared against compatible document vectors. Our practice has not stored or compared vectors yet.

## Real hosted-model experiment

`Testing/embedding.js` sent one fictional sentence to OpenRouter's embeddings API using `nvidia/nemotron-3.5-embed-1b:free`, with input type `search_document`.

```text
Input: Employees receive 20 days of annual leave per year.
Returned model: nvidia/nemotron-3.5-embed-1b
Vector dimensions: 2048
Printed values: first 10 only
Reported prompt tokens: 15
Reported cost for this call: 0
```

The actual vector contained 2,048 numbers; printing only ten kept the output readable. Dimension is the length of the vector, not a measure of the number of words, tokens, or accuracy. Token usage is reported separately by the provider and may reflect model-specific tokenization and request processing. Free model availability, limits and pricing can change.

The free endpoint's terms warn against sending confidential or personal data. Use fictional data for the exercise and check provider data-handling terms before any real use. Keep API keys in server-side environment variables, never in notes or browser code.

## A real troubleshooting example

An earlier model request returned HTTP `410`. Reading the provider's error message revealed that the endpoint had reached end of life. HTTP status alone was not enough to identify the exact cause. The newer model succeeded in the subsequent test.

## Before comparing vectors

Use compatible document and query embeddings, following the model's instructions for input types and preprocessing. Matching dimensions alone does not establish compatibility. We will study input types, similarity, normalization, indexing and updates separately; a real comparison has not been tested in this lesson.

## Self-check

1. What does the dimension of a vector count?
2. Why isn't a 2,048-dimensional vector the same thing as 2,048 input tokens?
3. Why can't we assume that two embeddings are compatible just because they have the same length?
