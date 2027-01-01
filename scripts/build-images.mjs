import sharp from 'sharp';
import { mkdirSync, rmSync } from 'node:fs';

const SRC = process.argv[2] || 'public/assets/raghav-studio.jpg';
const OUT = 'public/assets';
mkdirSync(OUT, { recursive: true });

rmSync(`${OUT}/Sushmita_Dasari_Resume.pdf`, { force: true });

const { data: rgb, info } = await sharp(SRC).toColorspace('srgb').removeAlpha().raw().toBuffer({ resolveWithObject: true });
const { width, height, channels } = info;
const total = width * height;

const visited = new Uint8Array(total);
const queue = new Int32Array(total);
let head = 0;
let tail = 0;

const isBg = (idx) => {
  const o = idx * channels;
  const r = rgb[o];
  const g = rgb[o + 1];
  const b = rgb[o + 2];
  const mx = Math.max(r, g, b);
  const mn = Math.min(r, g, b);
  return mx < 22 && mx - mn < 10;
};

const enqueue = (idx) => {
  if (!visited[idx] && isBg(idx)) {
    visited[idx] = 1;
    queue[tail++] = idx;
  }
};

// Flood-fill strictly from outer edges so interior dark regions stay 100% intact
for (let x = 0; x < width; x++) {
  enqueue(x);
  enqueue((height - 1) * width + x);
}
for (let y = 0; y < height; y++) {
  enqueue(y * width);
  enqueue(y * width + (width - 1));
}

while (head < tail) {
  const idx = queue[head++];
  const x = idx % width;
  const y = (idx - x) / width;
  if (x > 0) enqueue(idx - 1);
  if (x < width - 1) enqueue(idx + 1);
  if (y > 0) enqueue(idx - width);
  if (y < height - 1) enqueue(idx + width);
}

// Clean up any isolated tiny dark pocket directly adjacent to background (1-pass de-fringe)
const alpha = new Uint8Array(total);
for (let i = 0; i < total; i++) {
  alpha[i] = visited[i] ? 0 : 255;
}

// Soft 3x3 feather only on boundary pixels in pure JS (guarantees exact 1-channel indexing)
const smoothAlpha = new Uint8Array(total);
for (let y = 0; y < height; y++) {
  for (let x = 0; x < width; x++) {
    const idx = y * width + x;
    if (visited[idx]) {
      smoothAlpha[idx] = 0;
      continue;
    }
    let bgNeighbors = 0;
    for (let dy = -1; dy <= 1; dy++) {
      const ny = y + dy;
      if (ny < 0 || ny >= height) continue;
      for (let dx = -1; dx <= 1; dx++) {
        const nx = x + dx;
        if (nx < 0 || nx >= width) continue;
        if (visited[ny * width + nx]) bgNeighbors++;
      }
    }
    smoothAlpha[idx] = bgNeighbors > 0 ? Math.max(40, 255 - bgNeighbors * 26) : 255;
  }
}

// Compute tight horizontal/top crop bounds around foreground (keep bottom edge)
let minX = width;
let maxX = 0;
let minY = height;
for (let y = 0; y < height; y++) {
  for (let x = 0; x < width; x++) {
    if (!visited[y * width + x]) {
      if (x < minX) minX = x;
      if (x > maxX) maxX = x;
      if (y < minY) minY = y;
    }
  }
}

const padX = Math.round((maxX - minX) * 0.04);
const padTop = Math.round((height - minY) * 0.06);
const cropLeft = Math.max(0, minX - padX);
const cropRight = Math.min(width - 1, maxX + padX);
const cropTop = Math.max(0, minY - padTop);
const cropWidth = cropRight - cropLeft + 1;
const cropHeight = height - cropTop;

const rgba = Buffer.alloc(total * 4);
for (let i = 0; i < total; i++) {
  const o = i * channels;
  rgba[i * 4] = rgb[o];
  rgba[i * 4 + 1] = rgb[o + 1];
  rgba[i * 4 + 2] = rgb[o + 2];
  rgba[i * 4 + 3] = smoothAlpha[i];
}

const cutout = await sharp(rgba, { raw: { width, height, channels: 4 } })
  .extract({ left: cropLeft, top: cropTop, width: cropWidth, height: cropHeight })
  .png()
  .toBuffer();

for (const w of [1100, 720, 420]) {
  await sharp(cutout).resize({ width: w }).webp({ quality: 88, alphaQuality: 92 }).toFile(`${OUT}/portrait-${w}.webp`);
}

// Social share image (1200x630)
const portrait = await sharp(cutout).resize({ height: 550 }).png().toBuffer();
await sharp({ create: { width: 1200, height: 630, channels: 4, background: '#07070a' } })
  .composite([
    {
      input: Buffer.from(`<svg width="1200" height="630" xmlns="http://www.w3.org/2000/svg">
        <defs><radialGradient id="g" cx="78%" cy="45%" r="45%"><stop offset="0" stop-color="#e5132b" stop-opacity="0.45"/><stop offset="1" stop-color="#e5132b" stop-opacity="0"/></radialGradient></defs>
        <rect width="1200" height="630" fill="url(#g)"/>
      </svg>`),
    },
    { input: portrait, left: 500, top: 80 },
    {
      input: Buffer.from(`<svg width="1200" height="630" xmlns="http://www.w3.org/2000/svg">
        <text x="64" y="290" font-family="Impact, 'Arial Narrow', sans-serif" font-size="132" fill="#f4f1ec" letter-spacing="4">RAGHAV</text>
        <text x="68" y="342" font-family="Helvetica, Arial, sans-serif" font-weight="700" font-size="24" fill="#ff3d5a" letter-spacing="16">THE SERIES</text>
        <text x="68" y="408" font-family="Helvetica, Arial, sans-serif" font-weight="600" font-size="17" fill="#a7a6ad" letter-spacing="4">SOFTWARE ENGINEER • FULL-STACK • AI</text>
      </svg>`),
    },
  ])
  .jpeg({ quality: 86 })
  .toFile(`${OUT}/og-image.jpg`);

console.log('Raghav studio portrait assets built cleanly');
