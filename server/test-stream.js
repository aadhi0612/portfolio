import "dotenv/config";

const response = await fetch(
  "https://openrouter.ai/api/v1/chat/completions",
  {
    method: "POST",
    headers: {
      Authorization: `Bearer ${process.env.OPENROUTER_API_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model: "openrouter/free",
      stream: true,
      messages: [
        {
          role: "user",
          content: "Explain APIs in two short sentences.",
        },
      ],
    }),
  }
);

if (!response.ok || !response.body) {
  console.error("Request failed. Status:", response.status);
  process.exit(1);
}

const decoder = new TextDecoder();

let buffer = "";
let done = false;

function processEvent(event) {
  const data = event
    .split("\n")
    .filter((line) => line.startsWith("data:"))
    .map((line) => line.slice(5).replace(/^ /, ""))
    .join("\n");

  // Ignore comments and events without data.
  if (!data) return;

  if (data === "[DONE]") {
    done = true;
    return;
  }

  const parsed = JSON.parse(data);

  if (parsed.error) {
    throw new Error(parsed.error.message || "Stream failed.");
  }

  const text = parsed.choices?.[0]?.delta?.content;

  if (typeof text === "string") {
    process.stdout.write(text);
  }
}

function processBufferedEvents() {
  // SSE can use Windows-style or Unix-style line endings.
  buffer = buffer.replace(/\r\n/g, "\n");

  let boundary;
  while ((boundary = buffer.indexOf("\n\n")) !== -1) {
    const event = buffer.slice(0, boundary);
    buffer = buffer.slice(boundary + 2);
    processEvent(event);

    if (done) return;
  }
}

for await (const chunk of response.body) {
  buffer += decoder.decode(chunk, { stream: true });
  processBufferedEvents();

  if (done) break;
}

// Flush any remaining decoded characters.
buffer += decoder.decode();
processBufferedEvents();

if (!done) {
  console.error("\nThe stream ended before the [DONE] marker.");
} else {
  process.stdout.write("\n");
}

for await (const chunk of response.body) {
  process.stdout.write(decoder.decode(chunk, { stream: true }));
}

process.stdout.write(decoder.decode());