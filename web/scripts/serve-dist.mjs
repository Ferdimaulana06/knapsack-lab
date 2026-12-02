import { createServer } from "node:http";
import { existsSync, readFileSync, statSync } from "node:fs";
import { extname, join, normalize, resolve, sep } from "node:path";

const distDir = resolve("dist");
const port = Number(process.env.PORT || 4321);
const host = "127.0.0.1";

const MIME_TYPES = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".mjs": "application/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".wasm": "application/wasm",
  ".zip": "application/zip",
  ".woff2": "font/woff2",
  ".woff": "font/woff",
  ".ttf": "font/ttf",
  ".png": "image/png",
  ".txt": "text/plain; charset=utf-8",
};

function parseHeadersFile() {
  const headersPath = join(distDir, "_headers");
  const sections = [];
  if (!existsSync(headersPath)) return sections;
  let current = null;
  const lines = readFileSync(headersPath, "utf8").split(/\r?\n/);
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed) continue;
    if (!line.startsWith(" ") && !line.startsWith("\t") && trimmed.startsWith("/")) {
      current = { pattern: trimmed, headers: {} };
      sections.push(current);
      continue;
    }
    if (!current) continue;
    const colon = trimmed.indexOf(":");
    if (colon === -1) continue;
    const key = trimmed.slice(0, colon).trim();
    let value = trimmed.slice(colon + 1).trim();
    if (key.toLowerCase() === "content-security-policy") {
      // Local preview runs over plain HTTP; WebKit upgrades subresources to https:// if present.
      value = value.replace(/;\s*upgrade-insecure-requests\b/gi, "");
    }
    current.headers[key] = value;
  }
  return sections;
}

const headerSections = parseHeadersFile();

function headersForPath(urlPath) {
  const cleanPath = urlPath.split("?")[0] || "/";
  const merged = {};
  for (const sec of headerSections) {
    const pat = sec.pattern;
    const matches =
      pat === "/*" ||
      cleanPath === pat ||
      (pat.endsWith("/*") && cleanPath.startsWith(pat.slice(0, -1)));
    if (matches) {
      Object.assign(merged, sec.headers);
    }
  }
  return merged;
}

function resolveSafePath(urlPath) {
  const decoded = decodeURIComponent(urlPath.split("?")[0]);
  const cleaned = normalize(decoded).replace(/^(\.\.(\/|\\|$))+/, "");
  let candidate = resolve(distDir, "." + (cleaned.startsWith(sep) ? cleaned : sep + cleaned));
  if (!candidate.startsWith(distDir)) {
    return null;
  }
  if (existsSync(candidate) && statSync(candidate).isDirectory()) {
    candidate = join(candidate, "index.html");
  } else if (!existsSync(candidate) && !extname(candidate)) {
    const htmlCandidate = candidate + ".html";
    const indexCandidate = join(candidate, "index.html");
    if (existsSync(htmlCandidate)) candidate = htmlCandidate;
    else if (existsSync(indexCandidate)) candidate = indexCandidate;
  }
  if (
    !candidate.startsWith(distDir) ||
    !existsSync(candidate) ||
    statSync(candidate).isDirectory()
  ) {
    return null;
  }
  return candidate;
}

const server = createServer((req, res) => {
  const reqUrl = req.url || "/";
  const filePath = resolveSafePath(reqUrl);

  for (const [k, v] of Object.entries(headersForPath(reqUrl))) {
    res.setHeader(k, v);
  }

  if (!filePath) {
    const notFoundPath = join(distDir, "404.html");
    res.statusCode = 404;
    res.setHeader("Content-Type", "text/html; charset=utf-8");
    if (existsSync(notFoundPath)) {
      res.end(readFileSync(notFoundPath));
    } else {
      res.end("Not Found");
    }
    return;
  }

  const ext = extname(filePath);
  res.statusCode = 200;
  res.setHeader("Content-Type", MIME_TYPES[ext] || "application/octet-stream");
  res.end(readFileSync(filePath));
});

server.listen(port, host, () => {
  console.log(`Serving dist/ at http://${host}:${port}`);
});
