const sharp = require("../.cache/asset-tools/node_modules/sharp");
const path = require("node:path");
const [id] = process.argv.slice(2);
if (!id || !/^[a-z-]+$/.test(id)) throw Error("Pass a dessert identifier.");
const root = path.resolve(__dirname, "..");
(async () => {
  await sharp(path.join(root, "design/dessert-catalog-v2", `${id}.png`))
    .resize(800, 800, { fit: "cover" })
    .webp({ quality: 91, effort: 6 })
    .toFile(path.join(root, "assets", `${id}.webp`));
  console.log(`Imported ${id}`);
})();
