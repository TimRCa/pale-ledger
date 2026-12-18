// Renders the app-shortcut icons the manifest lists (long-press the installed app's icon on Android):
// the same line icons as the bottom nav, drawn on the Dream Nail silhouette plate. Uses Playwright's Chromium.
//
// Two kinds per shortcut:
// - "any": the round plate on a transparent ground, for launchers that show the picture as it is.
// - "maskable": full-bleed Dream Ground with the glyph inside the central safe zone, for launchers
//   that cut every shortcut icon to their own shape.
import { chromium } from 'playwright';
import { fileURLToPath } from 'node:url';

const dir = fileURLToPath(new URL('../static/icons/', import.meta.url));

// Paths copied from src/lib/ui/Icon.svelte (24×24, original artwork).
const GLYPHS = {
	search: 'M11 4a7 7 0 100 14 7 7 0 000-14zM20 20l-4-4',
	tracker: 'M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z'
};

// Dream Nail colours (DESIGN.md): the plate's radial from Surface High to Surface, a Hairline Strong rim,
// the glyph in Lavender Bright, the ground in Dream Ground lifted by the Dream Glow.
const plate = (size) => `
	<div style="width:${size}px;height:${size}px;border-radius:50%;box-sizing:border-box;border:${Math.max(1, size / 48)}px solid #352b45;
		background:radial-gradient(circle at 50% 42%, #262033, #141019 72%);display:grid;place-items:center">`;
const glyph = (name, size) =>
	`<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="#e9e2ff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="${GLYPHS[name]}"/></svg>`;

const browser = await chromium.launch();
const page = await browser.newPage();
for (const name of Object.keys(GLYPHS)) {
	for (const size of [96, 192]) {
		await page.setViewportSize({ width: size, height: size });
		await page.setContent(
			`<html><body style="margin:0;background:transparent;display:grid;place-items:center;width:${size}px;height:${size}px">` +
				`${plate(size)}${glyph(name, Math.round(size * 0.46))}</div></body></html>`
		);
		await page.screenshot({ path: `${dir}shortcut-${name}-${size}.png`, omitBackground: true });
		console.log('wrote', `shortcut-${name}-${size}.png`);
	}
	// Maskable: the safe zone is the central circle of 80% diameter; the plate fills 72% and the glyph 36%.
	const size = 192;
	await page.setViewportSize({ width: size, height: size });
	await page.setContent(
		`<html><body style="margin:0;width:${size}px;height:${size}px;display:grid;place-items:center;` +
			`background:radial-gradient(120% 90% at 50% 0%, #1d1530 0%, #0d0a13 70%)">` +
			`${plate(Math.round(size * 0.72))}${glyph(name, Math.round(size * 0.36))}</div></body></html>`
	);
	await page.screenshot({ path: `${dir}shortcut-${name}-maskable-192.png`, omitBackground: false });
	console.log('wrote', `shortcut-${name}-maskable-192.png`);
}
await browser.close();
