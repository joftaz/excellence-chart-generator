// Usage: node scripts/visual/shot.mjs <url> <out.png> [width=1680] [height=900]   (needs CHROME_EXE, see setup-chromium.sh)
import { chromium } from "playwright-core";

const [url, out, width = "1680", height = "900"] = process.argv.slice(2);
if (!url || !out) throw new Error("Usage: shot.mjs <url> <out.png> [width] [height]");

const browser = await chromium.launch({ executablePath: process.env.CHROME_EXE, args: ["--no-sandbox"] });
const page = await browser.newPage({ viewport: { width: +width, height: +height } });
await page.goto(url);
await page.waitForLoadState("networkidle");
await page.waitForTimeout(800);
await page.screenshot({ path: out, fullPage: true });
await browser.close();
console.log(`saved ${out}`);
