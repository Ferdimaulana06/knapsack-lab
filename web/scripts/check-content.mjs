import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, resolve } from "node:path";

const contentDir = resolve("src/content");
const pagesDir = resolve("src/pages");

function walkFiles(dir, ext) {
  const out = [];
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry);
    if (statSync(full).isDirectory()) {
      out.push(...walkFiles(full, ext));
    } else if (entry.endsWith(ext)) {
      out.push(full);
    }
  }
  return out;
}

const refsSource = readFileSync(join(contentDir, "references.ts"), "utf8");
const validRefIds = new Set([...refsSource.matchAll(/id:\s*"([^"]+)"/g)].map((m) => m[1]));

const errors = [];

// 1. Check all MDX chapters: frontmatter, [ref:id], TODO-VERIFY, internal links
const mdxFiles = walkFiles(join(contentDir, "belajar"), ".mdx");
const validChapterSlugs = new Set(mdxFiles.map((f) => f.split(/[/\\]/).pop().replace(".mdx", "")));

for (const file of mdxFiles) {
  const raw = readFileSync(file, "utf8");
  const fmMatch = raw.match(/^---\r?\n([\s\S]*?)\r?\n---/);
  if (!fmMatch) {
    errors.push(`${file}: missing frontmatter`);
    continue;
  }
  const fm = fmMatch[1];
  for (const key of ["title:", "order:", "summary:", "objectives:", "refs:"]) {
    if (!fm.includes(key)) {
      errors.push(`${file}: missing frontmatter key '${key}'`);
    }
  }

  for (const m of raw.matchAll(/\[ref:([a-z0-9_-]+)\]/gi)) {
    if (!validRefIds.has(m[1])) {
      errors.push(`${file}: unknown reference id [ref:${m[1]}]`);
    }
  }

  if (raw.includes("TODO-VERIFY")) {
    errors.push(`${file}: contains TODO-VERIFY`);
  }

  for (const m of raw.matchAll(/\]\(\/belajar\/([a-z0-9-]+)\)/g)) {
    if (!validChapterSlugs.has(m[1])) {
      errors.push(`${file}: broken internal link /belajar/${m[1]}`);
    }
  }

  // Strip fenced/inline code before checking prose for snake_case key identifiers
  const proseOnly = raw.replace(/```[\s\S]*?```/g, "").replace(/`[^`]+`/g, "");
  if (/\b(private_key|public_key|r_inv)\b/.test(proseOnly)) {
    errors.push(`${file}: snake_case code identifier leaked into Indonesian prose`);
  }
}

// 2. Check Astro pages for TODO-VERIFY and [ref:id]
for (const file of walkFiles(pagesDir, ".astro")) {
  const raw = readFileSync(file, "utf8");
  if (raw.includes("TODO-VERIFY")) {
    errors.push(`${file}: contains TODO-VERIFY`);
  }
  for (const m of raw.matchAll(/\[ref:([a-z0-9_-]+)\]/gi)) {
    if (!validRefIds.has(m[1])) {
      errors.push(`${file}: unknown reference id [ref:${m[1]}]`);
    }
  }
}

// 3. Check quiz JSON files (>= 4 questions, valid schema)
const quizFiles = walkFiles(join(contentDir, "quiz"), ".json");
if (quizFiles.length < 8) {
  errors.push(`Expected 8 quiz JSON files, found ${quizFiles.length}`);
}
for (const file of quizFiles) {
  const data = JSON.parse(readFileSync(file, "utf8"));
  if (!data.chapter || !data.title || !Array.isArray(data.questions) || data.questions.length < 4) {
    errors.push(`${file}: must have chapter, title, and >= 4 questions`);
    continue;
  }
  for (const [idx, q] of data.questions.entries()) {
    if (
      typeof q.id !== "string" ||
      typeof q.question !== "string" ||
      !Array.isArray(q.options) ||
      q.options.length < 2 ||
      typeof q.correctIndex !== "number" ||
      q.correctIndex < 0 ||
      q.correctIndex >= q.options.length ||
      typeof q.explanation !== "string"
    ) {
      errors.push(`${file}: invalid question at index ${idx}`);
    }
  }
}

if (errors.length > 0) {
  console.error("check-content failed:\n" + errors.join("\n"));
  process.exit(1);
}

console.log(
  `check-content: ${mdxFiles.length} chapters, ${quizFiles.length} quizzes, ${validRefIds.size} references verified`,
);
