<script lang="ts">
	import type { ItemDef } from '#lib/data/types.ts';
	import { CATEGORY_BY_ID } from '#lib/data/index.ts';
	import { app } from '#lib/store/app.svelte.ts';
	import { followUps, type FollowUp } from '#lib/logic/companion.ts';
	import { listFocus } from './track.svelte.ts';
	import { categoryKnown, displayName, itemKnown } from '#lib/logic/guide.ts';
	import Picture from './Picture.svelte';
	import Icon from './Icon.svelte';
	import { to } from './nav.ts';

	/**
	 * "Did you also get…?" right after a fight: its rewards and what it opened next to it.
	 * Rewards stay unnamed ("A charm from this fight") until the player asks.
	 */
	let { source, items: given, title, flat = false }: { source: ItemDef; items?: FollowUp[]; title?: string; flat?: boolean } = $props();
	let names = $state(false);
	const items = $derived(given ?? followUps(app.profile, source.id, 3, listFocus()));
	const hidden = (f: FollowUp) => !itemKnown(f.item, 0, app.profile) || (f.kind === 'reward' && app.level(f.item.id) === 0 && app.reveal(f.item.id) === 0);
	const label = (f: FollowUp) => {
		if (names || !hidden(f)) return displayName(f.item, names ? 2 : 0, app.profile);
		if (!categoryKnown(f.item.category, app.profile, app.reveal(f.item.id))) return f.kind === 'reward' ? 'Something from this fight' : 'Something next to the fight';
		const noun = CATEGORY_BY_ID.get(f.item.category)!.noun;
		const a = /^[aeiou]/i.test(noun) ? 'An' : 'A';
		return f.kind === 'reward' ? `${a} ${noun} from this fight` : `${a} ${noun} next to the fight`;
	};
</script>

{#if items.length}
	<section class="follow" class:flat aria-label={title ?? 'Did you also get'}>
		<div class="head">
			<Icon name="sparkle" size={18} />
			<span class="grow"><strong>{title ?? 'Did you also get…?'}</strong></span>
			{#if items.some(hidden) && !names}<button class="chip" onclick={() => (names = true)}><Icon name="eye" size={14} />Show names</button>{/if}
		</div>
		<ul>
			{#each items as f (f.item.id)}
				<li>
					<a class="what" href={to.item(f.item.id)}>
						<span class="pic"><Picture item={f.item} size={30} show={names} generic={!names && hidden(f)} /></span>
						<span class="grow">
							<span class="name">{label(f)}</span>
							<span class="why">{f.kind === 'reward' ? 'Only from winning this fight' : 'Opened by this fight, in the same area'}{names && f.item.place ? ` · ${f.item.place}` : ''}</span>
						</span>
					</a>
					<span class="btns">
						<button class="chip got" aria-label={`Got ${label(f)}`} onclick={() => app.toggle(f.item.id)}><Icon name="check" size={14} />Got it</button>
						<button class="chip" aria-label={`Not now: ${label(f)}`} onclick={() => app.dismissFollowUp(source.id, f.item.id)}>Not now</button>
					</span>
				</li>
			{/each}
		</ul>
	</section>
{/if}

<style>
	.follow {
		display: flex;
		flex-direction: column;
		gap: 8px;
		padding: 12px;
		border-radius: var(--radius-sm);
		background: color-mix(in srgb, var(--gold) 7%, var(--surface-2));
		border: 1px solid color-mix(in srgb, var(--gold) 40%, var(--line));
	}
	.follow.flat {
		background: color-mix(in srgb, var(--gold) 6%, var(--surface));
	}
	.head {
		display: flex;
		align-items: center;
		gap: 8px;
		color: var(--gold);
	}
	.head strong {
		color: var(--text);
	}
	.grow {
		flex: 1;
		min-width: 0;
	}
	ul {
		list-style: none;
		margin: 0;
		padding: 0;
		display: flex;
		flex-direction: column;
		gap: 8px;
	}
	li {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 6px 10px;
	}
	.what {
		flex: 1 1 200px;
		min-width: 0;
		display: flex;
		align-items: center;
		gap: 10px;
		color: var(--text);
	}
	.pic {
		flex: 0 0 32px;
		display: grid;
		place-items: center;
		color: var(--accent);
	}
	.name {
		display: block;
		font-weight: 600;
		font-size: 0.9rem;
	}
	.why {
		display: block;
		font-size: 0.76rem;
		color: var(--muted);
	}
	.btns {
		display: flex;
		gap: 6px;
	}
	.got {
		color: var(--done);
		border-color: color-mix(in srgb, var(--done) 45%, var(--line));
	}
</style>
