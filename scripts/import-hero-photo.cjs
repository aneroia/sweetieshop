const sharp = require("../.cache/asset-tools/node_modules/sharp");
const fs = require("node:fs");
const path = require("node:path");
const input = process.argv[2];
if (!input) throw Error("Pass the generated photo path.");
(async () => {
  const source = path.resolve(
    __dirname,
    "../design/hero-options-v2/03-dessert-table-photo.png",
  );
  fs.copyFileSync(input, source);
  await sharp(source)
    .resize({ width: 2000, withoutEnlargement: true })
    .webp({ quality: 92, effort: 6 })
    .toFile(path.resolve(__dirname, "../assets/hero-dessert-table.webp"));
  console.log(
    await sharp(source)
      .metadata()
      .then(({ width, height }) => ({ width, height })),
  );
})();
