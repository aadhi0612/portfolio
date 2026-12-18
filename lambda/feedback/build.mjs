import { build } from "esbuild";
import { execSync } from "node:child_process";
import { mkdirSync, rmSync } from "node:fs";

rmSync("lambda/feedback/dist", { recursive: true, force: true });
mkdirSync("lambda/feedback/dist", { recursive: true });
await build({
  entryPoints: ["lambda/feedback/index.mjs"],
  outfile: "lambda/feedback/dist/index.mjs",
  bundle: true, platform: "node", target: "node22", format: "esm",
  external: ["@aws-sdk/*"],
});
execSync("zip -j -q feedback.zip index.mjs", { cwd: "lambda/feedback/dist" });
console.log("built lambda/feedback/dist/feedback.zip");
