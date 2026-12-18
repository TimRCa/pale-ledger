<script lang="ts">
	import { app } from '#lib/store/app.svelte.ts';
	import { PROFILE_KINDS, type ProfileKind } from '#lib/logic/progress.ts';
	import { completion, achievementSummary } from '#lib/logic/evaluate.ts';
	import Sheet from './Sheet.svelte';
	import Icon from './Icon.svelte';
	import { to } from './nav.ts';
	import { profileSheet } from './profileSheet.svelte.ts';

	/** Switch saves in one tap from the save pill in the top bar. Editing and adding stay on the Profiles page. */
	const kindLabel = (k: ProfileKind) => PROFILE_KINDS.find((x) => x.kind === k)?.label ?? '';

	function pick(id: string) {
		const changed = id !== app.activeId;
		app.switchProfile(id);
		profileSheet.open = false;
		if (changed) app.notify(`Now on ${app.profile.name}`);
	}
</script>

<Sheet bind:open={profileSheet.open} title="Switch save">
	<div class="saves" role="radiogroup" aria-label="Saves">
		{#each app.profiles as p (p.id)}
			{@const on = p.id === app.activeId}
			{@const kind = kindLabel(p.kind)}
			<button class="save" class:on role="radio" aria-checked={on} onclick={() => pick(p.id)}>
				<span class="name">{p.name}</span>
				<span class="meta">{kind && kind !== p.name ? `${kind} · ` : ''}{completion(p).percent}% · {achievementSummary(p).unlocked} of 63</span>
			</button>
		{/each}
	</div>
	<a class="manage" href={to.profiles()} onclick={() => (profileSheet.open = false)}>
		<Icon name="sliders" size={20} />
		<span class="grow">Manage profiles</span>
		<Icon name="chevron" size={18} />
	</a>
</Sheet>

<style>
	.saves {
		display: grid;
		gap: 8px;
		margin-top: 4px;
	}
	/* An option card; the save you are on is the essence hairline (chosen, not filled). */
	.save {
		display: flex;
		flex-direction: column;
		gap: 2px;
		min-height: 56px;
		padding: 10px 12px;
		text-align: left;
		border-radius: var(--radius-sm);
		border: 1px solid var(--line);
		background: var(--surface-2);
	}
	.save:active {
		background: var(--surface-3);
	}
	.save.on {
		border-color: color-mix(in srgb, var(--essence) 55%, var(--line-2));
		background: color-mix(in srgb, var(--essence) 9%, var(--surface-2));
	}
	.name {
		font-weight: 600;
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
	}
	.save.on .name {
		color: var(--essence);
	}
	.meta {
		font-size: 0.78rem;
		color: var(--muted);
		font-variant-numeric: tabular-nums;
	}
	.manage {
		display: flex;
		align-items: center;
		gap: 10px;
		min-height: var(--tap);
		margin-top: 12px;
		padding: 0 4px;
		color: var(--text);
		border-top: 1px solid var(--line);
	}
	.manage :global(svg) {
		color: var(--muted);
	}
	.grow {
		flex: 1;
	}
</style>
