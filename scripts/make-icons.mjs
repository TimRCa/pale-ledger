// Renders static/icons/favicon.svg to the PNG sizes the manifest needs, using Playwright's Chromium.
import { chromium } from 'playwright';
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

const dir = fileURLToPath(new URL('../static/icons/', import.meta.url));
const svg = await readFile(dir + 'favicon.svg', 'utf8');
const browser = await chromium.launch();
const page = await browser.newPage();
const jobs = [
	{ file: 'icon-192.png', size: 192, pad: 0 },
	{ file: 'icon-512.png', size: 512, pad: 0 },
	{ file: 'icon-maskable-512.png', size: 512, pad: 0.12 },
	{ file: 'apple-touch-icon.png', size: 180, pad: 0 }
];
for (const j of jobs) {
	await page.setViewportSize({ width: j.size, height: j.size });
	const inner = Math.round(j.size * (1 - 2 * j.pad));
	await page.setContent(
		`<html><body style="margin:0;background:#0b0f17;display:grid;place-items:center;width:${j.size}px;height:${j.size}px">` +
			`<div style="width:${inner}px;height:${inner}px">${svg.replace('<svg ', `<svg width="${inner}" height="${inner}" `)}</div></body></html>`
	);
	await page.screenshot({ path: dir + j.file, omitBackground: false });
	console.log('wrote', j.file);
}
await browser.close();
