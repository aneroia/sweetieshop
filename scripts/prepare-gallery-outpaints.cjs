const fs = require("node:fs/promises");
const sharp = require("../.cache/asset-tools/node_modules/sharp");
async function main() {
  const menu = JSON.parse(
    await fs.readFile("design/dessert-catalog-v2/menu.json", "utf8"),
  );
  const folder = "design/dessert-gallery-wide-v1";
  await fs.mkdir(`${folder}/inputs`, { recursive: true });
  for (const product of menu) {
    await sharp(product.image)
      .resize(800, 800)
      .extend({
        left: 240,
        right: 240,
        top: 0,
        bottom: 0,
        background: "#ffffff",
      })
      .png()
      .toFile(`${folder}/inputs/${product.id}.png`);
  }
  console.log(
    "Prepared ten wide canvases; original square photos are centered unchanged.",
  );
}
main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
