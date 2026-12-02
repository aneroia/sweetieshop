const fs = require("node:fs/promises");
const sharp = require("../.cache/asset-tools/node_modules/sharp");
async function main() {
  const folder = "design/dessert-gallery-wide-v1";
  const menuFile = "design/dessert-catalog-v2/menu.json";
  const menu = JSON.parse(await fs.readFile(menuFile, "utf8"));
  const preservation = [];
  for (const product of menu) {
    const backdrop = await sharp(`${folder}/${product.id}-outpaint.png`)
      .resize(1280, 800, { fit: "fill" })
      .removeAlpha()
      .raw()
      .toBuffer();
    for (const [source, field, suffix] of [
      [product.image, "galleryImage", ""],
      ...(product.cutaway
        ? [[product.cutaway, "galleryCutaway", "-cutaway"]]
        : []),
    ]) {
      const foreground = await sharp(source).removeAlpha().raw().toBuffer();
      const wide = Buffer.from(backdrop);
      // Match the exposure of the new side margins to each original edge.
      // The entire approved 800x800 photograph is copied without modification.
      for (let y = 0; y < 800; y++) {
        for (const right of [false, true]) {
          const firstRow = Math.max(0, y - 12), lastRow = Math.min(799, y + 12);
          const difference = [0, 1, 2].map(c => {
            let sum = 0;
            for (let row = firstRow; row <= lastRow; row++)
              sum += foreground[(row * 800 + (right ? 799 : 0)) * 3 + c]
                - backdrop[(row * 1280 + (right ? 1040 : 239)) * 3 + c];
            return sum / (lastRow - firstRow + 1);
          });
          for (let i = 0; i < 240; i++) {
            const x = right ? 1040 + i : 239 - i;
            const t = 1 - i / 239;
            const weight = t * t * (3 - 2 * t);
            for (let c = 0; c < 3; c++) {
              const pixel = (y * 1280 + x) * 3 + c;
              wide[pixel] = Math.max(
                0,
                Math.min(
                  255,
                  Math.round(backdrop[pixel] + difference[c] * weight),
                ),
              );
            }
          }
        }
        foreground.copy(
          wide,
          (y * 1280 + 240) * 3,
          y * 800 * 3,
          (y + 1) * 800 * 3,
        );
      }
      const target = `assets/${product.id}${suffix}-gallery.webp`;
      await sharp(wide, { raw: { width: 1280, height: 800, channels: 3 } })
        .webp({ lossless: true, effort: 6 })
        .toFile(target);
      const crop = { left: 0, top: 0, width: 800, height: 800 };
      const expected = await sharp(source)
        .extract(crop)
        .removeAlpha()
        .raw()
        .toBuffer();
      const actual = await sharp(target)
        .extract({ ...crop, left: 240 })
        .removeAlpha()
        .raw()
        .toBuffer();
      if (!expected.equals(actual))
        throw new Error(`Original photograph changed: ${target}`);
      preservation.push({
        source,
        target,
        width: 1280,
        height: 800,
        originalPixelsUnchanged: true,
      });
      product[field] = `./${target}`;
    }
    delete product.photoBackground;
    delete product.photoBackdrop;
  }
  await fs.writeFile(menuFile, JSON.stringify(menu, null, 2) + "\n");
  await fs.writeFile(
    `${folder}/preservation-check.json`,
    JSON.stringify(preservation, null, 2) + "\n",
  );
  console.log(
    `Imported ${preservation.length} wide gallery photographs; original dessert pixels preserved exactly.`,
  );
}
main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
