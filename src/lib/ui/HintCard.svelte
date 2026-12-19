<script lang="ts">
	import { spoil } from './spoil.svelte.ts';
	import type { ItemDef } from '#lib/data/types.ts';
	import { AREA_BY_ID } from '#lib/data/index.ts';
	import { app } from '#lib/store/app.svelte.ts';
	import { maxLevel, type SpoilerLevel } from '#lib/logic/progress.ts';
	import { itemStatus, missingReqs, mergeMissing, completionFor, STATUS_LABEL, type ItemStatus } from '#lib/logic/evaluate.ts';
	import { areaKnown, canAskName, categoryOf, displayName, guideText, itemKnown, nameOnly, revealKey } from '#lib/logic/guide.ts';
	import { itemPoints } from './art.ts';
	import Icon from './Icon.svelte';
	import Missing from './Missing.svelte';
	import ItemMap from './ItemMap.svelte';
	import Loadout from './Loadout.svelte';
	import FollowUps from './FollowUps.svelte';
	import Ladder from './Ladder.svelte';
	import GotIt from './GotIt.svelte';
	import Silhouette from './Silhouette.svelte';
	import { whisperFragments } from '#lib/data/whispers.ts';
	import { hasLoadout } from '#lib/logic/loadout.ts';
	import { to } from './nav.ts';

	/**
	 * One thing to do, with a spoiler ladder: closed (area only) → whisper → hint → full guide with the map.
	 * The ladder is remembered per thing on the profile, so it opens the same everywhere; Hide goes
	 * straight back to spoiler-free. The name shows once the ladder (or the page) reveals it; for
	 * anything but a big story spoiler, tapping the hidden name shows only the name, without the hint.
	 */
	let {
		item,
		status: given,
		reasons = [],
		showArea = false,
		flat = false,
		feature = false
	}: { item: ItemDef; status?: ItemStatus; reasons?: string[]; showArea?: boolean; flat?: boolean; feature?: boolean } = $props();
	// `feature`: the one thing Here offers, centred on a large plate.

	const level = $derived(app.reveal(item.id));
	const setLevel = (l: SpoilerLevel) => app.setReveal(item.id, l);
	const status = $derived(given ?? itemStatus(app.profile, item));
	const lvl = $derived(app.level(item.id));
	const max = $derived(maxLevel(item));
	const known = $derived(itemKnown(item, spoil.level, app.profile));
	const name = $derived(displayName(item, spoil.level, app.profile));
	const askName = $derived(canAskName(item, spoil.level, app.profile));
	const onlyName = $derived(nameOnly(item, app.profile));
	const catName = $derived(categoryOf(item, spoil.level, app.profile));
	const area = $derived(AREA_BY_ID.get(item.area)!);
	// The place is named only where the player knows it (or opened this thing's hint, which may name it),
	// as Here's own heading and Where next do: otherwise it is an undiscovered area, here too.
	const areaShown = $derived(areaKnown(area, Math.max(spoil.level, level) as SpoilerLevel, app.profile));
	const areaName = $derived(areaShown ? area.name : 'Undiscovered area');
	const guide = $derived(level === 0 && !areaShown ? { text: 'Somewhere in an undiscovered area.', kind: 'none' as const } : guideText(item, level));
	const heard = $derived(app.reveal(revealKey.whisper(item.id)) > 0);
	const whisper = $derived({ heard, hear: () => app.setReveal(revealKey.whisper(item.id), 1) });
	const pct = $derived(completionFor(item.id).reduce((s, c) => (c.rule.kind === 'count' ? s : s + c.percent), 0));
	const missing = $derived(status === 'locked' || status === 'uncertain' ? missingReqs(item.requires, app.profile) : []);
	const areaMissing = $derived(status === 'locked' || status === 'uncertain' ? missingReqs(area.requires, app.profile) : []);
	const hasMap = $derived(itemPoints(item).length > 0);
	const done = $derived(lvl >= max);
	const sub = $derived(
		[catName, showArea || !known ? areaName : undefined, known && areaShown ? item.place : undefined, max > 1 ? `${lvl}/${max} ${item.levels?.[lvl] ? `· next: ${item.levels[lvl]}` : ''}` : undefined]
			.filter(Boolean)
			.join(' · ')
	);
