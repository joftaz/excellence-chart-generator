// Generates the web-sized WebP preview next to each full-resolution ranking PNG in public/rankings,
// and all-graphs.zip with every PNG (the "הורדת הגרפים" button).
// Run after adding or replacing a PNG: npm run rankings:previews
import { readFile, readdir, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { zipSync } from "fflate";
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

  // PNGs are already compressed, so store them (level 0).
  const entries = await Promise.all(files.map(async (f) => [f, new Uint8Array(await readFile(join(DIR, f)))] as const));
  await writeFile(join(DIR, "all-graphs.zip"), zipSync(Object.fromEntries(entries), { level: 0 }));
  console.log(`all-graphs.zip  ${files.length} graphs`);
}

main();
