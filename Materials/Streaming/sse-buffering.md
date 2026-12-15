# Server-Sent Events and buffering

![SSE buffering](sse-buffering.jpg)

Server-Sent Events (SSE) are logical text events within a streamed response. A blank line separates events. Network chunks are arbitrary byte segments: one chunk may contain part of an event or several events.

```text
data: {"choices":[{"delta":{"content":"Hello"}}]}

data: [DONE]
```

Decode bytes with a streaming `TextDecoder`, append text to a buffer, and parse complete events only. For this chat format extract `choices[0].delta.content`, preserving spaces; ignore comments and unneeded metadata. `[DONE]` is a marker rather than JSON. Cancellation, backpressure and cleanup are useful further topics.
