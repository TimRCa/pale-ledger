<script lang="ts">
	import type { SpoilerLevel } from '#lib/logic/progress.ts';
	import Segmented from './Segmented.svelte';

	/**
	 * The page's spoiler level for every list: Spoiler-free · Hint · Full guide. Bind `level`.
	 * `max` limits the choices (e.g. 1 for names only). A single thing uses the ladder instead.
	 */
	let { level = $bindable(0), label = 'Spoilers', max = 2 }: { level?: SpoilerLevel; label?: string; max?: SpoilerLevel } = $props();
	const OPTS: { value: SpoilerLevel; label: string }[] = [
		{ value: 0, label: 'Spoiler-free' },
		{ value: 1, label: 'Hint' },
		{ value: 2, label: 'Full guide' }
	];
</script>

<Segmented value={level} options={OPTS.filter((o) => o.value <= max)} {label} lead={level ? 'eye' : 'eyeoff'} onchange={(v) => (level = v)} />
