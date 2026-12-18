import { randomUUID } from "node:crypto";
import { DynamoDBClient, PutItemCommand } from "@aws-sdk/client-dynamodb";
import { handleRequest } from "./core.mjs";
import { createRateLimiter } from "../chat/logic.mjs";

const toItem = (o) => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, typeof v === "number" ? { N: String(v) } : { S: String(v) }]));
const ddb = new DynamoDBClient({});
const deps = {
  allowedOrigins: (process.env.ALLOWED_ORIGINS ?? "").split(",").map((s) => s.trim()).filter(Boolean),
  limiter: createRateLimiter({ limit: 5, windowMs: 10 * 60_000 }),
  save: (item) => ddb.send(new PutItemCommand({ TableName: process.env.TABLE_NAME, Item: toItem(item) })),
  now: () => new Date(),
  newId: () => randomUUID(),
};

export const handler = (event) => handleRequest(event, deps);
