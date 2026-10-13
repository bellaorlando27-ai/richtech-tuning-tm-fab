import { readFile } from "node:fs/promises";

const html = await readFile("dist/index.html", "utf8");
const js = await readFile("dist/script.js", "utf8");

const checks = [
  ["tel link", html.includes('href="tel:+13055480196"')],
  ["mailto address", html.includes("mailto:Mr4rotor@icloud.com")],
  ["English headline", html.includes("Precision Tuning. Clean Wiring. Serious Performance.")],
  ["Spanish headline", html.includes("Calibracion precisa. Cableado limpio. Rendimiento serio.")],
  ["Instagram profile", html.includes("https://www.instagram.com/rompe_calle_miami/")],
  ["Directions link", html.includes("google.com/maps/search")],
  ["Language toggle", html.includes("data-set-lang") && js.includes("setLanguage")],
  ["Email request fallback", js.includes("mailto:Mr4rotor@icloud.com")],
  ["No false sent state", !html.toLowerCase().includes("request sent") && !js.toLowerCase().includes("request sent")]
];

const failed = checks.filter(([, ok]) => !ok);

if (failed.length) {
  for (const [name] of failed) {
    console.error("Failed:", name);
  }
  process.exit(1);
}

console.log("Website content checks passed.");
