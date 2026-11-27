// Minimal static server for the exported site (out/), with clean URLs like Vercel. Local testing only.
import { createServer } from "node:http";
import { existsSync, readFileSync, statSync } from "node:fs";
import { extname, join, normalize } from "node:path";

const ROOT = join(process.cwd(), "out");
const PORT = Number(process.env.PORT ?? 4000);
const TYPES = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".css": "text/css", ".png": "image/png", ".json": "application/json", ".txt": "text/plain", ".woff2": "font/woff2", ".ico": "image/x-icon", ".svg": "image/svg+xml" };

const resolve = (url) => {
  const path = normalize(decodeURIComponent(new URL(url, "http://x").pathname)).replace(/^([/\\])+/, "");
  if (path.startsWith("..")) return null;
  for (const p of [path, `${path}.html`, join(path, "index.html")]) {
    const f = join(ROOT, p);
    if (existsSync(f) && statSync(f).isFile()) return f;
  }
  return null;
};

createServer((req, res) => {
  const file = resolve(req.url ?? "/");
  const target = file ?? join(ROOT, "404.html");
  res.writeHead(file ? 200 : 404, { "Content-Type": TYPES[extname(target)] ?? "application/octet-stream" });
  res.end(readFileSync(target));
}).listen(PORT, () => console.log(`Serving out/ on http://localhost:${PORT}`));
