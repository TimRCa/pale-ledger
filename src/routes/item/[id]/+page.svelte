<script lang="ts">
	import { spoil } from '#lib/ui/spoil.svelte.ts';
	import { page } from '$app/state';
	import { ITEM_BY_ID, AREA_BY_ID, CATEGORY_BY_ID, ACHIEVEMENTS, CHOICES, POINTS_OF_NO_RETURN } from '#lib/data/index.ts';
	import { app } from '#lib/store/app.svelte.ts';
	import { maxLevel, type SpoilerLevel } from '#lib/logic/progress.ts';
	import { itemStatus, missingReqs, completionFor, DEPENDENTS, STATUS_LABEL, impliedBy } from '#lib/logic/evaluate.ts';
	import { displayName, itemKnown, knownWithoutAsking, canAskName, nameOnly, revealKey, categoryOf, guideText, markerUrl, itemWiki, wikiFileUrl, achievementName } from '#lib/logic/guide.ts';
	import TopBar from '#lib/ui/TopBar.svelte';
	import Missing from '#lib/ui/Missing.svelte';
	import Icon from '#lib/ui/Icon.svelte';
	import Silhouette from '#lib/ui/Silhouette.svelte';
	import ItemMap from '#lib/ui/ItemMap.svelte';
	import Loadout from '#lib/ui/Loadout.svelte';
	import FollowUps from '#lib/ui/FollowUps.svelte';
	import { hasLoadout } from '#lib/logic/loadout.ts';
	import Reveal from '#lib/ui/Reveal.svelte';
	import Ladder from '#lib/ui/Ladder.svelte';
	import GotIt from '#lib/ui/GotIt.svelte';
	import { whisperFragments } from '#lib/data/whispers.ts';
	import { itemPoints } from '#lib/ui/art.ts';
	import { to } from '#lib/ui/nav.ts';

	const item = $derived(ITEM_BY_ID.get(page.params.id ?? ''));
	// The item's own spoiler level (name, guide, map) is remembered on the profile, like on Here.
	// The switches for other things (requirements, achievements) are a quick peek and close again.
	const guideLevel = $derived(item ? app.reveal(item.id) : 0);
	const setLevel = (l: SpoilerLevel) => item && app.setReveal(item.id, l);
	const heard = $derived(item ? app.reveal(revealKey.whisper(item.id)) > 0 : false);
	const whisper = $derived({ heard, hear: () => item && app.setReveal(revealKey.whisper(item.id), 1) });
	let missOpen = $state(false);
	let reqOpen = $state(false);
	let moreOpen = $state(false);
	let descOpen = $state(false);
	$effect.pre(() => {
		void page.params.id;
		missOpen = reqOpen = moreOpen = descOpen = false;
	});

	const lvl = $derived(item ? app.level(item.id) : 0);
	const max = $derived(item ? maxLevel(item) : 1);
	const status = $derived(item ? itemStatus(app.profile, item) : 'locked');
	const known = $derived(item ? itemKnown(item, spoil.level, app.profile) : false);
	const askName = $derived(item ? canAskName(item, spoil.level, app.profile) : false);
	const onlyName = $derived(item ? nameOnly(item, app.profile) : false);
	const catName = $derived(item ? categoryOf(item, spoil.level, app.profile) : undefined);
	const guide = $derived(item ? guideText(item, guideLevel) : { text: '', kind: 'none' as const });
	const moreLevel = $derived<SpoilerLevel>(moreOpen ? 2 : spoil.level);
	const area = $derived(item ? AREA_BY_ID.get(item.area) : undefined);
	const cat = $derived(item ? CATEGORY_BY_ID.get(item.category) : undefined);
	const missing = $derived(item ? missingReqs(item.requires, app.profile) : []);
	const areaMissing = $derived(area ? missingReqs(area.requires, app.profile) : []);
	const comp = $derived(item ? completionFor(item.id) : []);
	const achs = $derived(item ? ACHIEVEMENTS.filter((a) => a.related.includes(item.id) || (a.rule.kind === 'count' && a.rule.category === item.category)) : []);
	const choice = $derived(item?.choice ? CHOICES.find((c) => c.id === item!.choice) : undefined);
	const pnrs = $derived(item ? POINTS_OF_NO_RETURN.filter((p) => p.triggers.includes(item!.id) || p.doFirst.includes(item!.id)) : []);
	const opens = $derived(item ? (DEPENDENTS.get(item.id) ?? []).map((id) => ITEM_BY_ID.get(id)!).slice(0, 12) : []);
	const implied = $derived(item ? impliedBy(item.id).map((id) => ITEM_BY_ID.get(id)!) : []);
	const fav = $derived(item ? app.profile.favorites.includes(item.id) : false);
	const later = $derived(item ? app.profile.later.includes(item.id) : false);
	let note = $state('');
	$effect(() => {
		note = item ? (app.profile.notes[item.id] ?? '') : '';
	});
	const name = (id: string) => displayName(ITEM_BY_ID.get(id)!, spoil.level, app.profile);
	const costText = $derived.by(() => {
		const c = item?.cost;
		if (!c) return '';
		return [c.geo && `${c.geo} Geo`, c.paleOre && `${c.paleOre} Pale Ore`, c.essence && `${c.essence} Essence`, c.grubs && `${c.grubs} Grubs`, c.note].filter(Boolean).join(' + ');
	});
	// Found is lit; every other status is a plain fact, so nothing on the page shouts.
	const statusClass = $derived(status === 'done' ? 'done' : '');
