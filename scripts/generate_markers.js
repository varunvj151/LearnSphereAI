import fs from 'node:fs/promises';
import path from 'node:path';
import QRCode from 'qrcode';

const outDir = path.resolve('frontend/public/markers');
await fs.mkdir(outDir, { recursive: true });

const markers = [
  {
    file: 'heart-marker.svg',
    payload: 'learnsphere:human-heart',
    title: 'Human Heart Anatomy AR',
  },
  {
    file: 'earth-marker.svg',
    payload: 'learnsphere:planet-earth',
    title: 'Planet Earth Globe AR',
  },
];

for (const m of markers) {
  const svg = await QRCode.toString(m.payload, {
    type: 'svg',
    errorCorrectionLevel: 'H',
    margin: 3,
    width: 360,
    color: { dark: '#0f172a', light: '#ffffff' },
  });
  await fs.writeFile(path.join(outDir, m.file), svg, 'utf8');
  console.log(`Generated ${m.file} -> ${m.payload}`);
}
