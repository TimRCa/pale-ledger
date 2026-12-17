<script lang="ts">
	import { ITEM_BY_ID } from '#lib/data/index.ts';
	import { app } from '#lib/store/app.svelte.ts';
	import { itemStatus } from '#lib/logic/evaluate.ts';
	import { search } from '#lib/logic/guide.ts';
	import ItemRow from './ItemRow.svelte';
	import Icon from './Icon.svelte';
	import { to } from './nav.ts';

	/**
	 * "Got something?" on Here: type a name and mark it in one tap, also for things the app still
	 * hides. Hidden things only match the start of their real name (4+ letters) or an exact name,
	 * and keep their placeholder unless the name was typed in full.
	 */
	const SHOW = 6;
	let q = $state('');
	let input: HTMLInputElement | undefined = $state();
	const hits = $derived(q.trim() ? search(q, 0, app.profile).filter((h) => h.kind === 'item') : []);
	const more = () => sessionStorage.setItem('pl-search', q);
</script>

<section class="quick" aria-label="Mark something you got">
	<div class="box">
		<Icon name="search" size={18} />
		<input bind:this={input} type="search" bind:value={q} placeholder="Got something? Type its name to mark it" aria-label="Find something to mark" autocomplete="off" enterkeyhint="search" />
		{#if q}<button aria-label="Clear" onclick={() => ((q = ''), input?.focus())}><Icon name="x" size={18} /></button>{/if}
	</div>
	{#if q.trim()}
		{#if hits.length}
			<div class="list">
				{#each hits.slice(0, SHOW) as h (h.id)}
					{@const it = ITEM_BY_ID.get(h.id)!}
					<ItemRow item={it} status={itemStatus(app.profile, it)} named={h.exact} />
				{/each}
			</div>
		{:else}
			<p class="tiny muted">No match yet.</p>
		{/if}
		<p class="tiny faint">
			Things the app still hides show up once you type the first 4 letters of their name.
			{#if hits.length > SHOW}<a href={to.search()} onclick={more}>{hits.length - SHOW} more in Search</a>{/if}
		</p>
	{/if}
</section>

<style>
	.quick {
		display: flex;
		flex-direction: column;
		gap: 8px;
	}
	.box {
		display: flex;
		align-items: center;
		gap: 8px;
		padding: 0 6px 0 12px;
		background: var(--surface-2);
		border: 1px solid var(--line);
		border-radius: var(--radius);
		color: var(--muted);
	}
	.box input {
		border: 0;
		background: transparent;
		padding-left: 0;
		color: var(--text);
		min-height: 48px;
	}
	.box input:focus {
		outline: none;
	}
	.box input::-webkit-search-cancel-button {
		appearance: none;
	}
	.box button {
		width: 44px;
		height: 44px;
		display: grid;
		place-items: center;
	}
	p {
		margin: 0;
	}
</style>
