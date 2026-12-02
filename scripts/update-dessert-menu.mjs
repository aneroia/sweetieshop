import { readFile, writeFile, access } from "node:fs/promises";
const menu = JSON.parse(
  await readFile("design/dessert-catalog-v2/menu.json", "utf8"),
);
for (const product of menu)
  for (const asset of [
    product.image,
    product.cutaway,
    product.galleryImage,
    product.galleryCutaway,
  ].filter(Boolean))
    await access(asset);
const data = await readFile("data.js", "utf8");
const start = data.indexOf("export const products =");
const end = data.indexOf("export const money =");
if (start < 0 || end <= start)
  throw Error("Product list boundaries not found.");
const updated =
  data.slice(0, start) +
  `export const products = [...cookies, ...${JSON.stringify(menu, null, 2)}];\n` +
  data.slice(end);
await writeFile("data.js", updated);
console.log(`Catalog: 6 cookies + ${menu.length} other desserts.`);
