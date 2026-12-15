# Tokens and context limits

![Tokenization and context budget](06-tokens-and-context.svg)

[Open the full-size diagram](06-tokens-and-context.svg)

## Words are not tokens

A tokenizer converts text into token IDs for a model. A token can represent a whole word, part of a word, punctuation, whitespace, or another piece of text. Different tokenizers can divide the same text differently, so one word does not always equal one token.

```text
Text → encode → token IDs → decode → original text
```

Token IDs are identifiers from a particular tokenizer's vocabulary. They are not scores, and there is no need to memorize them.

## Our practical result

Using `gpt-tokenizer` in `Testing/tokens.js`:

| Text | Whitespace-based word count | Token count |
| --- | ---: | ---: |
| Employees may carry forward five leave days. | 7 | 8 |
| unbelievable | 1 | 3 |
| Hello, world! | 2 | 4 |

`encode(text)` returned token IDs; `decode(tokenIds)` reconstructed each original string. These counts apply to the tokenizer and configuration used in the experiment. A different model or tokenizer can produce different counts.

## Context window

A context window is the amount of information a model can process for a request, measured in tokens. Generally, the available budget must accommodate input and generated output; a provider or model can also impose a separate output limit.

```text
Context window
├── Input: instructions, conversation history, retrieved text, question
└── Output: generated response
```

A complete request may use tokens beyond those counted in individual plain-text strings, such as message formatting. How oversized requests are handled depends on the application and provider: a request might fail, or an application might deliberately shorten its input.

For RAG, the selected chunks share the input budget with instructions, history and the question. Retrieval can reduce the amount of source content sent, but selecting too little may omit needed information. Embedding models can also have their own input limits and tokenizers.

## Example tokenizer code

```js
import { encode, decode } from "gpt-tokenizer";

const text = "Hello, world!";
const ids = encode(text);
console.log(ids.length);   // token count for this tokenizer
console.log(decode(ids)); // reconstruct the text
```

This package's default tokenizer was used for learning; it should not be assumed to match every hosted model, especially when a router can select different models. Model-provider usage data and the target model's tokenizer are relevant when measuring actual requests.

## Self-check

1. Why can one word contain more than one token?
2. What else consumes the context budget besides retrieved chunks?
3. Why might two model tokenizers count the same sentence differently?
