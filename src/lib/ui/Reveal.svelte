<script lang="ts">
	import Icon from './Icon.svelte';

	/** Show/hide switch for one spoiler field. Bind `open`. */
	let { open = $bindable(false), show = 'Show', hide = 'Hide' }: { open?: boolean; show?: string; hide?: string } = $props();
</script>

<button class="chip" aria-pressed={open} onclick={() => (open = !open)}><Icon name={open ? 'eyeoff' : 'eye'} size={16} />{open ? hide : show}</button>
