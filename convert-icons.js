const sharp = require('sharp');
const fs = require('fs');
const path = require('path');

const sizes = [16, 32, 48, 64, 128, 256, 512];
const iconsDir = path.join(__dirname, 'icons');

async function convert() {
  for (const size of sizes) {
    const svgPath = path.join(iconsDir, `favicon-${size}x${size}.svg`);
    const pngPath = path.join(iconsDir, `favicon-${size}x${size}.png`);
    const svg = fs.readFileSync(svgPath);
    await sharp(svg).resize(size, size).png().toFile(pngPath);
    console.log(`Converted: favicon-${size}x${size}.png`);
  }

  // favicon.ico as 16x16 PNG
  const svg16 = fs.readFileSync(path.join(iconsDir, 'favicon-16x16.svg'));
  await sharp(svg16).resize(16, 16).png().toFile(path.join(iconsDir, 'favicon.ico'));
  console.log('Created: favicon.ico');
}

convert().catch(console.error);
