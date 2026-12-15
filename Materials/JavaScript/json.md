# JSON

![JSON conversion](json.jpg)

JSON is a text format for structured data. It is commonly used in API request and response bodies.

```js
const text = JSON.stringify({ question: 'Hello?' });
const object = JSON.parse(text);
```

`stringify` converts a JavaScript value to JSON text. `parse` converts valid JSON text back to a JavaScript value and throws on invalid JSON. JSON and a JavaScript object are related but are not the same thing.
