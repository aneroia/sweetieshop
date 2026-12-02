const fs = require("node:fs/promises");
const sharp = require("../.cache/asset-tools/node_modules/sharp");

async function main() {
  const version = process.argv[2] || "v1";
  if (!/^v[1-9][0-9]*$/.test(version)) throw new Error("Invalid asset version");
  const folder = `design/dessert-cutaways-${version}`;
  const ids = [
    "raspberry-cake",
    "vanilla-bento",
    "chocolate-truffle-cake",
    "vanilla-eclair",
  ];
  const images = ids.map((id) => `${id}-cutaway`);
  if (version === "v1") images.push("pistachio-choux");
  for (const id of images) {
    await sharp(`${folder}/${id}.png`)
      .resize(800, 800, { fit: "cover" })
      .webp({ quality: 91, effort: 6 })
      .toFile(`assets/${id}.webp`);
  }
  const menuPath = "design/dessert-catalog-v2/menu.json";
  const menu = JSON.parse(await fs.readFile(menuPath, "utf8"));
  for (const product of menu) {
    if (ids.includes(product.id))
      product.cutaway = `./assets/${product.id}-cutaway.webp`;
  }
  await fs.writeFile(menuPath, JSON.stringify(menu, null, 2) + "\n");
  console.log(`Imported dessert photographs from ${folder}.`);
}
main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
