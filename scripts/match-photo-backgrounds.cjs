const fs = require("node:fs/promises");
const sharp = require("../.cache/asset-tools/node_modules/sharp");
async function main() {
  const file = "design/dessert-catalog-v2/menu.json";
  const menu = JSON.parse(await fs.readFile(file, "utf8"));
  for (const product of menu) {
    const { width, height } = await sharp(product.image).metadata();
    const size = Math.max(1, Math.floor(Math.min(width, height) * 0.04));
    const means = [];
    for (const [left, top] of [
      [0, 0],
      [width - size, 0],
      [0, height - size],
      [width - size, height - size],
    ]) {
      const { data, info } = await sharp(product.image)
        .extract({ left, top, width: size, height: size })
        .removeAlpha()
        .raw()
        .toBuffer({ resolveWithObject: true });
      const sums = [0, 0, 0];
      for (let pixel = 0; pixel < data.length; pixel += info.channels)
        for (let channel = 0; channel < 3; channel++)
          sums[channel] += data[pixel + channel];
      means.push(sums.map((sum) => sum / (info.width * info.height)));
    }
    product.photoBackground =
      "#" +
      [0, 1, 2]
        .map((channel) =>
          Math.round(
            means.reduce((sum, c) => sum + c[channel], 0) / means.length,
          )
            .toString(16)
            .padStart(2, "0"),
        )
        .join("");
    const { data, info } = await sharp(product.image)
      .removeAlpha()
      .raw()
      .toBuffer({ resolveWithObject: true });
    const gradients = [];
    for (const right of [false, true]) {
      const stops = [];
      for (const fraction of [0, 0.25, 0.5, 0.75, 1]) {
        const top = Math.min(
          height - size,
          Math.max(0, Math.round(fraction * height - size / 2)),
        );
        const left = right ? width - size : 0;
        const sums = [0, 0, 0];
        for (let y = top; y < top + size; y++)
          for (let x = left; x < left + size; x++)
            for (let channel = 0; channel < 3; channel++)
              sums[channel] += data[(y * width + x) * info.channels + channel];
        const color =
          "#" +
          sums
            .map((sum) =>
              Math.round(sum / (size * size))
                .toString(16)
                .padStart(2, "0"),
            )
            .join("");
        stops.push(`${color} ${fraction * 100}%`);
      }
      gradients.push(
        `linear-gradient(to bottom, ${stops.join(", ")}) ${right ? "right" : "left"} / 50% 100% no-repeat`,
      );
    }
    product.photoBackdrop = gradients.join(", ");
  }
  await fs.writeFile(file, JSON.stringify(menu, null, 2) + "\n");
  console.log("Matched gallery backgrounds to the ten dessert photographs.");
}
main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
