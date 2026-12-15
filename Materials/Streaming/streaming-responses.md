# Streaming responses

![Streaming response](streaming-responses.jpg)

Streaming delivers one HTTP response body in pieces. The user can begin reading earlier, although total generation time may not decrease.

```text
POST request -> response headers -> body pieces -> response end
```

A backend can repeatedly call `response.write(chunk)` and finish with `response.end()`. A browser reads the response body incrementally. A successful initial status does not guarantee the stream will finish; account for disconnects and errors.
