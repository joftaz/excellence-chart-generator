// Generates the web-sized WebP preview next to each full-resolution ranking PNG in public/rankings.
// Run after adding or replacing a PNG: npm run rankings:previews
import { readdir } from "node:fs/promises";
import { join } from "node:path";
import sharp from "sharp";

const DIR = join(process.cwd(), "public/rankings");
const PREVIEW_WIDTH = 2400;

async function main() {
  const files = (await readdir(DIR)).filter((f) => f.endsWith(".png"));
  for (const file of files) {
    const out = file.replace(/\.png$/, ".webp");
    const info = await sharp(join(DIR, file)).resize({ width: PREVIEW_WIDTH }).webp({ quality: 85 }).toFile(join(DIR, out));
    console.log(`${out}  ${info.width}×${info.height}  ${Math.round(info.size / 1024)} KB`);
  }
}

main();
