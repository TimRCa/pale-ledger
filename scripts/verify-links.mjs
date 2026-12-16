#!/usr/bin/env node
/**
 * Checks the external links the app generates against the live sites.
 *
 *  1. Downloads the interactive map's public marker list and compares it with
 *     tests/fixtures/imap-marker-ids.json, the snapshot the unit tests check every
 *     `markers` id in the dataset against. Missing ids mean a deep link would break.
 *  2. Requests every area page (https://hollowknightinteractivemap.com/areas/<slug>).
 *  3. Optionally (--wiki) requests every distinct wiki page. hollowknight.wiki sits
 *     behind bot protection, so failures there are reported but never fatal.
 *
 * Usage: npm run verify:links [-- --update] [-- --wiki]
 *   --update  rewrite the marker snapshot from the live list (then run `npm test`).
 *
 * Only plain data is downloaded and parsed as JSON/text; nothing fetched is executed.
 */
import { readFile, writeFile, readdir } from 'node:fs/promises';
import { join } from 'node:path';

const MAP = 'https://hollowknightinteractivemap.com';
const SNAPSHOT = new URL('../tests/fixtures/imap-marker-ids.json', import.meta.url);
const DATA_DIR = new URL('../src/lib/data/', import.meta.url);
const args = new Set(process.argv.slice(2));
const UA = { 'user-agent': 'pale-ledger-link-check' };

async function listTs(dir) {
	const out = [];
	for (const e of await readdir(dir, { withFileTypes: true })) {
		const p = join(dir.pathname ?? dir, e.name);
		if (e.isDirectory()) out.push(...(await listTs(new URL(e.name + '/', dir))));
		else if (e.name.endsWith('.ts')) out.push(p);
	}
	return out;
}

async function status(url) {
	try {
		const res = await fetch(url, { method: 'GET', redirect: 'follow', headers: UA });
		return res.status;
	} catch (e) {
		return `error: ${e.cause?.code ?? e.message}`;
	}
}

let failed = false;

// 1. Marker ids
const live = await fetch(`${MAP}/data/markers.json`, { headers: UA }).then((r) => {
	if (!r.ok) throw new Error(`markers.json: HTTP ${r.status}`);
	return r.json();
});
const liveList = Array.isArray(live) ? live : Object.values(live.markers ?? live);
const liveIds = new Set(liveList.map((m) => m.id).filter((id) => typeof id === 'string'));
const snapshot = JSON.parse(await readFile(SNAPSHOT, 'utf8'));
const gone = snapshot.filter((id) => !liveIds.has(id));
const added = [...liveIds].filter((id) => !snapshot.includes(id));
console.log(`Map markers: ${liveIds.size} live, ${snapshot.length} in snapshot, ${gone.length} removed, ${added.length} new.`);
if (gone.length) {
	console.log('  Removed from the live map:', gone.join(', '));
	failed = true;
}
if (args.has('--update')) {
	await writeFile(SNAPSHOT, JSON.stringify([...liveIds].sort(), null, 0).replaceAll(',', ',\n').replace('[', '[\n').replace(/]$/, '\n]') + '\n');
	console.log('  Snapshot updated. Run `npm test` to see which dataset markers no longer exist.');
}

// 2. Area pages and 3. wiki pages: read the slugs straight from the data sources.
const files = await listTs(DATA_DIR);
const text = (await Promise.all(files.map((f) => readFile(f, 'utf8')))).join('\n');
const slugs = [...new Set([...text.matchAll(/mapSlug: '([^']+)'/g)].map((m) => m[1]))];
for (const slug of slugs) {
	const s = await status(`${MAP}/areas/${slug}`);
	if (s !== 200) {
		console.log(`  Area page ${slug}: ${s}`);
		failed = true;
	}
}
console.log(`Area pages: ${slugs.length} checked.`);

if (args.has('--wiki')) {
	const titles = [...new Set([...text.matchAll(/wiki: '((?:[^'\\]|\\.)+)'/g), ...text.matchAll(/wiki: "([^"]+)"/g)].map((m) => m[1].replaceAll("\\'", "'")))];
	let bad = 0;
	for (const t of titles) {
		const s = await status(`https://hollowknight.wiki/w/${encodeURI(t.replaceAll(' ', '_'))}`);
		if (s !== 200) {
			bad++;
			console.log(`  Wiki ${t}: ${s}`);
		}
	}
	console.log(`Wiki pages: ${titles.length} checked, ${bad} not confirmed (bot protection can cause false failures).`);
}

console.log(failed ? 'Link check found problems.' : 'All map links OK.');
process.exit(failed ? 1 : 0);
