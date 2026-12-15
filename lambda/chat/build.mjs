import { execSync } from "node:child_process";
import { build } from "esbuild";
import { mkdirSync, rmSync } from "node:fs";

execSync("node scripts/build-content.mjs", { stdio: "inherit" });
rmSync("lambda/chat/dist", { recursive: true, force: true });
mkdirSync("lambda/chat/dist", { recursive: true });
await build({
  entryPoints: ["lambda/chat/index.mjs"],
  outfile: "lambda/chat/dist/index.mjs",
  bundle: true,
  platform: "node",
  target: "node22",
  format: "esm",
  external: ["@aws-sdk/*"],
});
execSync("zip -j -q chat.zip index.mjs", { cwd: "lambda/chat/dist" });
console.log("built lambda/chat/dist/chat.zip");
