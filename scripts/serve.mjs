import http from "node:http";
import { readFile, stat } from "node:fs/promises";
import path from "node:path";
const root = path.resolve(process.argv.includes("--dist") ? "dist" : ".");
const publicFiles = new Set([
  "/",
  "/index.html",
  "/styles.css",
  "/app.js",
  "/data.js",
  "/store.js",
]);
const types = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css",
  ".js": "text/javascript",
  ".png": "image/png",
  ".webp": "image/webp",
  ".svg": "image/svg+xml",
  ".json": "application/json",
  ".ttf": "font/ttf",
  ".txt": "text/plain; charset=utf-8",
};
const server = http.createServer(async (req, res) => {
  try {
    let url = decodeURIComponent(new URL(req.url, "http://localhost").pathname);
    if (url.startsWith("/SweetieShop/")) url = url.slice("/SweetieShop".length);
    if (
      !publicFiles.has(url) &&
      !/^\/assets\/[a-z0-9-]+\.(?:webp|png|svg)$/.test(url) &&
      !/^\/assets\/fonts\/[a-z-]+\.(?:ttf|txt)$/.test(url) &&
      !/^\/design\/hero-options-v2\/(?:index\.html|0[1-3]-[a-z-]+\.png)?$/.test(
        url,
      ) &&
      !/^\/design\/mobile-hero-v2\/(?:index\.html)?$/.test(url)
    ) {
      res.writeHead(404).end("Not found");
      return;
    }
    let file = path.resolve(root, "." + url);
    if (file !== root && !file.startsWith(root + path.sep)) {
      res.writeHead(403).end();
      return;
    }
    if ((await stat(file)).isDirectory()) file = path.join(file, "index.html");
    const body = await readFile(file);
    res.writeHead(200, {
      "Content-Type": types[path.extname(file)] || "application/octet-stream",
      "Cache-Control": "no-cache",
    });
    res.end(body);
  } catch {
    res.writeHead(404).end("Not found");
  }
});
server.listen(4173, "127.0.0.1", () =>
  console.log("Sweetie: http://127.0.0.1:4173/"),
);
