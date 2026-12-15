import "dotenv/config";

const model = "nvidia/nemotron-3.5-embed-1b:free";
const text = "Employees receive 20 days of annual leave per year.";

async function main() {
  const apiKey = process.env.OPENROUTER_API_KEY;

  if (!apiKey) {
    throw new Error("OPENROUTER_API_KEY is not set.");
  }

  const response = await fetch(
    "https://openrouter.ai/api/v1/embeddings",
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model,
        input: text,
        input_type: "search_document",
      }),
    }
  );

    if (!response.ok) {
    const details = await response.json().catch(() => null);

    console.error("OpenRouter status:", response.status);
    console.error(
        "OpenRouter message:",
        details?.error?.message ?? "No error message was returned."
    );

    throw new Error("The embedding request failed.");
    }

  const result = await response.json();
  const vector = result.data?.[0]?.embedding;

  if (!Array.isArray(vector) || vector.length === 0) {
    throw new Error("No embedding vector was returned.");
  }

  console.log("Input text:", text);
  console.log("Model returned:", result.model);
  console.log("Vector dimensions:", vector.length);
  console.log("First 10 values:", vector.slice(0, 10));
  console.log("Usage:", result.usage);
}

main().catch((error) => {
  console.error("Error:", error.message);
});