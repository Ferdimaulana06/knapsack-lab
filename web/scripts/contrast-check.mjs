import { readFileSync } from "node:fs";
import { resolve } from "node:path";

const css = readFileSync(resolve("src/styles/tokens.css"), "utf8");
const tokens = {};
for (const match of css.matchAll(/(--[a-z0-9-]+)\s*:\s*(#[0-9a-fA-F]{6})\s*;/g)) {
  tokens[match[1]] = match[2];
}

function hexToRgb(hex) {
  const clean = hex.slice(1);
  return [
    parseInt(clean.slice(0, 2), 16) / 255,
    parseInt(clean.slice(2, 4), 16) / 255,
    parseInt(clean.slice(4, 6), 16) / 255,
  ];
}

function luminance(hex) {
  const [r, g, b] = hexToRgb(hex).map((c) =>
    c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4),
  );
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrastRatio(fg, bg) {
  const l1 = luminance(fg);
  const l2 = luminance(bg);
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return (lighter + 0.05) / (darker + 0.05);
}

const checks = [
  ["--ink", "--paper", 4.5],
  ["--ink-2", "--paper", 4.5],
  ["--ink", "--paper-2", 4.5],
  ["--ink-2", "--paper-2", 4.5],
  ["--private", "--paper", 4.5],
  ["--private", "--private-bg", 4.5],
  ["--public", "--paper", 4.5],
  ["--public", "--public-bg", 4.5],
  ["--accent", "--paper", 4.5],
  ["--ok", "--paper", 4.5],
  ["--warn", "--paper", 4.5],
  ["--bad", "--paper", 4.5],
];

let failed = false;
for (const [fg, bg, minRatio] of checks) {
  if (!tokens[fg] || !tokens[bg]) {
    console.error(`Missing token: ${fg} or ${bg}`);
    failed = true;
    continue;
  }
  const ratio = contrastRatio(tokens[fg], tokens[bg]);
  if (ratio < minRatio) {
    console.error(
      `FAIL ${fg} (${tokens[fg]}) on ${bg} (${tokens[bg]}): ${ratio.toFixed(2)} < ${minRatio}`,
    );
    failed = true;
  }
}

if (failed) {
  process.exit(1);
}
console.log(`contrast-check: all ${checks.length} token pairs passed (>= 4.5:1)`);
