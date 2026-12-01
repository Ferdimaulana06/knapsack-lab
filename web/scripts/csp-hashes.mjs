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

const hashes = new Set();
const scriptRegex = /<script\b([^>]*)>([\s\S]*?)<\/script>/gi;

for (const htmlFile of walkHtml(distDir)) {
  const html = readFileSync(htmlFile, "utf8");
  for (const match of html.matchAll(scriptRegex)) {
    const attrs = match[1] ?? "";
    const body = match[2] ?? "";
    if (/\bsrc\s*=/.test(attrs) || body.trim().length === 0) {
      continue;
    }
    const digest = createHash("sha256").update(body, "utf8").digest("base64");
    hashes.add(`'sha256-${digest}'`);
  }
}

const headersRaw = readFileSync(headersPath, "utf8");
const hashList = [...hashes].sort().join(" ");
const replacement = hashList ? `script-src 'self' ${hashList}` : "script-src 'self'";
const updated = headersRaw.replace(/script-src\s+'self'(?:\s+'sha256-[^']+')*/, replacement);

writeFileSync(headersPath, updated, "utf8");
console.log(`csp-hashes: injected ${hashes.size} inline script hash(es) into dist/_headers`);
