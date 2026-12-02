const fs = require("node:fs");
const path = require("node:path");
const sharp = require("../.cache/asset-tools/node_modules/sharp");
(async () => {
  const dir = path.resolve(__dirname, "../assets");
  const report = [];
  for (const name of fs
    .readdirSync(dir)
    .filter((n) => n.endsWith("-whole.webp"))) {
    const whole = await sharp(path.join(dir, name))
      .ensureAlpha()
      .raw()
      .toBuffer({ resolveWithObject: true });
    const bitten = await sharp(
      path.join(dir, name.replace("-whole", "-bitten")),
    )
      .ensureAlpha()
      .raw()
      .toBuffer({ resolveWithObject: true });
    if (
      whole.info.width !== bitten.info.width ||
      whole.info.height !== bitten.info.height
    )
      throw Error(`Pair frame mismatch: ${name}`);
    let unchanged = 0,
      compared = 0,
      transparent = 0;
    for (let y = 0; y < whole.info.height; y++)
      for (let x = 0; x < whole.info.width; x++) {
        const i = (y * whole.info.width + x) * 4;
        if (whole.data[i + 3] === 0) transparent++;
        if (
          x < whole.info.width * 0.4 &&
          whole.data[i + 3] === 255 &&
          bitten.data[i + 3] === 255
        ) {
          compared++;
          if (
            [0, 1, 2].every(
              (c) => Math.abs(whole.data[i + c] - bitten.data[i + c]) <= 1,
            )
          )
            unchanged++;
        }
      }
    const stability = unchanged / compared;
    report.push({
      id: name.replace("-whole.webp", ""),
      width: whole.info.width,
      height: whole.info.height,
      unchangedOutsideBite: stability,
      transparentPixels: transparent,
    });
    if (stability < 0.98 || transparent < 1000)
      throw Error(`Photograph stability failed: ${name} (${stability})`);
  }
  fs.writeFileSync(
    path.resolve(__dirname, "../.cache/asset-verification.json"),
    JSON.stringify(report, null, 2),
  );
  const thumb = await sharp(path.join(dir, "pistachio-bitten.webp"))
    .resize(600)
    .flatten({ background: "#f8edef" })
    .png()
    .toBuffer();
  fs.writeFileSync(
    path.resolve(__dirname, "../.cache/pistachio-cutout-check.png"),
    thumb,
  );
  console.log(JSON.stringify(report));
})();
