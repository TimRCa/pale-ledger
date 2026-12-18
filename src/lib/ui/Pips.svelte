<script lang="ts">
	/**
	 * Levels of a thing with more than one (Hunter's Journal: encountered, then notes complete), as a
	 * row of small pips, lit in essence for each level reached. Decorative: the control around it
	 * says the level in words.
	 */
	let { level, max }: { level: number; max: number } = $props();
</script>

<span class="pips" aria-hidden="true">
	{#each { length: max } as _, i (i)}<i class:on={i < level}></i>{/each}
</span>

<style>
	.pips {
		display: inline-flex;
		align-items: center;
		gap: 3px;
	}
	i {
		width: 6px;
		height: 6px;
		border-radius: 50%;
		box-shadow: inset 0 0 0 1.5px var(--locked);
	}
	i.on {
		background: var(--essence);
		box-shadow: none;
	}
</style>
