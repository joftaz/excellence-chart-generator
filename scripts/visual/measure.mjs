// Usage: node scripts/visual/measure.mjs <url> <width> '<selector>' ['<selector>' …]
// Prints [left, top, right, bottom] (page coordinates, px) of the first match of each selector.
import { chromium } from "playwright-core";

const [url, width, ...selectors] = process.argv.slice(2);
if (!url || !width || !selectors.length) throw new Error("Usage: measure.mjs <url> <width> <selector>…");

const browser = await chromium.launch({ executablePath: process.env.CHROME_EXE, args: ["--no-sandbox"] });
const page = await browser.newPage({ viewport: { width: +width, height: 1000 } });
await page.goto(url);
await page.waitForLoadState("networkidle");
await page.waitForTimeout(800);
for (const selector of selectors) {
  const box = await page.evaluate((sel) => {
    const el = document.querySelector(sel);
    if (!el) return null;
    const r = el.getBoundingClientRect();
    return [r.left, r.top + scrollY, r.right, r.bottom + scrollY].map(Math.round);
  }, selector);
  console.log(selector, box ?? "NOT FOUND");
}
console.log("page height", await page.evaluate(() => document.documentElement.scrollHeight));
await browser.close();
