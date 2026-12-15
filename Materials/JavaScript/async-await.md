# async and await

![Async request flow](async-await.jpg)

An `async` function returns a promise. `await` waits for a promise to settle without blocking the entire browser. `try` / `catch` handles errors from the awaited work.

```js
try {
  const response = await fetch('/api/example');
  if (!response.ok) throw new Error('Request failed');
  const data = await response.json();
} catch (error) {
  console.error(error);
}
```

`fetch` can resolve even for HTTP errors, so check `response.ok`.
