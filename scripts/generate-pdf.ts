import { chromium } from '@playwright/test';
import { mkdir } from 'node:fs/promises';
import { resolve } from 'node:path';

const [url, output = 'exports/gincana.pdf'] = process.argv.slice(2);
if (!url) throw new Error('Usage: pnpm pdf <print-url> [output.pdf]');

const outputPath = resolve(output);
await mkdir(resolve(outputPath, '..'), { recursive: true });
const browser = await chromium.launch({ headless: true });
try {
	const page = await browser.newPage();
	await page.goto(url, { waitUntil: 'networkidle' });
	await page.emulateMedia({ media: 'print' });
	await page.pdf({ path: outputPath, format: 'A4', printBackground: true, preferCSSPageSize: true });
	console.log(`PDF generated at ${outputPath}`);
} finally {
	await browser.close();
}