</script>

<article class="hint" class:flat class:done class:feature>
	<div class="top">
		<a class="art" href={to.item(item.id)} aria-label={`Details for ${name}`}><Silhouette {item} size={feature ? 104 : 52} {known} found={done} lit={done || heard || level > 0} /></a>
		<div class="title">
			{#if askName}
				<button class="name ask hit" onclick={() => app.setReveal(revealKey.name(item.id), 1)} aria-label={`Show the name of this ${name.replace(/^Undiscovered /, '')}`}><span class="ask-text">{name}</span><Icon name="eye" size={14} /></button>
			{:else}
				<a class="name link hit" href={to.item(item.id)}><span class="ask-text">{name}</span></a>
			{/if}
			<span class="sub">{sub}</span>
		</div>
		<div class="badges">
			{#if pct}<span class="badge" class:gold={done} title="Counts toward 112%">{pct}%</span>{/if}
			{#if item.missable && !done}<span class="badge warn" title="Can be missed" aria-label="Can be missed"><Icon name="warning" size={12} /></span>{/if}
		</div>
	</div>

	{#if reasons.length && !done}
		<div class="reasons">{#each reasons as r (r)}<span>{r}</span>{/each}</div>
	{/if}

	{#if !(feature && level === 0 && !heard)}
	<div class="guide" class:open={level > 0 || heard}>
		<span class="dots" aria-hidden="true"><i class:on={true}></i><i class:on={heard || level >= 1}></i><i class:on={level >= 1}></i><i class:on={level >= 2}></i></span>
		{#if level === 0 && heard}
			<p class="whisper"><span class="sr-only">Whisper: </span>{#each whisperFragments(item) as f, i (i)}<span class="frag" style:--i={i}>…{f}…</span>{' '}{/each}</p>
		{:else}
			<p>{guide.text}</p>
		{/if}
	</div>
	{/if}
	{#if level === 2}
		{#if item.boss}<p class="small extra"><strong>Fight:</strong> {item.boss.encounter}</p>{/if}
		{#if item.missable && !done}<p class="small extra warn-text"><Icon name="warning" size={14} /> {item.missable}</p>{/if}
		{#if hasMap}<div class="map"><ItemMap items={[item]} zoomTo showAll card={false} label={`Map showing where ${name} is`} /></div>{/if}
	{:else if item.missable && !done}
		<p class="tiny warn-text"><Icon name="warning" size={12} /> Can be missed. Full guide says how.</p>
	{/if}

	{#if done}
		<FollowUps source={item} />
	{/if}

	{#if hasLoadout(item.id) && !done}
		<Loadout {item} />
	{/if}

	{#if missing.length || areaMissing.length}
		<div class="needs small">
			<span class="muted">{status === 'uncertain' ? 'Probably needs' : 'Needs first'}:</span>
			<Missing list={mergeMissing(missing, areaMissing)} level={level === 2 ? 2 : spoil.level} />
		</div>
	{/if}

	<div class="actions">
		<GotIt on={done} label={max > 1 ? (item.levels?.[lvl] ?? 'Next level') : 'Got it'} icon={max > 1 ? 'plus' : 'check'} onclick={() => app.toggle(item.id)} />
		<Ladder {level} set={setLevel} what={name} named={onlyName} {whisper} />
		<span class="grow"></span>
		{#if status !== 'available' && status !== 'partial' && status !== 'done'}<span class="badge">{STATUS_LABEL[status]}</span>{/if}
	</div>
</article>

<style>
	.hint {
		position: relative;
		background: var(--surface);
		border: 1px solid var(--line);
		border-radius: var(--radius);
		padding: 12px;
		display: flex;
		flex-direction: column;
		gap: 8px;
	}
	.hint.feature {
		padding: 20px 16px 16px;
		gap: 12px;
		border-color: var(--line-2);
		border-radius: 22px;
		text-align: center;
	}
	.feature .top {
		flex-direction: column;
		gap: 12px;
	}
	.feature .art {
		flex-basis: auto;
	}
	.feature .title {
		align-items: center;
		max-width: 100%;
	}
	.feature .name {
		font-size: 1.08rem;
		white-space: normal;
	}
	.feature .ask {
		align-self: center;
	}
	.feature .badges {
		position: absolute;
		top: 14px;
		right: 14px;
	}
	.feature .reasons,
	.feature .actions {
		justify-content: center;
	}
	.feature .guide {
		justify-content: center;
	}
	.feature .guide p {
		flex: 0 1 auto;
		max-width: 34ch;
	}
	.feature .dots {
		display: none;
	}
	.whisper .frag {
		display: inline-block;
		animation: surface 900ms cubic-bezier(0.22, 1, 0.36, 1) both;
		animation-delay: calc(var(--i) * 320ms);
	}
	/* A whisper surfaces out of the dark, one fragment after another. */
	@keyframes surface {
		from {
			opacity: 0;
			filter: blur(5px);
			transform: translateY(3px);
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.whisper .frag {
			animation: none;
		}
	}
	/* On the featured card Hide is only its icon, so the ladder keeps to one row. */
	/* The circle is 40px; its hit area (app.css, .hit) makes the place to tap 48px. */
	.feature .actions :global(.step.hide) {
		padding: 0;
		width: 40px;
		justify-content: center;
	}
	.feature .actions :global(.step.hide .txt) {
		display: none;
	}
	.feature .whisper {
		font-size: 1.3rem;
	}
	.feature .actions .grow {
		display: none;
	}
	.hint.flat {
		background: none;
		border: 0;
		padding: 0;
	}
	.top {
		display: flex;
		align-items: center;
		gap: 10px;
	}
	.art {
		flex: 0 0 52px;
		display: grid;
		border-radius: 50%;
		color: var(--accent);
	}
	.title {
		flex: 1;
		min-width: 0;
		display: flex;
		flex-direction: column;
	}
	.name {
		color: var(--text);
		font-weight: 600;
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
	}
	/* A name you can tap keeps its own overflow visible, so the 48px hit area (.hit) is not clipped; the text ellipsizes inside. */
	.link {
		overflow: visible;
		display: flex;
		max-width: 100%;
	}
	.ask {
		overflow: visible;
		display: inline-flex;
		align-items: center;
		gap: 6px;
		align-self: flex-start;
		max-width: 100%;
		text-align: left;
		text-decoration: underline dotted var(--faint);
		text-underline-offset: 3px;
	}
	.ask-text {
		min-width: 0;
		overflow: hidden;
		text-overflow: ellipsis;
	}
	.feature .ask-text {
		white-space: normal;
	}
	.ask :global(svg) {
		flex: 0 0 auto;
		color: var(--muted);
	}
	.sub {
		font-size: 0.78rem;
		color: var(--muted);
	}
	.badges {
		display: flex;
		gap: 4px;
	}
	.reasons {
		display: flex;
		flex-wrap: wrap;
		gap: 4px;
	}
	.reasons span {
		font-size: 0.7rem;
		color: var(--faint);
		border: 1px solid var(--line);
		border-radius: 99px;
		padding: 1px 7px;
	}
	.guide {
		display: flex;
		gap: 10px;
		align-items: flex-start;
		color: var(--muted);
	}
	.guide.open {
		color: var(--text);
	}
	.guide p {
		margin: 0;
		flex: 1;
	}
	.dots {
		display: flex;
		flex-direction: column;
		gap: 3px;
		padding-top: 5px;
	}
	.dots i {
		width: 6px;
		height: 6px;
		border-radius: 50%;
		background: var(--surface-3);
	}
	.dots i.on {
		background: var(--essence);
	}
	.extra {
		margin: 0;
	}
	.warn-text {
		color: var(--warn);
		margin: 0;
	}
	.map {
		margin-top: 4px;
	}
	.needs :global(.missing) {
		margin: 2px 0 0;
	}
	.actions {
		display: flex;
		align-items: center;
		gap: 8px;
		flex-wrap: wrap;
	}
	.grow {
		flex: 1;
	}
	.done .name {
		color: var(--muted);
	}
</style>
