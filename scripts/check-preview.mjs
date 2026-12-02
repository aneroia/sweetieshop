import { products } from "../data.js";
const origin = process.argv[2] || "http://127.0.0.1:4173";
const files = [
  "",
  "styles.css",
  "app.js",
  "data.js",
  "store.js",
  "assets/logo.webp",
  "assets/favicon.webp",
  "assets/shopping-basket.svg",
  "assets/filling-hint-flower.svg",
  "assets/fonts/manrope.ttf",
  "assets/fonts/lora-regular.ttf",
  "assets/fonts/lora-italic.ttf",
  "assets/fonts/manrope-license.txt",
  "assets/fonts/lora-license.txt",
  ...products.flatMap((p) =>
    [p.image, p.bitten, p.cutaway, p.galleryImage, p.galleryCutaway]
      .filter(Boolean)
      .map((s) => s.slice(2)),
  ),
];
let checked = 0;
for (const base of ["/", "/SweetieShop/"]) {
  for (const file of files) {
    const url = `${origin}${base}${file}`;
    const response = await fetch(url);
    if (!response.ok) throw new Error(`${response.status}: ${url}`);
    if (
      file.endsWith(".js") &&
      !response.headers.get("content-type")?.includes("javascript")
    )
      throw new Error(`Wrong MIME: ${url}`);
    await response.arrayBuffer();
    checked++;
  }
}
console.log(
  `HTTP preview: ${checked} routes and assets passed at root and repository subpath.`,
);
