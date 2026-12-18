<script lang="ts">
	import { PROTECTIONS } from '#lib/logic/progress.ts';

	/**
	 * "Have you played Hollow Knight before?" The answer sets how much a save hides. `selected`
	 * marks the current answer, `suggested` the one the kind of save points to.
	 */
	let { selected, suggested, pick }: { selected?: string; suggested?: string; pick: (id: (typeof PROTECTIONS)[number]['id']) => void } = $props();
</script>

<div class="answers" role="group" aria-label="Have you played Hollow Knight before?">
	{#each PROTECTIONS as o (o.id)}
		<button class="answer" class:on={selected === o.id} aria-pressed={selected === o.id} onclick={() => pick(o.id)}>
			<strong>{o.answer}{#if suggested === o.id && selected !== o.id}<span class="tiny faint">&nbsp;· suggested</span>{/if}</strong>
			<span class="small muted">{o.text}</span>
		</button>
	{/each}
</div>

<style>
	.answers {
		display: grid;
		gap: 8px;
	}
	.answer {
		display: flex;
		flex-direction: column;
		gap: 2px;
		text-align: left;
		padding: 10px 12px;
		border-radius: var(--radius-sm);
		border: 1px solid var(--line);
		background: var(--surface-2);
	}
	.answer.on {
		border-color: color-mix(in srgb, var(--essence) 55%, var(--line-2));
		background: color-mix(in srgb, var(--essence) 9%, var(--surface-2));
	}
	strong {
		font-weight: 600;
	}
</style>
