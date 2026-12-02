const sharp = require('../.cache/asset-tools/node_modules/sharp');
const fs = require('node:fs/promises');
async function main() {
  const folder = 'design/raspberry-cake-matched-v1';
  const pictures = [];
  for (const suffix of ['', '-cutaway']) {
    const raw = `${folder}/raspberry-cake${suffix}.png`;
    await fs.access(raw);
    await fs.copyFile(`assets/raspberry-cake${suffix}.webp`, `${folder}/before${suffix}.webp`);
    await sharp(raw).resize(800, 800).webp({quality: 91, effort: 6})
      .toFile(`assets/raspberry-cake${suffix}.webp`);
    pictures.push(await sharp(raw).resize(700, 700).png().toBuffer());
  }
  await sharp({create: {width: 1424, height: 700, channels: 3, background: '#fbfaf7'}})
    .composite(pictures.map((input, i) => ({input, left: i * 724, top: 0})))
    .webp({quality: 92}).toFile(`${folder}/comparison.webp`);
  console.log('Imported matched raspberry cake photographs and saved comparison.');
}
main().catch(error => {console.error(error); process.exitCode = 1;});
