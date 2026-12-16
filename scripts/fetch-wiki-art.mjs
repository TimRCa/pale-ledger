/**
 * Downloads pictures from the Hollow Knight Fandom wiki and writes:
 *
 *   static/art/wiki/<slug>.webp   Pictures for bosses, Warrior Dreams, Hall of Gods statues, Grimm,
 *                                 Hunter's Journal entries, Pantheons, Colosseum trials, Geo chests and
 *                                 the White Palace, plus a picture per category that has no map icon.
 *   src/lib/data/wiki-art.ts      Item id / category → picture slug, and the wiki file each came from.
 *
 * Licence: Fandom wiki content is CC BY-SA 3.0; the pictures depict Team Cherry's game art and are
 * used small, to identify things. See README → Sources and licences.
 *
 * Usage: node --import ./scripts/ts-register.mjs scripts/fetch-wiki-art.mjs   (npm run art)
 * Behind an HTTP proxy: NODE_USE_ENV_PROXY=1
 */
import sharp from 'sharp';
import { mkdir, rm, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { ITEMS } from '../src/lib/data/index.ts';

const API = 'https://hollowknight.fandom.com/api.php';
const UA = { 'user-agent': 'pale-ledger-art-fetch' };
const ROOT = new URL('../', import.meta.url);
const OUT = fileURLToPath(new URL('static/art/wiki/', ROOT));

/** Wiki files picked by hand where the obvious name does not exist or shows something else. */
const OVERRIDE = {
	'Hornet Protector': 'B_Hornet.png',
	'Hornet Sentinel': 'B_Hornet2.png',
	'Mantis Lords': 'B_Mantis_Lords-2.png',
	'Sisters of Battle': 'Sisters_of_Battle.png',
	'Soul Master': 'B_Soulmaster.png',
	'Soul Tyrant': 'Soul-Tyrant.png',
	'Enraged Guardian': 'B_Crystal_Guardian.png',
	'Watcher Knights': 'B_Watcher_Knight-2.png',
	'Watcher Knight': 'B_Watcher_Knight-2.png',
	'The Collector': 'B_Collector.png',
	'Hive Knight': 'HJ_HiveKnight.png',
	Oblobbles: 'B_Oblobble.png',
	'Zote the Mighty': 'B_Zote.png',
	'Failed Champion': 'Failed-Champion.png',
	'Lost Kin': 'Lost-Kin.png',
	'The Radiance': 'B_Radiance.png',
	Radiance: 'B_Radiance.png',
	'Troupe Master Grimm': 'B_Grimm.png',
	Grimm: 'B_Grimm.png',
	'Nightmare King Grimm': 'B_Nightmare_King.png',
	'Nightmare King': 'B_Nightmare_King.png',
	'Winged Nosk': 'HJ_Winged_Nosk.png',
	'Nailsage Sly': 'B_Great_Nailsage_Sly.png',
	'Nailmasters Oro & Mato': 'B_Oro_&_Mato.png',
	"Hunter's Mark": 'Hunters_Mark.png',
	'Void Idol (Attuned)': 'Void_Idol_States.png',
	'Void Idol (Ascended)': 'Void_Idol_States.png',
	'Void Idol (Radiant)': 'Void_Idol_States.png',
	'Geo chest': 'Geo_Chest.png',
	'White Palace': 'White_Palace.png',
	"Pale King's workshop": 'White_Palace_Workshop_East.png',
	'Throne room lore tablet': 'White_Palace_Throne_Room_Lore_Tablet.png',
	Godhome: 'Godtuner.png'
};

/** Picture for a whole category: used for items without their own and for items not yet revealed. */
const CATEGORY_FILES = {
	journal: 'Hunters_journal.png',
	chest: 'Geo_Chest.png',
	pantheon: 'Godtuner.png',
	palace: 'White_Palace.png',
	'hall-of-gods': 'Hall_of_Gods-tablet.png'
};

/** What an item shows: a name looked up as a picture (see OVERRIDE and the B_/HJ_ journal files). */
function subject(item) {
	switch (item.category) {
		case 'hall-of-gods':
			return item.name.replace(/^Statue: /, '');
		case 'boss':
		case 'warrior':
		case 'journal':
			return item.name;
		case 'chest':
			return 'Geo chest';
		case 'palace':
			return OVERRIDE[item.name] ? item.name : 'White Palace';
		case 'colosseum':
			return item.name;
		case 'pantheon':
			return /^Pantheon_of/.test(item.wiki ?? '') ? item.wiki.replaceAll('_', ' ') : 'Godhome';
	}
	if (item.id === 'grimm-troupe-master') return 'Troupe Master Grimm';
	if (item.id === 'grimm-nkg-ritual') return 'Nightmare King Grimm';
	return null;
}

async function api(params) {
	const qs = new URLSearchParams({ format: 'json', ...params });
	for (let attempt = 1; ; attempt++) {
		try {
			const res = await fetch(`${API}?${qs}`, { headers: UA });
			if (!res.ok) throw new Error(`HTTP ${res.status}`);
			return await res.json();
		} catch (e) {
			if (attempt >= 4) throw e;
			await new Promise((r) => setTimeout(r, 500 * 2 ** attempt));
		}
	}
}

/** File name → thumbnail URL (or undefined when the file does not exist). */
async function thumbs(files) {
	const out = {};
	for (let k = 0; k < files.length; k += 40) {
		const chunk = files.slice(k, k + 40);
		const r = await api({ action: 'query', titles: chunk.map((f) => `File:${f}`).join('|'), prop: 'imageinfo', iiprop: 'url', iiurlwidth: '256' });
		const back = Object.fromEntries((r.query.normalized ?? []).map((n) => [n.to, n.from]));
		for (const p of Object.values(r.query.pages)) {
			const name = (back[p.title] ?? p.title).replace(/^File:/, '');
			if (p.imageinfo) out[name] = p.imageinfo[0].thumburl ?? p.imageinfo[0].url;
		}
	}
	return out;
}

const slug = (s) => s.toLowerCase().replace(/&/g, 'and').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const fileName = (s) => s.replaceAll(' ', '_');

const items = ITEMS.map((i) => ({ item: i, subject: subject(i) })).filter((x) => x.subject);
const subjects = [...new Set(items.map((x) => x.subject))];

// Candidates in order: hand-picked file, journal pictures "B_<name>" and "HJ_<name>", then "<name>".
const candidates = Object.fromEntries(subjects.map((s) => [s, [OVERRIDE[s], `B_${fileName(s)}.png`, `HJ_${fileName(s)}.png`, `${fileName(s)}.png`].filter(Boolean)]));
const found = await thumbs([...new Set([...Object.values(candidates).flat(), ...Object.values(CATEGORY_FILES)])]);

await rm(OUT, { recursive: true, force: true });
await mkdir(OUT, { recursive: true });
const chosen = {};
const missing = [];
const saved = new Set();
/** Downloads a wiki file once and returns its slug (named after the file, so shared pictures share one file). */
async function save(file) {
	const name = slug(file.replace(/\.(png|jpe?g)$/i, '').replace(/^(B|HJ)_/, ''));
	if (saved.has(name)) return name;
	const res = await fetch(found[file], { headers: UA });
	if (!res.ok) throw new Error(`${file}: HTTP ${res.status}`);
	const img = sharp(Buffer.from(await res.arrayBuffer()))
		.trim({ threshold: 1 })
		.resize(112, 112, { fit: 'inside', withoutEnlargement: true })
		.webp({ quality: 80 });
	await writeFile(`${OUT}${name}.webp`, await img.toBuffer());
	saved.add(name);
	return name;
}
for (const s of subjects) {
	const file = candidates[s].find((f) => found[f]);
	if (!file) {
		missing.push(s);
		continue;
	}
	chosen[s] = { slug: await save(file), file };
}
const categoryArt = {};
for (const [cat, file] of Object.entries(CATEGORY_FILES)) {
	if (found[file]) {
		categoryArt[cat] = await save(file);
		chosen[`category:${cat}`] = { slug: categoryArt[cat], file };
	} else missing.push(`category ${cat}`);
}
if (missing.length) console.log(`No picture found for: ${missing.join(', ')}`);
console.log(`Wiki pictures: ${subjects.length - missing.filter((m) => !m.startsWith('category')).length}/${subjects.length} subjects, ${saved.size} files`);

const itemArt = Object.fromEntries(items.filter((x) => chosen[x.subject]).map((x) => [x.item.id, chosen[x.subject].slug]));
const credits = Object.fromEntries(Object.values(chosen).map((c) => [c.slug, c.file]));
const ts = `// Generated by scripts/fetch-wiki-art.mjs from hollowknight.fandom.com. Do not edit.

/** Item id → picture in static/art/wiki (without .webp). */
export const ITEM_ART: Record<string, string> = ${JSON.stringify(itemArt)};

/** Category → picture in static/art/wiki, for categories the map site has no icon for. */
export const CATEGORY_WIKI_ART: Record<string, string> = ${JSON.stringify(categoryArt)};

/** Picture → wiki file it was made from (https://hollowknight.fandom.com/wiki/File:<name>). */
export const ART_CREDITS: Record<string, string> = ${JSON.stringify(credits)};
`;
await writeFile(new URL('src/lib/data/wiki-art.ts', ROOT), ts);
console.log('Wrote static/art/wiki and src/lib/data/wiki-art.ts');
