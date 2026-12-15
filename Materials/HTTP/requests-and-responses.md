# HTTP requests and responses

![HTTP request and response](requests-and-responses.jpg)

A client sends a request with a method, URL, headers and optionally a body. The server replies with one response containing a status, headers and a body. `GET` commonly reads a resource; `POST` commonly submits data.

Common statuses: `200` success; `400` invalid input; `404` route not found; `502` upstream failure. A response body can arrive gradually: multiple chunks do not mean multiple HTTP responses.
