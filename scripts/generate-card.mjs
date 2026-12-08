import { mkdir, writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import PDFDocument from "pdfkit";
import SVGtoPDF from "svg-to-pdfkit";
import QRCode from "qrcode";
import { createWriteStream } from "node:fs";

const args = process.argv.slice(2);
const urlIndex = args.indexOf("--url");
const siteUrl = urlIndex >= 0 ? args[urlIndex + 1] : "";

if (!siteUrl || !/^https:\/\//.test(siteUrl) || siteUrl.includes("localhost")) {
  console.error("Usage: npm run generate:card -- --url https://final-public-site-url");
  process.exit(1);
}

const exportsDir = resolve("card/exports");
const sourceDir = resolve("card/source");
await mkdir(exportsDir, { recursive: true });
await mkdir(sourceDir, { recursive: true });

const qrSvg = await QRCode.toString(siteUrl, {
  type: "svg",
  margin: 4,
  color: {
    dark: "#050505",
    light: "#ffffff"
  }
});

const qrModel = QRCode.create(siteUrl);
const qrMargin = 4;
const qrTotalModules = qrModel.modules.size + qrMargin * 2;
let qrVectorRects = "";
for (let y = 0; y < qrModel.modules.size; y += 1) {
  for (let x = 0; x < qrModel.modules.size; x += 1) {
    if (qrModel.modules.get(x, y)) {
      qrVectorRects += `<rect x="${x + qrMargin}" y="${y + qrMargin}" width="1" height="1"/>`;
    }
  }
}
const qrCardScale = 100 / qrTotalModules;

await QRCode.toFile(resolve(exportsDir, "qr-code.png"), siteUrl, {
  type: "png",
  margin: 4,
  width: 1200,
  color: {
    dark: "#050505",
    light: "#ffffff"
  }
});

await writeFile(resolve(exportsDir, "qr-code.svg"), qrSvg, "utf8");
await writeFile(resolve(exportsDir, "encoded-url.txt"), siteUrl + "\n", "utf8");

const sharedDefs = `
  <defs>
    <linearGradient id="bg" x1="0" x2="1" y1="0" y2="1">
      <stop offset="0" stop-color="#080909"/>
      <stop offset="0.58" stop-color="#171a1b"/>
      <stop offset="1" stop-color="#050505"/>
    </linearGradient>
    <filter id="glow" x="-20%" y="-20%" width="140%" height="140%">
      <feGaussianBlur stdDeviation="3" result="blur"/>
      <feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge>
    </filter>
  </defs>`;

const svgShell = (body) => `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="3.75in" height="2.25in" viewBox="0 0 375 225">
  ${sharedDefs}
  ${body}
</svg>
`;

const frontSvg = svgShell(`
  <rect width="375" height="225" fill="url(#bg)"/>
  <path d="M114 47 C178 13 241 38 288 27 S344 12 386 24" fill="none" stroke="#b6ff1f" stroke-width="5" stroke-linecap="round" filter="url(#glow)"/>
  <path d="M36 174 h78 l19 -34 h66 l21 -55 h92" fill="none" stroke="#ffffff" stroke-opacity=".5" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
  <rect x="28" y="28" width="58" height="58" rx="8" fill="#0d0f0f" stroke="#b6ff1f" stroke-width="2"/>
  <text x="57" y="64" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-size="23" font-weight="800" fill="#b6ff1f">RT</text>
  <text x="28" y="118" font-family="Arial, Helvetica, sans-serif" font-size="25" font-weight="800" fill="#ffffff">Richtech Tuning</text>
  <text x="28" y="145" font-family="Arial, Helvetica, sans-serif" font-size="18" font-weight="700" fill="#ffffff">&amp; Harness Repair</text>
  <text x="28" y="180" font-family="Arial, Helvetica, sans-serif" font-size="11" font-weight="700" fill="#b6ff1f" letter-spacing="1.2">EFI TUNING | CLEAN WIRING | PERFORMANCE</text>
`);

const backSvg = svgShell(`
  <rect width="375" height="225" fill="#090a0a"/>
  <rect x="20" y="20" width="335" height="185" rx="8" fill="#101213" stroke="#2f3334" stroke-width="1"/>
  <text x="35" y="48" font-family="Arial, Helvetica, sans-serif" font-size="15" font-weight="800" fill="#ffffff">Richtech Tuning</text>
  <text x="35" y="66" font-family="Arial, Helvetica, sans-serif" font-size="12" font-weight="700" fill="#ffffff">&amp; Harness Repair</text>
  <text x="35" y="94" font-family="Arial, Helvetica, sans-serif" font-size="11.5" font-weight="700" fill="#b6ff1f">305-548-0196</text>
  <text x="35" y="114" font-family="Arial, Helvetica, sans-serif" font-size="10.5" font-weight="700" fill="#ffffff">Mr4rotor@icloud.com</text>
  <text x="35" y="138" font-family="Arial, Helvetica, sans-serif" font-size="9.5" fill="#d9ddd4">4361 Okeechobee Blvd</text>
  <text x="35" y="153" font-family="Arial, Helvetica, sans-serif" font-size="9.5" fill="#d9ddd4">West Palm Beach, FL 33407</text>
  <text x="35" y="177" font-family="Arial, Helvetica, sans-serif" font-size="10" fill="#d9ddd4">@richtech_tunning_llc</text>
  <text x="235" y="57" font-family="Arial, Helvetica, sans-serif" font-size="9.5" font-weight="800" fill="#ffffff">Scan to visit our website.</text>
  <g transform="translate(235 69) scale(${qrCardScale})" shape-rendering="crispEdges">
    <rect x="0" y="0" width="${qrTotalModules}" height="${qrTotalModules}" fill="#ffffff"/>
    <g fill="#050505">
      ${qrVectorRects}
    </g>
  </g>
  <text x="235" y="184" font-family="Arial, Helvetica, sans-serif" font-size="7" fill="#9da39a">richtech-tuning-harness-repair</text>
`);

await writeFile(resolve(sourceDir, "business-card-front.svg"), frontSvg, "utf8");
await writeFile(resolve(sourceDir, "business-card-back.svg"), backSvg, "utf8");

const pdfPath = resolve(exportsDir, "richtech-business-card-print.pdf");
const doc = new PDFDocument({
  size: [270, 162],
  margin: 0,
  info: {
    Title: "Richtech Tuning & Harness Repair Business Card",
    Author: "Richtech Tuning & Harness Repair",
    Subject: "3.5 x 2 inch business card with 0.125 inch bleed"
  }
});

doc.pipe(createWriteStream(pdfPath));
SVGtoPDF(doc, frontSvg, 0, 0, { width: 270, height: 162, preserveAspectRatio: "none" });
doc.addPage({ size: [270, 162], margin: 0 });
SVGtoPDF(doc, backSvg, 0, 0, { width: 270, height: 162, preserveAspectRatio: "none" });
doc.end();

await new Promise((resolveFinished) => doc.on("end", resolveFinished));

console.log(JSON.stringify({
  siteUrl,
  qrSvg: resolve(exportsDir, "qr-code.svg"),
  qrPng: resolve(exportsDir, "qr-code.png"),
  pdf: pdfPath,
  frontSource: resolve(sourceDir, "business-card-front.svg"),
  backSource: resolve(sourceDir, "business-card-back.svg")
}, null, 2));
