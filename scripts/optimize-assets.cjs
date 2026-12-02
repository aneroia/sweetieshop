const fs = require("node:fs");
const path = require("node:path");
const sharp = require("../.cache/asset-tools/node_modules/sharp");
(async () => {
  const dir = path.resolve(__dirname, "../assets");
  for (const name of fs.readdirSync(dir).filter((n) => n.endsWith(".png"))) {
    const cookie = /-(whole|bitten)\.png$/.test(name);
    const input = path.join(dir, name),
      output = input.replace(/\.png$/, ".webp");
    await sharp(input)
      .resize({
        width: cookie
          ? 1000
          : name === "logo.png"
            ? 630
            : name === "favicon.png"
              ? 96
              : 500,
        withoutEnlargement: true,
      })
      .webp({ lossless: true, effort: 6 })
      .toFile(output);
    fs.unlinkSync(input);
  }
  for (const name of ["app.js", "data.js", "index.html"]) {
    const file = path.resolve(__dirname, "..", name);
    let code = fs.readFileSync(file, "utf8");
    code = code.replaceAll(".png", ".webp");
    if (name === "index.html") code = code.replace("image/png", "image/webp");
    fs.writeFileSync(file, code);
  }
  console.log("Lossless WebP assets ready.");
})();