</script>

<TopBar title={item ? displayName(item, spoil.level, app.profile) : 'Not found'} back={cat ? to.category(cat.id) : to.checklist()} />

<main class="page stack">
	{#if item && cat && area}
		<section class="card hero">
			<div class="row">
				<Silhouette {item} size={76} {known} found={lvl > 0} lit={lvl >= max} />
				<div class="grow">
					<div class="muted small">{catName ?? 'Undiscovered category'}{known && item.group ? ` · ${item.group}` : ''}</div>
					<a class="small area-link hit" href={to.area(area.id)}>{area.name}{known && item.place ? ` · ${item.place}` : ''}</a>
				</div>
				<span class="badge {statusClass}">{STATUS_LABEL[status]}</span>
			</div>

			{#if max === 1}
				<GotIt block on={lvl > 0} onclick={() => app.toggle(item!.id)} />
			{:else}
				<div class="levels" role="group" aria-label="Level">
					{#each item.levels ?? [] as l, i (l)}
						<button class="lv press" class:on={lvl > i} aria-pressed={lvl > i} onclick={() => app.setLevel(item!.id, lvl === i + 1 ? i : i + 1)}>
							<Icon name={lvl > i ? 'check' : 'minus'} size={16} />{l}
						</button>
					{/each}
				</div>
			{/if}

			<div class="row actions">
				<button class="chip" aria-pressed={fav} onclick={() => app.toggleList('favorites', item!.id)}><Icon name={fav ? 'star-filled' : 'star'} size={16} />Favourite</button>
				<button class="chip" aria-pressed={later} onclick={() => app.toggleList('later', item!.id)}><Icon name={later ? 'bookmark-filled' : 'bookmark'} size={16} />Later</button>
			</div>
			{#if askName}
				<div><button class="chip" onclick={() => app.setReveal(revealKey.name(item!.id), 1)}><Icon name="eye" size={16} />Show only the name</button></div>
			{:else if onlyName}
				<div><button class="chip" onclick={() => app.setReveal(item!.id, 0)}><Icon name="eyeoff" size={16} />Hide the name again</button></div>
			{/if}
		</section>

		{#if known}
			<!-- A name shown only because the player asked must not also show what the item leads to: the description has its own switch. -->
			{#if knownWithoutAsking(item, app.profile)}
				<p>{item.summary}</p>
			{:else}
				<div class="row desc">
					<span class="grow" class:small={!descOpen} class:muted={!descOpen}>{descOpen ? item.summary : 'The description can reveal what this leads to.'}</span>
					<Reveal bind:open={descOpen} show="Show description" hide="Hide" />
				</div>
			{/if}
		{/if}

		{#if item.missable && status !== 'done'}
			<div class="card note warn">
				<Icon name="warning" size={18} />
				<div class="grow stack-s">
					<span>{missOpen || guideLevel === 2 ? item.missable : 'This can be missed.'}</span>
					{#if guideLevel < 2}<Reveal bind:open={missOpen} show="Show how" hide="Hide" />{/if}
				</div>
			</div>
		{/if}

		{#if known && (item.charm || item.boss || item.journal || item.essence || costText)}
			<section class="card facts">
				{#if item.charm}
					<div><span class="k">Charm</span><span>#{item.charm.number} · {item.charm.notches} notch{item.charm.notches === 1 ? '' : 'es'}</span></div>
					<div class="col"><span class="k">Effect</span><span>{item.charm.effect}</span></div>
				{/if}
				{#if item.boss}
					<div class="col"><span class="k">Start the fight</span><span>{guideLevel === 2 ? item.boss.encounter : 'Full guide below says how the fight starts.'}</span></div>
				{/if}
				{#if item.journal}
					<div><span class="k">Hunter's notes</span><span>{item.journal.kills > 1 ? `${item.journal.kills} kills` : item.journal.kills === 0 ? 'Complete once recorded' : 'Complete on first kill'}{item.journal.required ? '' : ' · optional'}</span></div>
					{#if item.journal.note}<div class="col"><span class="k">Note</span><span class="small">{item.journal.note}</span></div>{/if}
				{/if}
				{#if item.essence}<div><span class="k">Essence</span><span>{item.essence}</span></div>{/if}
				{#if costText}<div><span class="k">Price</span><span>{costText}</span></div>{/if}
			</section>
		{/if}

		<!-- The same ladder as on Here: whisper, hint, full guide, and Hide back to spoiler-free. Remembered for this save. -->
		<section class="card guide" aria-label="Guide">
			<h2>{guide.kind === 'full' ? 'How to get it' : guide.kind === 'hint' ? 'Hint' : 'Where'}</h2>
			<p>{guide.text}</p>
			{#if guideLevel === 0 && heard}
				<p class="whisper"><span class="sr-only">Whisper: </span>{#each whisperFragments(item) as f, i (i)}<span class="frag" style:--i={i}>…{f}…</span>{' '}{/each}</p>
			{/if}
			<div class="steps"><Ladder level={guideLevel} set={setLevel} what={name(item.id)} named={onlyName} {whisper} /></div>
			{#if !known && guideLevel < 2}
				<p class="tiny faint">{(item.spoiler ?? 0) >= 2 ? 'A big story spoiler: the name shows at Full guide.' : 'Hint shows the name and where to look.'}</p>
			{:else if guideLevel === 1 && itemPoints(item).length}
				<p class="tiny faint">Full guide also shows the spot on the map.</p>
			{:else if guideLevel > 0}
				<p class="tiny faint">Remembered for this save, everywhere in the app.</p>
			{/if}
		</section>

		{#if lvl >= max}
			{#key item.id}<FollowUps source={item} />{/key}
		{/if}

		{#if hasLoadout(item.id)}
			{#key item.id}<section class="card stack-s"><Loadout {item} flat /></section>{/key}
		{/if}

		{#if guideLevel === 2 && itemPoints(item).length}
			<section class="stack">
				<h2>On the map</h2>
				<ItemMap items={[item]} zoomTo showAll card={false} label={`Map showing where ${known ? item.name : 'this'} is`} />
			</section>
		{/if}

		{#if missing.length || areaMissing.length || item.reqNote}
			<section class="card">
				<div class="row head">
					<h2 class="grow">Requirements</h2>
					{#if missing.length || areaMissing.length}<Reveal bind:open={reqOpen} show="Show names" hide="Hide names" />{/if}
				</div>
				{#if missing.length}
					<p class="small muted">Still needed{item.approx ? ' (estimate)' : ''}:</p>
					<Missing list={missing} level={reqOpen ? 2 : undefined} />
				{:else if item.requires}
					<p class="small done-text"><Icon name="check" size={14} /> Item requirements met.</p>
				{/if}
				{#if areaMissing.length}
					<p class="small muted">Usual way into {area.name}:</p>
					<Missing list={areaMissing} level={reqOpen ? 2 : undefined} />
				{/if}
				{#if item.reqNote && known}<p class="small">{item.reqNote}</p>{/if}
				<p class="tiny faint">Access is guidance from the dataset. Skips and alternative routes exist.</p>
			</section>
		{/if}

		{#if comp.length || achs.length || choice || pnrs.length}
			<section class="card stack">
				{#if achs.length || choice || pnrs.length}
					<div class="row head"><span class="grow small muted">Achievements and warnings tied to this.</span><Reveal bind:open={moreOpen} show="Show details" hide="Hide details" /></div>
				{/if}
				{#if comp.length}
					<div>
						<h3>Completion</h3>
						{#each comp as c (c.id)}
							<p class="small">
								<span class="badge" class:gold={lvl >= max}>{c.percent}%</span>
								{known ? c.label : 'Counts towards completion'}{c.rule.kind === 'count' ? ' – counts as part of a set' : ''}{c.rule.kind === 'any' ? ' – shared with alternatives, counts once' : ''}
							</p>
						{/each}
					</div>
				{/if}
				{#if achs.length}
					<div>
						<h3>Achievements</h3>
						{#each achs as a (a.id)}
							<a class="small block-link" href={to.achievement(a.id)}><Icon name="trophy" size={14} /> {achievementName(a, moreLevel, app.profile)}</a>
						{/each}
					</div>
				{/if}
				{#if choice}
					<div>
						<h3>Exclusive choice</h3>
						<p class="small">{moreLevel === 2 ? choice.description : choice.safeWarning}</p>
						<a class="small" href={to.choice(choice.id)}>About this choice</a>
					</div>
				{/if}
				{#each pnrs as p (p.id)}
					<div>
						<h3>Point of no return</h3>
						<p class="small">{moreLevel === 2 ? p.description : p.safeWarning}</p>
						<a class="small" href={to.choice(p.id)}>About this warning</a>
					</div>
				{/each}
			</section>
		{/if}

		{#if (opens.length || implied.length) && known}
			<section class="card">
				{#if implied.length}
					<h3>Marking this also marks</h3>
					<p class="small">{implied.map((i) => name(i.id)).join(', ')}</p>
				{/if}
				{#if opens.length}
					<h3>Helps unlock</h3>
					<div class="links">
						{#each opens as o (o.id)}<a class="chip" href={to.item(o.id)}>{name(o.id)}</a>{/each}
					</div>
				{/if}
			</section>
		{/if}

		<section class="card stack">
			<h2>Links</h2>
			{#if item.markers?.length}
				{#each item.markers as m, i (m)}
					<a class="btn block" href={markerUrl(m)} target="_blank" rel="noopener"><Icon name="target" size={18} />Show on interactive map{item.markers.length > 1 ? ` (${i + 1})` : ''}<Icon name="external" size={14} /></a>
				{/each}
			{:else}
				<a class="btn block" href={`https://hollowknightinteractivemap.com/areas/${area.mapSlug}`} target="_blank" rel="noopener"><Icon name="map" size={18} />{area.name} on the interactive map<Icon name="external" size={14} /></a>
			{/if}
			<a class="btn block" href={itemWiki(item)} target="_blank" rel="noopener"><Icon name="book" size={18} />Wiki page<Icon name="external" size={14} /></a>
			{#if item.image && known}
				<a class="btn block" href={wikiFileUrl(item.image)} target="_blank" rel="noopener"><Icon name="eye" size={18} />Picture on the wiki<Icon name="external" size={14} /></a>
			{/if}
		</section>

		<section class="card stack">
			<label for="note"><h2>Notes</h2></label>
			<textarea id="note" bind:value={note} onblur={() => app.setNote(item!.id, note)} placeholder="Your own notes for this save"></textarea>
		</section>
	{:else}
		<div class="card empty">This element does not exist (any more).</div>
	{/if}
</main>

<style>
	.hero {
		display: flex;
		flex-direction: column;
		gap: 12px;
	}
	.grow {
		flex: 1;
		min-width: 0;
	}
	.stack-s {
		display: flex;
		flex-direction: column;
		gap: 8px;
		align-items: flex-start;
	}
	.desc {
		align-items: center;
		gap: 8px;
	}
	.head {
		align-items: center;
		gap: 8px;
		margin-bottom: 4px;
	}
	.guide {
		display: flex;
		flex-direction: column;
		gap: 8px;
	}
	.guide h2,
	.guide p {
		margin: 0;
	}
	.steps {
		display: flex;
		flex-wrap: wrap;
		gap: 8px;
		margin-top: 4px;
	}
	.whisper .frag {
		display: inline-block;
		animation: surface 900ms cubic-bezier(0.22, 1, 0.36, 1) both;
		animation-delay: calc(var(--i) * 320ms);
	}
	/* A whisper surfaces out of the dark, one fragment after another, as on Here. */
	@keyframes surface {
		from {
			opacity: 0;
			filter: blur(5px);
			transform: translateY(3px);
		}
	}
	.levels {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(90px, 1fr));
		gap: 8px;
	}
	.lv {
		display: flex;
		align-items: center;
		justify-content: center;
		gap: 6px;
		min-height: 50px;
		border-radius: var(--radius-sm);
		background: var(--surface-2);
		border: 1px solid var(--line);
		font-weight: 600;
		font-size: 0.85rem;
		color: var(--muted);
	}
	.lv.on {
		background: color-mix(in srgb, var(--essence) 9%, transparent);
		border-color: color-mix(in srgb, var(--essence) 55%, transparent);
		color: var(--essence);
	}
	.actions {
		flex-wrap: wrap;
		gap: 12px 8px;
	}
	.note {
		display: flex;
		gap: 10px;
		align-items: flex-start;
	}
	.note.warn {
		border-color: color-mix(in srgb, var(--warn) 60%, var(--line));
		color: var(--warn);
	}
	.facts {
		display: flex;
		flex-direction: column;
		gap: 8px;
	}
	.facts > div {
		display: flex;
		justify-content: space-between;
		gap: 12px;
	}
	.facts > div.col {
		flex-direction: column;
		gap: 2px;
	}
	.k {
		color: var(--muted);
		font-size: 0.85rem;
	}
	h2 {
		margin-bottom: 6px;
	}
	h3 {
		margin: 6px 0 4px;
		font-size: 0.92rem;
		font-weight: 600;
	}
	.done-text {
		color: var(--done);
	}
	.block-link {
		display: flex;
		align-items: center;
		gap: 6px;
		min-height: var(--tap);
	}
	/* 36px tall so its 48px hit area stays inside the 12px gap above Got it, even when the category line wraps. */
	.area-link {
		display: inline-flex;
		align-items: center;
		min-height: 36px;
	}
	.links {
		display: flex;
		flex-wrap: wrap;
		gap: 12px 8px;
	}
	.btn.block {
		justify-content: flex-start;
	}
</style>
