import './build-syvecs.mjs';
import { access } from "node:fs/promises";
import { join } from "node:path";

const required = [
  "dist/index.html",
  "dist/styles.css",
  "dist/script.js",
  "dist/assets/brand-mark.svg",
  "dist/assets/favicon.svg",
  "dist/site.webmanifest",
  ".openai/hosting.json"
];

for (const file of required) {
  await access(join(process.cwd(), file));
}

console.log("Static site files are present.");
