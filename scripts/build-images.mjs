import sharp from 'sharp';
import { mkdirSync, rmSync } from 'node:fs';

const SRC = process.argv[2] || 'public/assets/raghav-studio.jpg';
const OUT = 'public/assets';
mkdirSync(OUT, { recursive: true });

rmSync(`${OUT}/Sushmita_Dasari_Resume.pdf`, { force: true });

const meta = await sharp(SRC).metadata();
const rawInit = await sharp(SRC).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
const { data: initialRgba, info } = rawInit;
const { width, height } = info;
const total = width * height;

// Detect whether source already ships with transparent edges
const hasNativeAlpha = Boolean(meta.hasAlpha) && initialRgba[3] < 20;

let rgbaOut = initialRgba;
let minX = width;
let maxX = 0;
let minY = height;

if (hasNativeAlpha) {
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const a = initialRgba[(y * width + x) * 4 + 3];
      if (a > 16) {
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
      }
    }
  }
} else {
  const { data: rgb, info: rgbInfo } = await sharp(SRC)
    .toColorspace('srgb')
    .removeAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });
  const channels = rgbInfo.channels;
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
    return mx <= 6 && mx - mn <= 4;
  };

  const enqueue = (idx) => {
    if (!visited[idx] && isBg(idx)) {
      visited[idx] = 1;
      queue[tail++] = idx;
    }
  };

  for (let x = 0; x < width; x++) {
    enqueue(x);
    if (x < width * 0.32 || x > width * 0.68) {
      enqueue((height - 1) * width + x);
    }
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
      if (x < minX) minX = x;
      if (x > maxX) maxX = x;
      if (y < minY) minY = y;
    }
  }

  rgbaOut = Buffer.alloc(total * 4);
  for (let i = 0; i < total; i++) {
    const o = i * channels;
    rgbaOut[i * 4] = rgb[o];
    rgbaOut[i * 4 + 1] = rgb[o + 1];
    rgbaOut[i * 4 + 2] = rgb[o + 2];
    rgbaOut[i * 4 + 3] = smoothAlpha[i];
  }
}

const padX = Math.round((maxX - minX) * 0.04);
const padTop = Math.round((height - minY) * 0.05);
const cropLeft = Math.max(0, minX - padX);
const cropRight = Math.min(width - 1, maxX + padX);
const cropTop = Math.max(0, minY - padTop);
const cropWidth = cropRight - cropLeft + 1;
const cropHeight = height - cropTop;

const cutout = await sharp(rgbaOut, { raw: { width, height, channels: 4 } })
  .extract({ left: cropLeft, top: cropTop, width: cropWidth, height: cropHeight })
  .png()
  .toBuffer();

for (const w of [1100, 720, 420]) {
  await sharp(cutout).resize({ width: w }).webp({ quality: 90, alphaQuality: 95 }).toFile(`${OUT}/portrait-${w}.webp`);
}

// Build warm cream zine-sticker silhouette outline for the collage opening frame
const { data: baseRgba, info: cInfo } = await sharp(cutout)
  .resize({ width: 720 })
  .ensureAlpha()
  .raw()
  .toBuffer({ resolveWithObject: true });
const sw = cInfo.width;
const sh = cInfo.height;
const rad = 8;
const mask = new Uint8Array(sw * sh);
for (let i = 0; i < sw * sh; i++) {
  if (baseRgba[i * 4 + 3] > 110) mask[i] = 1;
}
// Horizontal dilation pass then vertical pass for crisp circular paper border
const hDil = new Uint8Array(sw * sh);
for (let y = 0; y < sh; y++) {
  const row = y * sw;
  for (let x = 0; x < sw; x++) {
    if (!mask[row + x]) continue;
    const x0 = Math.max(0, x - rad);
    const x1 = Math.min(sw - 1, x + rad);
    for (let nx = x0; nx <= x1; nx++) hDil[row + nx] = 1;
  }
}
const stickerRgba = Buffer.alloc(sw * sh * 4);
for (let y = 0; y < sh; y++) {
  const y0 = Math.max(0, y - rad);
  const y1 = Math.min(sh - 1, y + rad);
  for (let x = 0; x < sw; x++) {
    let hit = false;
    for (let ny = y0; ny <= y1; ny++) {
      if (hDil[ny * sw + x]) {
        hit = true;
        break;
      }
    }
    if (hit) {
      const idx = (y * sw + x) * 4;
      stickerRgba[idx] = 236;
      stickerRgba[idx + 1] = 228;
      stickerRgba[idx + 2] = 213;
      stickerRgba[idx + 3] = 255;
    }
  }
}
await sharp(stickerRgba, { raw: { width: sw, height: sh, channels: 4 } })
  .webp({ quality: 90, alphaQuality: 95 })
  .toFile(`${OUT}/portrait-sticker-720.webp`);

// Clean social share banner (1200x630) using the neutral studio aesthetic
const portrait = await sharp(cutout).resize({ height: 550 }).png().toBuffer();
await sharp({ create: { width: 1200, height: 630, channels: 4, background: '#07070a' } })
  .composite([
    {
      input: Buffer.from(`<svg width="1200" height="630" xmlns="http://www.w3.org/2000/svg">
        <defs><radialGradient id="g" cx="76%" cy="48%" r="48%"><stop offset="0" stop-color="#ffffff" stop-opacity="0.12"/><stop offset="1" stop-color="#ffffff" stop-opacity="0"/></radialGradient></defs>
        <rect width="1200" height="630" fill="url(#g)"/>
      </svg>`),
    },
    { input: portrait, left: 480, top: 80 },
    {
      input: Buffer.from(`<svg width="1200" height="630" xmlns="http://www.w3.org/2000/svg">
        <text x="64" y="290" font-family="Impact, 'Arial Narrow', sans-serif" font-size="132" fill="#f4f1ec" letter-spacing="4">RAGHAV</text>
        <text x="68" y="342" font-family="Helvetica, Arial, sans-serif" font-weight="700" font-size="24" fill="#ff3d5a" letter-spacing="16">THE SERIES</text>
        <text x="68" y="408" font-family="Helvetica, Arial, sans-serif" font-weight="600" font-size="17" fill="#a7a6ad" letter-spacing="4">SOFTWARE ENGINEER • FULL-STACK • AI</text>
      </svg>`),
    },
  ])
  .jpeg({ quality: 88 })
  .toFile(`${OUT}/og-image.jpg`);

console.log(`Raghav portrait assets built cleanly (${hasNativeAlpha ? 'native-alpha' : 'edge-cutout'})`);
