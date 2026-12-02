// The Natuurhout logo with its tagline in text, so the tagline can change
// (Xander, Dec 2026: "scherpe prijzen kastanjehout" → TAGLINE). The WordPress
// original stays untouched under public/wp-content/ (legacy pages, Google
// Images); the site uses public/logo-natuurhout.png. Then run
// node scripts/build-logo-light.mjs and node scripts/build-email-assets.mjs.
//   node scripts/build-logo.mjs ["tagline"] [output]
import sharp from "sharp";

const SOURCE = "public/wp-content/uploads/2016/01/logo-natuurhout-new-1.png";
const TAGLINE = process.argv[2] ?? "scherpe prijzen tuinafsluitingen";
const OUT = process.argv[3] ?? "public/logo-natuurhout.png";

// The original tagline: x 129-527, ascenders from y 79, baseline y 100, colour #565448,
// a light grotesque: Inter Light 29 px with a little letter-spacing.
const AREA = { left: 126, top: 76, bottom: 107 };
const X = 129;
const BASELINE = 100;
const RIGHT = 527; // the right edge of "NATUURHOUT"
const SIZE = 28.5;
const SPACING = 0.6;
const FONT = "Inter";
const WEIGHT = 300;

const text = (size, spacing) =>
  `<text x="${X}" y="${BASELINE}" font-family="${FONT}" font-weight="${WEIGHT}" font-size="${size}" letter-spacing="${spacing}" fill="#565448">${TAGLINE}</text>`;

async function width(svgText, w, h) {
  const { data, info } = await sharp(Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}">${svgText}</svg>`)).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  let max = -1;
  for (let y = 0; y < info.height; y++) for (let x = 0; x < info.width; x++) if (data[(y * info.width + x) * 4 + 3] > 60) max = Math.max(max, x);
  return max;
}

const base = sharp(SOURCE).ensureAlpha();
const { data, info } = await base.raw().toBuffer({ resolveWithObject: true });
// Clear the old tagline (the swirl ends left of AREA.left).
for (let y = AREA.top; y < Math.min(AREA.bottom, info.height); y++) for (let x = AREA.left; x < info.width; x++) data[(y * info.width + x) * 4 + 3] = 0;

// A longer tagline is set a little smaller, so it never runs past "NATUURHOUT".
let size = SIZE;
while (size > 20 && (await width(text(size, SPACING * (size / SIZE)), 1200, info.height)) > RIGHT) size -= 0.5;
const svg = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${info.width}" height="${info.height}">${text(size, SPACING * (size / SIZE))}</svg>`);
await sharp(data, { raw: info }).composite([{ input: svg }]).png({ compressionLevel: 9 }).toFile(OUT);
console.log(`wrote ${OUT}: "${TAGLINE}" at ${size}px`);
