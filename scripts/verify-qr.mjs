import { readFile } from "node:fs/promises";
import { resolve } from "node:path";
import jsQR from "jsqr";
import { PNG } from "pngjs";

const expected = (await readFile(resolve("card/exports/encoded-url.txt"), "utf8")).trim();
const png = PNG.sync.read(await readFile(resolve("card/exports/qr-code.png")));
const decoded = jsQR(new Uint8ClampedArray(png.data), png.width, png.height);

if (!decoded) {
  console.error("QR decode failed.");
  process.exit(1);
}

if (decoded.data !== expected) {
  console.error(`QR mismatch: expected ${expected}, decoded ${decoded.data}`);
  process.exit(1);
}

if (!/^https:\/\//.test(decoded.data) || decoded.data.includes("localhost")) {
  console.error("QR URL is not a final HTTPS URL.");
  process.exit(1);
}

let response;
try {
  response = await fetch(decoded.data, { method: "GET", redirect: "follow" });
} catch (error) {
  console.error("QR destination failed to load:", error.message);
  process.exit(1);
}

if (!response.ok) {
  console.error(`QR destination returned HTTP ${response.status}.`);
  process.exit(1);
}

console.log(`QR decoded exactly and destination loaded: ${decoded.data}`);
