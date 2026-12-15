import { SecretsManagerClient, GetSecretValueCommand } from "@aws-sdk/client-secrets-manager";
import { handleRequest } from "./core.mjs";
import { createRateLimiter } from "./logic.mjs";
import { profile, projects, experience, skillGroups, events, education } from "../../src/lib/data.ts";

const sm = new SecretsManagerClient({});
let cachedKey;
const getKey = async () => {
  if (!cachedKey) {
    const out = await sm.send(new GetSecretValueCommand({ SecretId: process.env.OPENROUTER_SECRET_ID }));
    cachedKey = out.SecretString.trim();
  }
  return cachedKey;
};

const deps = {
  getKey,
  fetchFn: fetch,
  data: { profile, projects, experience, skillGroups, events, education },
  limiter: createRateLimiter({ limit: 10, windowMs: 60_000 }),
  allowedOrigins: (process.env.ALLOWED_ORIGINS ?? "").split(",").map((s) => s.trim()).filter(Boolean),
};

export const handler = globalThis.awslambda?.streamifyResponse(async (event, responseStream) => {
  const r = await handleRequest(event, deps);
  const out = globalThis.awslambda.HttpResponseStream.from(responseStream, {
    statusCode: r.statusCode,
    headers: r.headers,
  });
  try {
    if (typeof r.body === "string") out.write(r.body);
    else for await (const chunk of r.body) out.write(chunk);
  } catch (err) {
    console.error("Stream interrupted:", err?.name);
  }
  out.end();
});
