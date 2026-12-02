import { cp, mkdir, writeFile, readdir, readFile, rm } from "node:fs/promises";
import path from "node:path";
import { products } from "../data.js";
for (const product of products)
  for (const asset of [
    product.image,
    product.bitten,
    product.cutaway,
    product.galleryImage,
    product.galleryCutaway,
  ].filter(Boolean)) {
    await statAsset(asset);
  }
async function statAsset(asset) {
  const data = await readFile(path.resolve(asset));
  if (!data.length) throw new Error(`Empty image: ${asset}`);
}
const output = path.resolve("dist"),
  workspace = path.resolve();
if (path.dirname(output) !== workspace || path.basename(output) !== "dist")
  throw new Error("Unsafe output directory");
await rm(output, { recursive: true, force: true });
await mkdir(output, { recursive: true });
for (const file of [
  "index.html",
  "styles.css",
  "app.js",
  "data.js",
  "store.js",
  "assets",
]) {
  await cp(file, path.join(output, file), { recursive: true });
}
await writeFile("dist/.nojekyll", "");
const assets = await readdir("dist/assets");
const html = await readFile("dist/index.html", "utf8");
for (const match of html.matchAll(/(?:src|href)="(\.\/[^"#]+)"/g)) {
  await readFile(path.resolve(output, match[1]));
}
if (!html.includes("./app.js") || assets.length < 16)
  throw new Error("Incomplete build");
console.log(
  `Built static site: ${path.resolve("dist")} (${assets.length} image assets).`,
);
