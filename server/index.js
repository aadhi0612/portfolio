import { createServer } from "node:http";
import "dotenv/config";
import {
  profile,
  projects,
  experience,
  skillGroups,
  events,
  education,
} from "../src/lib/data.ts";

const server = createServer((request, response) => {
    if (request.method === "GET" && request.url === "/health") {
        response.writeHead(200, { "Content-Type": "application/json" });
        response.end(JSON.stringify({ status: "ok" }));
        return;
    }

    if (request.method === "POST" && request.url === "/ask") {
        let body = "";

        request.on("data", (chunk) => {
            body += chunk;
        });

        request.on("end", async () => {
        let data;

        try {
            data = JSON.parse(body);
        } catch {
            response.writeHead(400, { "Content-Type": "application/json" });
            response.end(JSON.stringify({ error: "Invalid JSON." }));
            return;
        }

        const history = Array.isArray(data.history)
        ? data.history
            .filter(
                (message) =>
                (message?.role === "user" || message?.role === "assistant") &&
                typeof message.content === "string" &&
                message.content.length <= 4000
            )
            .slice(-6)
        : [];


        if (typeof data?.question !== "string" || !data.question.trim()) {
            response.writeHead(400, { "Content-Type": "application/json" });
            response.end(JSON.stringify({ error: "Please provide a question." }));
            return;
        }

        try {
            const modelResponse = await fetch(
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
                        role: "system",
                        content: `You are the assistant for Aadhityaa SB's portfolio.
                            Answer questions using only the portfolio information below.
                            If the information does not contain the answer, say you don't know.
                            Do not invent experience, projects, or qualifications.

                            Portfolio information:
                            ${JSON.stringify(
                            { profile, projects, experience, skillGroups, events, education },
                            null,
                            2
                            )}`,
                    },
                    ...history,
                    {
                        role: "user",
                        content: data.question,
                    },
                    ],
                }),
            }
            );

            if (!modelResponse.ok) {
            console.error("OpenRouter returned status:", modelResponse.status);
            response.writeHead(502, { "Content-Type": "application/json" });
            response.end(JSON.stringify({ error: "The AI service request failed." }));
            return;
            }

            if (!modelResponse.body) {
                throw new Error("The AI service returned no response stream.");
            }

            response.writeHead(200, {
                "Content-Type": "text/event-stream; charset=utf-8",
                "Cache-Control": "no-cache",
                "X-Accel-Buffering": "no",
            });

            for await (const chunk of modelResponse.body) {
                response.write(chunk);
            }

            response.end();

        } catch (error) {
            console.error("AI request failed:", error.message);

            if (response.headersSent) {
                // Streaming already started, so close the interrupted response.
                response.destroy();
            } else {
                response.writeHead(502, { "Content-Type": "application/json" });
                response.end(JSON.stringify({ error: "Could not get an AI response." }));
            }
        }
        });

        return;
    }

  response.writeHead(404, { "Content-Type": "application/json" });
  response.end(JSON.stringify({ error: "Route not found" }));
});

server.listen(3001, "127.0.0.1", () => {
  console.log("Backend running at http://127.0.0.1:3001");
});