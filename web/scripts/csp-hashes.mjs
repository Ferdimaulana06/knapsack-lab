import { createHash } from "node:crypto";
import { readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";

const distDir = resolve("dist");
const headersPath = join(distDir, "_headers");

function walkHtml(dir) {
  const files = [];
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry);
    if (statSync(full).isDirectory()) {
      files.push(...walkHtml(full));
    } else if (entry.endsWith(".html")) {
      files.push(full);
    }
  }
  return files;
}

const scriptHashes = new Set();
const styleHashes = new Set();
const scriptRegex = /<script\b([^>]*)>([\s\S]*?)<\/script>/gi;
const styleRegex = /<style\b([^>]*)>([\s\S]*?)<\/style>/gi;

for (const htmlFile of walkHtml(distDir)) {
  const html = readFileSync(htmlFile, "utf8");
  for (const match of html.matchAll(scriptRegex)) {
    const attrs = match[1] ?? "";
    const body = match[2] ?? "";
    if (/\bsrc\s*=/.test(attrs) || body.trim().length === 0) {
      continue;
    }
    const digest = createHash("sha256").update(body, "utf8").digest("base64");
    scriptHashes.add(`'sha256-${digest}'`);
  }
  for (const match of html.matchAll(styleRegex)) {
    const body = match[2] ?? "";
    if (body.trim().length === 0) {
      continue;
    }
    const digest = createHash("sha256").update(body, "utf8").digest("base64");
    styleHashes.add(`'sha256-${digest}'`);
  }
}

const headersRaw = readFileSync(headersPath, "utf8");
const scriptList = [...scriptHashes].sort().join(" ");
const styleList = [...styleHashes].sort().join(" ");
const styleReplacement = styleList ? `style-src 'self' ${styleList}` : "style-src 'self'";
const updated = headersRaw
  .replace(/script-src\s+'self'(\s+'wasm-unsafe-eval')?(?:\s+'sha256-[^']+')*/g, (_m, wasmFlag) => {
    const parts = ["'self'"];
    if (wasmFlag) parts.push("'wasm-unsafe-eval'");
    if (scriptList) parts.push(scriptList);
    return `script-src ${parts.join(" ")}`;
  })
  .replace(/style-src\s+'self'(?:\s+'sha256-[^']+')*/g, styleReplacement);

writeFileSync(headersPath, updated, "utf8");
console.log(
  `csp-hashes: injected ${scriptHashes.size} script and ${styleHashes.size} style hash(es) into dist/_headers`,
);
