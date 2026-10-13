import { createWriteStream } from "node:fs";
import { mkdir } from "node:fs/promises";
import { resolve } from "node:path";
import * as tar from "tar";

await mkdir("site-package", { recursive: true });
const archive = resolve("site-package/richtech-tuning-site.tar");

await tar.c(
  {
    cwd: process.cwd(),
    file: archive,
    portable: true
  },
  ["dist", ".openai/hosting.json"]
);

createWriteStream("site-package/archive-path.txt").end(archive + "\n");
console.log(archive);
