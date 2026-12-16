<script lang="ts">
	import { SOURCES, DATA_VERSION, ITEMS, ACHIEVEMENTS } from '#lib/data/index.ts';
	import TopBar from '#lib/ui/TopBar.svelte';
	import Icon from '#lib/ui/Icon.svelte';
	import { to } from '#lib/ui/nav.ts';
</script>

<TopBar title="About" back={to.more()} />

<main class="page stack">
	<section class="card stack">
		<h2>Pale Ledger</h2>
		<p class="small">An unofficial, offline companion and progress tracker for Hollow Knight with all four free content packs (Hidden Dreams, The Grimm Troupe, Lifeblood, Godmaster). No account, no ads, no tracking: your progress stays on this device.</p>
		<p class="small muted">Not affiliated with or endorsed by Team Cherry. Hollow Knight and all related names are trademarks of Team Cherry. The world map is the Hollow Knight Wiki's “Updated_Map.png” as tiled by hollowknightinteractivemap.com, under CC BY-SA 3.0. Item pictures are small icons from the same sources, and boss pictures come from the Hollow Knight Fandom wiki (CC BY-SA 3.0); all show Team Cherry's in-game art and are used only to identify items. The interface icons are original. No sprites, music or other game files are included.</p>
		<p class="tiny faint">Dataset {DATA_VERSION} · {ITEMS.length} elements · {ACHIEVEMENTS.length} achievements</p>
	</section>

	<section class="card stack">
		<h2>How the tracker decides</h2>
		<ul class="small">
			<li>“Reachable now” uses the abilities and items you have marked. Requirements marked as estimates, and area routes, are guidance: skips and alternative routes exist.</li>
			<li>Achievements are only suggested. You confirm each one yourself, because the app cannot read your save file.</li>
			<li>Completion follows the game's own rules: 40 charm slots, whole masks and vessels, Pantheons 1–4.</li>
		</ul>
	</section>

	<div class="section-title"><span>Sources & licences</span></div>
	<div class="list">
		{#each SOURCES as s (s.id)}
			<a class="link-row" href={s.url} target="_blank" rel="noopener">
				<span class="grow">
					<strong>{s.name}</strong><br />
					<span class="small muted">{s.usedFor}</span><br />
					<span class="tiny faint">Licence: {s.license} · Reuse: {s.reuse}</span>
				</span>
				<Icon name="external" size={16} />
			</a>
		{/each}
	</div>
</main>

<style>
	ul {
		margin: 0;
		padding-left: 18px;
	}
	li {
		margin: 4px 0;
	}
	.grow {
		flex: 1;
	}
</style>
