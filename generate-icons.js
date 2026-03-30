// Скрипт для генерации PNG-иконок из SVG
// Запуск: node generate-icons.js

const fs = require('fs');
const path = require('path');

const sizes = [16, 32, 48, 64, 128, 256, 512];

function generateSVG(size) {
  const padding = Math.round(size * 0.15);
  const inner = size - padding * 2;
  const radius = Math.round(size * 0.18);
  const pencilSize = Math.round(inner * 0.55);
  const cx = size / 2;
  const cy = size / 2;

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">
  <defs>
    <linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" style="stop-color:#6c5ce7"/>
      <stop offset="100%" style="stop-color:#a855f7"/>
    </linearGradient>
  </defs>
  <rect width="${size}" height="${size}" rx="${radius}" fill="url(#bg)"/>
  <g transform="translate(${cx - pencilSize/2}, ${cy - pencilSize/2})">
    <path d="M${pencilSize * 0.75} ${pencilSize * 0.04}L${pencilSize * 0.96} ${pencilSize * 0.25}L${pencilSize * 0.29} ${pencilSize * 0.92}L${pencilSize * 0.04} ${pencilSize * 0.96}L${pencilSize * 0.08} ${pencilSize * 0.71}Z"
          fill="none" stroke="white" stroke-width="${Math.max(1.5, size * 0.04)}" stroke-linecap="round" stroke-linejoin="round"/>
    <line x1="${pencilSize * 0.04}" y1="${pencilSize * 0.96}" x2="${pencilSize * 0.96}" y2="${pencilSize * 0.96}"
          stroke="white" stroke-width="${Math.max(1.5, size * 0.04)}" stroke-linecap="round"/>
  </g>
</svg>`;
}

const iconsDir = path.join(__dirname, 'icons');

sizes.forEach(size => {
  const svg = generateSVG(size);
  const filename = `favicon-${size}x${size}.svg`;
  fs.writeFileSync(path.join(iconsDir, filename), svg);
  console.log(`Created: ${filename}`);
});

// Создаём также favicon.ico как SVG (браузеры поддерживают)
fs.writeFileSync(path.join(iconsDir, 'favicon.ico'), generateSVG(16));
console.log('Created: favicon.ico');

console.log('\nИконки созданы как SVG. Для полной поддержки PWA конвертируйте в PNG:');
console.log('  Используйте https://convertio.co или https://favicon.io');
console.log('  Или установите sharp: npm install sharp');
