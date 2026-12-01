import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { join, resolve } from "node:path";

const srcDir = resolve("src");
const exts = new Set([".ts", ".tsx", ".astro", ".mdx", ".js", ".mjs"]);

const bannedPatterns = [
  { name: "set:html", regex: /set:html\b/g },
  { name: "dangerouslySetInnerHTML", regex: /\bdangerouslySetInnerHTML\b/g },
  { name: "innerHTML", regex: /\.innerHTML\b/g },
  { name: "outerHTML", regex: /\.outerHTML\b/g },
  { name: "insertAdjacentHTML", regex: /\.insertAdjacentHTML\b/g },
  { name: "eval(", regex: /\beval\s*\(/g },
  { name: "new Function", regex: /\bnew\s+Function\b/g },
  { name: "document.write", regex: /\bdocument\.write\b/g },
  { name: "Math.random", regex: /\bMath\.random\b/g },
];

function walk(dir) {
  if (!existsSync(dir)) return [];
  const results = [];
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry);
    if (statSync(full).isDirectory()) {
      results.push(...walk(full));
    } else if ([...exts].some((ext) => entry.endsWith(ext))) {
      results.push(full);
    }
  }
  return results;
}

const violations = [];

for (const file of walk(srcDir)) {
  const content = readFileSync(file, "utf8");
  const lines = content.split(/\r?\n/);
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    for (const pattern of bannedPatterns) {
      if (pattern.regex.test(line)) {
        violations.push(`${file}:${i + 1}: banned pattern '${pattern.name}'`);
      }
      pattern.regex.lastIndex = 0;
    }
  }
}

if (violations.length > 0) {
  console.error("Banned patterns found:\n" + violations.join("\n"));
  process.exit(1);
}

console.log("check-banned: clean");
