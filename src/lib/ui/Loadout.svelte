<script lang="ts">
	import type { ItemDef } from '#lib/data/types.ts';
	import { app } from '#lib/store/app.svelte.ts';
	import { loadout } from '#lib/logic/loadout.ts';
	import Picture from './Picture.svelte';
	import Icon from './Icon.svelte';
	import { to } from './nav.ts';

	/**
	 * Charm suggestions before a fight. Closed until the player asks (it says what the fight is
	 * like); charms not found yet stay unnamed behind a second switch.
	 */
	let { item, flat = false }: { item: ItemDef; flat?: boolean } = $props();
	let open = $state(false);
	let names = $state(false);
	const l = $derived(open ? loadout(app.profile, item.id) : undefined);
</script>

{#if !open}
	<button class="chip ask" onclick={() => (open = true)} aria-expanded="false">
		<Icon name="charm" size={16} />Charm loadout<span class="tiny faint">spoiler</span>
	</button>
{:else if l}
	<section class="loadout" class:flat aria-label="Charm loadout">
		<div class="head">
			<Icon name="charm" size={18} />
			<strong class="grow">Charm loadout</strong>
			<button class="chip" onclick={() => ((open = false), (names = false))} aria-expanded="true"><Icon name="eyeoff" size={14} />Hide</button>
		</div>
		<p class="small muted style">{l.style}</p>
		<div class="notches small" aria-label={`Uses ${l.used} of ${l.notches} notches`}>
			{#each Array(l.notches) as _, i (i)}<i class:on={i < l.used}></i>{/each}
			<span class="muted">{l.used}/{l.notches} notches</span>
		</div>
		{#if l.picks.length}
			<ul>
				{#each l.picks as pk (pk.charm.id)}
					<li>
						<a class="charm" href={to.item(pk.charm.id)}>
							<span class="pic"><Picture item={pk.charm} size={24} show /></span>
							<span class="grow">
								<span class="name">{pk.charm.name}</span>
								<span class="why">{pk.why}{pk.fragile ? ' · breaks if you die' : ''}</span>
							</span>
							<span class="cost" aria-label={`${pk.cost} notches`}>{#each Array(pk.cost) as _, i (i)}<i></i>{/each}</span>
						</a>
					</li>
				{/each}
			</ul>
		{:else}
			<p class="small">None of your charms make a real difference here yet. Go in with what feels good.</p>
		{/if}
		{#if l.missing.length}
			<div class="missing small">
				<span class="muted">{l.missing.length} charm{l.missing.length > 1 ? 's' : ''} you do not have yet would help here{names ? ':' : '.'}</span>
				{#if names}
					<span class="names">{#each l.missing as c (c.id)}<a class="chip" href={to.item(c.id)}>{c.name}</a>{/each}</span>
				{:else}
					<button class="chip" onclick={() => (names = true)}><Icon name="eye" size={14} />Show which</button>
				{/if}
			</div>
		{/if}
		<p class="tiny faint">Built from the charms marked on this save and your notches. A suggestion, not a rule.</p>
	</section>
{/if}

<style>
	.ask {
		align-self: flex-start;
	}
	.ask .tiny {
		margin-left: 2px;
	}
	.loadout {
		display: flex;
		flex-direction: column;
		gap: 8px;
		padding: 12px;
		border-radius: var(--radius-sm);
		background: var(--surface-2);
		border: 1px solid var(--line);
	}
	.head {
		display: flex;
		align-items: center;
		gap: 8px;
		color: var(--muted);
	}
	.head strong {
		color: var(--text);
	}
	.grow {
		flex: 1;
		min-width: 0;
	}
	.style {
		margin: 0;
		font-style: italic;
	}
	.notches {
		display: flex;
		align-items: center;
		flex-wrap: wrap;
		gap: 4px;
	}
	.notches i,
	.cost i {
		width: 10px;
		height: 10px;
		border-radius: 50%;
		border: 1.5px solid var(--locked);
	}
	.notches i.on,
	.cost i {
		background: var(--accent);
		border-color: var(--accent);
	}
	.notches span {
		margin-left: 6px;
	}
	ul {
		list-style: none;
		margin: 0;
		padding: 0;
		display: flex;
		flex-direction: column;
		gap: 2px;
	}
	.charm {
		display: flex;
		align-items: center;
		gap: 10px;
		min-height: 44px;
		color: var(--text);
	}
	.pic {
		flex: 0 0 40px;
		width: 40px;
		height: 40px;
		border-radius: 50%;
		display: grid;
		place-items: center;
		background: radial-gradient(circle at 50% 42%, var(--surface-3), var(--surface) 72%);
		border: 1px solid var(--line-2);
	}
	.name {
		display: block;
		font-weight: 600;
		font-size: 0.9rem;
	}
	.why {
		display: block;
		font-size: 0.78rem;
		color: var(--muted);
	}
	.cost {
		display: flex;
		gap: 3px;
	}
	.cost i {
		width: 8px;
		height: 8px;
	}
	.missing {
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		gap: 6px;
	}
	.missing .names {
		display: flex;
		flex-wrap: wrap;
		gap: 12px 6px;
	}
	.loadout.flat {
		background: var(--surface);
	}
</style>
