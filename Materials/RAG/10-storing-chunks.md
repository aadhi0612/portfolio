# Storing and reading chunks

![Saving and loading chunks](10-storing-chunks.svg)

[Open the full-size diagram](10-storing-chunks.svg)

## Why store chunks?

An array created by a running script normally exists only in that process's memory. Persisting the processed chunks lets a later run read them without repeating extraction and chunking each time.

```text
Source → extract → chunk → save JSON
                               ↓
                     later: read JSON → chunks
```

Storing chunks does **not** automatically create a search index, embeddings, or a vector database. A small application can scan stored chunks directly; a separate index can help locate candidates as a collection grows.

## Save the data

The practice script imports Node's promise-based `writeFile` and creates a path relative to the script:

```js
import { writeFile } from "node:fs/promises";

const outputUrl = new URL("./chunks.json", import.meta.url);
const json = JSON.stringify(chunks, null, 2);
await writeFile(outputUrl, json, "utf8");
```

`JSON.stringify` converts the JavaScript array into JSON text. The indentation argument `2` makes the file easier to read. `writeFile` saves the text as UTF-8; in this exercise, running it again replaces the existing output file.

## Read the data in a separate script

```js
import { readFile } from "node:fs/promises";

const chunksUrl = new URL("./chunks.json", import.meta.url);
const json = await readFile(chunksUrl, "utf8");
const chunks = JSON.parse(json);
```

`readFile` reads text from disk; `JSON.parse` turns valid JSON into a JavaScript value. `import.meta.url` allows the file path to be resolved relative to the script rather than depending on the command's working directory. Real applications should handle missing files, malformed JSON and unexpected data structures.

## Our test result

The preparation script saved three chunks. The separate `read-chunks.js` script read all three from `chunks.json`, including their text and metadata: source, type, chunk number, token count and limit flag. The tested token counts were 22, 26 and 23, using the chosen tokenizer and source text.

We tested persistence by running a new script that read the saved file. We have not yet built a search index or retrieved any chunks.

## Keeping stored data current

When a source document changes, previously saved chunks can become stale. A preparation process needs a deliberate update strategy—for example, rebuilding a small practice output, or identifying and replacing changed source chunks in a larger system. Also decide how to handle removed documents and avoid unintentionally overwriting valuable files.

## Self-check

1. Which operation converts a JavaScript array into JSON text?
2. Why can another script read the chunks after the first process ends?
3. Does saving `chunks.json` automatically create a search index? **No.**
