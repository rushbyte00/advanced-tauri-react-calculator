/**
 * Builds the app icon files from build/icon.svg:
 *   build/icon.png           512x512 (source for electron-builder / store)
 *   build/icon-256.png       256x256
 *   build/icon.ico           16/24/32/48/64/128/256 (Windows + Inno Setup)
 *   build/wizard-large.bmp   164x314, Inno Setup welcome panel
 *   build/wizard-small.bmp   55x55, Inno Setup corner logo
 *
 * Run with: npm run icons
 */
import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const svg = await readFile(path.join(root, "build", "icon.svg"));
const out = (name) => path.join(root, "build", name);

const ICO_SIZES = [16, 24, 32, 48, 64, 128, 256];

const pngs = await Promise.all(
  ICO_SIZES.map((size) => sharp(svg).resize(size, size).png().toBuffer())
);

await writeFile(out("icon.png"), await sharp(svg).resize(512, 512).png().toBuffer());
await writeFile(out("icon-256.png"), pngs[ICO_SIZES.indexOf(256)]);

// ICO container: 6-byte header, one 16-byte directory entry per image, then
// the PNG payloads (ICO supports PNG-compressed entries on Windows Vista+).
const header = Buffer.alloc(6);
header.writeUInt16LE(0, 0); // reserved
header.writeUInt16LE(1, 2); // type: icon
header.writeUInt16LE(ICO_SIZES.length, 4);

let offset = header.length + 16 * ICO_SIZES.length;
const entries = ICO_SIZES.map((size, i) => {
  const entry = Buffer.alloc(16);
  entry.writeUInt8(size === 256 ? 0 : size, 0); // width (0 means 256)
  entry.writeUInt8(size === 256 ? 0 : size, 1); // height
  entry.writeUInt8(0, 2); // palette colours
  entry.writeUInt8(0, 3); // reserved
  entry.writeUInt16LE(1, 4); // colour planes
  entry.writeUInt16LE(32, 6); // bits per pixel
  entry.writeUInt32LE(pngs[i].length, 8);
  entry.writeUInt32LE(offset, 12);
  offset += pngs[i].length;
  return entry;
});

await writeFile(out("icon.ico"), Buffer.concat([header, ...entries, ...pngs]));

/* ------------------------------------------------------------------ */
/* Inno Setup wizard bitmaps (24-bit BMP, as the installer requires). */
/* ------------------------------------------------------------------ */

/** Converts raw RGB pixels into an uncompressed 24-bit BMP file. */
function toBmp24(rgb, width, height) {
  const rowSize = Math.ceil((width * 3) / 4) * 4;
  const pixelSize = rowSize * height;
  const header = Buffer.alloc(54);
  header.write("BM", 0, "ascii");
  header.writeUInt32LE(54 + pixelSize, 2);
  header.writeUInt32LE(54, 10);
  header.writeUInt32LE(40, 14);
  header.writeInt32LE(width, 18);
  header.writeInt32LE(height, 22); // positive = rows stored bottom-up
  header.writeUInt16LE(1, 26);
  header.writeUInt16LE(24, 28);
  header.writeUInt32LE(pixelSize, 34);
  header.writeInt32LE(2835, 38); // 72 dpi
  header.writeInt32LE(2835, 42);

  const pixels = Buffer.alloc(pixelSize);
  for (let y = 0; y < height; y += 1) {
    const srcRow = y * width * 3;
    const dstRow = (height - 1 - y) * rowSize;
    for (let x = 0; x < width; x += 1) {
      const src = srcRow + x * 3;
      const dst = dstRow + x * 3;
      pixels[dst] = rgb[src + 2]; // B
      pixels[dst + 1] = rgb[src + 1]; // G
      pixels[dst + 2] = rgb[src]; // R
    }
  }
  return Buffer.concat([header, pixels]);
}

async function rgbOf(pipeline) {
  const { data, info } = await pipeline.raw().toBuffer({ resolveWithObject: true });
  return { data, width: info.width, height: info.height };
}

// Welcome panel: dark background, soft glow, centered logo, accent line.
const LARGE_W = 164;
const LARGE_H = 314;
const largeBackground = Buffer.from(`
<svg xmlns="http://www.w3.org/2000/svg" width="${LARGE_W}" height="${LARGE_H}">
  <defs>
    <linearGradient id="panel" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#0b0d16"/>
      <stop offset="1" stop-color="#1a1440"/>
    </linearGradient>
    <radialGradient id="glow" cx="50%" cy="30%" r="55%">
      <stop offset="0" stop-color="#6d3df5" stop-opacity="0.45"/>
      <stop offset="1" stop-color="#6d3df5" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <rect width="${LARGE_W}" height="${LARGE_H}" fill="url(#panel)"/>
  <rect width="${LARGE_W}" height="${LARGE_H}" fill="url(#glow)"/>
  <rect x="22" y="270" width="120" height="3" rx="1.5" fill="#8b5cf6" opacity="0.85"/>
  <circle cx="32" cy="290" r="3" fill="#8b5cf6" opacity="0.7"/>
  <circle cx="46" cy="290" r="3" fill="#a78bfa" opacity="0.5"/>
  <circle cx="60" cy="290" r="3" fill="#c4b5fd" opacity="0.35"/>
</svg>`);

const largeLogo = await sharp(svg).resize(108, 108).png().toBuffer();
const largePng = await sharp(largeBackground)
  .composite([{ input: largeLogo, left: 28, top: 86 }])
  .flatten({ background: "#0b0d16" })
  .png()
  .toBuffer();

const large = await rgbOf(sharp(largePng).removeAlpha());
await writeFile(out("wizard-large.bmp"), toBmp24(large.data, large.width, large.height));

// Corner logo: the icon on white, as the wizard header is light.
const SMALL = 55;
const smallPng = await sharp(svg)
  .resize(47, 47)
  .extend({ top: 4, bottom: 4, left: 4, right: 4, background: "#ffffff" })
  .flatten({ background: "#ffffff" })
  .png()
  .toBuffer();

const small = await rgbOf(sharp(smallPng).removeAlpha());
await writeFile(out("wizard-small.bmp"), toBmp24(small.data, small.width, small.height));

console.log("Icons written to build/: icon.png, icon-256.png, icon.ico, wizard-large.bmp, wizard-small.bmp");
