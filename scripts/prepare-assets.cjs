/* Deterministic background removal only. Approved source photographs stay intact. */
const fs = require("node:fs");
const path = require("node:path");
const {
  readPng,
  writePng,
} = require("../design/cookie-collection-v3/png-codec.cjs");
const root = path.resolve(__dirname, "..");
const source = path.join(root, "design/cookie-collection-v3");
const target = path.join(root, "assets");
fs.mkdirSync(target, { recursive: true });
function save(file, w, h, rgba, original) {
  const ihdr = Buffer.from(original.ihdr);
  ihdr.writeUInt32BE(w, 0);
  ihdr.writeUInt32BE(h, 4);
  writePng(file, { w, h, ihdr, chunks: original.chunks }, rgba);
}
function cutout(img, logo = false) {
  const { w, h, rgba } = img,
    n = w * h;
  const visited = new Uint8Array(n),
    queue = new Int32Array(n);
  let head = 0,
    tail = 0;
  function background(i) {
    const r = rgba[i * 4],
      g = rgba[i * 4 + 1],
      b = rgba[i * 4 + 2];
    return logo
      ? Math.min(r, g, b) > 242
      : Math.max(r, g, b) - Math.min(r, g, b) < 42 && Math.min(r, g, b) > 65;
  }
  function add(i) {
    if (!visited[i] && background(i)) {
      visited[i] = 1;
      queue[tail++] = i;
    }
  }
  for (let x = 0; x < w; x++) {
    add(x);
    add((h - 1) * w + x);
  }
  for (let y = 0; y < h; y++) {
    add(y * w);
    add(y * w + w - 1);
  }
  while (head < tail) {
    const i = queue[head++],
      x = i % w;
    if (x) add(i - 1);
    if (x < w - 1) add(i + 1);
    if (i >= w) add(i - w);
    if (i < n - w) add(i + w);
  }
  const out = Buffer.from(rgba);
  for (let i = 0; i < n; i++) if (visited[i]) out[i * 4 + 3] = 0;
  // Subpixel edge softness, never changing the RGB texture or filling.
  for (let y = 1; y < h - 1; y++)
    for (let x = 1; x < w - 1; x++) {
      const i = y * w + x;
      if (
        !visited[i] &&
        (visited[i - 1] || visited[i + 1] || visited[i - w] || visited[i + w])
      )
        out[i * 4 + 3] = 210;
    }
  return out;
}
function crop(img, x, y, w, h) {
  const rgba = Buffer.alloc(w * h * 4);
  for (let row = 0; row < h; row++)
    img.rgba.copy(
      rgba,
      row * w * 4,
      ((y + row) * img.w + x) * 4,
      ((y + row) * img.w + x + w) * 4,
    );
  return { ...img, w, h, rgba };
}
for (const item of JSON.parse(
  fs.readFileSync(path.join(source, "manifest.json"), "utf8"),
)) {
  for (const variant of ["whole", "bitten"]) {
    const img = readPng(path.join(source, item.images[variant]));
    save(
      path.join(target, `${item.id}-${variant}.png`),
      img.w,
      img.h,
      cutout(img),
      img,
    );
  }
}
const board = readPng(
  path.join(root, "design/sweetie-concept-09/logo-flower-cream.png"),
);
const logo = crop(board, 165, 155, 1260, 455);
save(path.join(target, "logo.png"), logo.w, logo.h, cutout(logo, true), logo);
const icon = crop(board, 165, 155, 450, 455);
save(
  path.join(target, "favicon.png"),
  icon.w,
  icon.h,
  cutout(icon, true),
  icon,
);
const catalog = readPng(
  path.join(root, "design/sweetie-concept-05/03-dessert-catalog.png"),
);
for (const [name, x, w] of [
  ["pistachio-choux", 434, 349],
  ["raspberry-cake", 807, 346],
]) {
  const img = crop(catalog, x, 337, w, 340);
  save(path.join(target, `${name}.png`), w, 340, img.rgba, img);
}
console.log("Prepared approved cookie pairs, logo and dessert photographs.");
