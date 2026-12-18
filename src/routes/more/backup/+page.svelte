<script lang="ts">
	import { app } from '#lib/store/app.svelte.ts';
	import { backupFileName, parseBackup, type Backup } from '#lib/store/backup.ts';
	import TopBar from '#lib/ui/TopBar.svelte';
	import Icon from '#lib/ui/Icon.svelte';
	import { to } from '#lib/ui/nav.ts';

	let pending = $state<Backup | null>(null);
	let error = $state('');
	let fileInput: HTMLInputElement | undefined = $state();

	function file(): File {
		const b = app.exportBackup();
		return new File([JSON.stringify(b, null, 1)], backupFileName(), { type: 'application/json' });
	}
	async function download() {
		await app.flush();
		const f = file();
		const url = URL.createObjectURL(f);
		const a = document.createElement('a');
		a.href = url;
		a.download = f.name;
		a.click();
		setTimeout(() => URL.revokeObjectURL(url), 1000);
		app.notify('Backup saved to your downloads.');
	}
	async function share() {
		await app.flush();
		const f = file();
		try {
			await navigator.share({ files: [f], title: 'Pale Ledger backup' });
		} catch {
			/* cancelled */
		}
	}
	const canShare = typeof navigator !== 'undefined' && 'canShare' in navigator && navigator.canShare?.({ files: [new File(['{}'], 'x.json', { type: 'application/json' })] });

	async function pick(e: Event) {
		error = '';
		pending = null;
		const f = (e.target as HTMLInputElement).files?.[0];
		if (!f) return;
		const r = parseBackup(await f.text());
		if (r.ok) pending = r.backup;
		else error = r.error;
		if (fileInput) fileInput.value = '';
	}
	async function apply(mode: 'merge' | 'replace') {
		if (!pending) return;
		if (mode === 'replace' && !confirm('Replace all profiles on this device with the backup?')) return;
		await app.importBackup(pending, mode);
		app.notify(`Imported ${pending.profiles.length} profile${pending.profiles.length > 1 ? 's' : ''}.`);
		pending = null;
	}
</script>

<TopBar title="Backup" back={to.more()} />

<main class="page stack">
	<section class="card stack">
		<h2>Export</h2>
		<p class="small muted">Progress is stored on this device only. Export a backup to move to another device or to keep it safe. The file contains all profiles, notes and settings.</p>
		<button class="btn primary block" onclick={download}><Icon name="download" />Download backup (.json)</button>
		{#if canShare}<button class="btn block" onclick={share}><Icon name="external" />Share backup…</button>{/if}
	</section>

	<section class="card stack">
		<h2>Import</h2>
		<input bind:this={fileInput} class="sr-only" id="file" type="file" accept="application/json,.json" onchange={pick} />
		<label class="btn block" for="file"><Icon name="upload" />Choose backup file</label>
		{#if error}<p class="small err">{error}</p>{/if}
		{#if pending}
			<div class="inner small stack">
				<p><strong>{pending.profiles.length} profile{pending.profiles.length > 1 ? 's' : ''}</strong>: {pending.profiles.map((p) => p.name).join(', ')}</p>
				{#if pending.exportedAt}<p class="muted">Exported {new Date(pending.exportedAt).toLocaleString()}</p>{/if}
				<div class="row">
					<button class="btn primary grow" onclick={() => apply('merge')}>Merge</button>
					<button class="btn danger grow" onclick={() => apply('replace')}>Replace all</button>
				</div>
				<p class="faint tiny">Merge adds the backup's profiles and keeps the newer copy of any profile that exists on both sides.</p>
			</div>
		{/if}
	</section>
	<p class="tiny faint">Storage: {app.durable ? 'IndexedDB on this device' : 'temporary (this browser does not allow permanent storage)'}.</p>
</main>

<style>
	.err {
		color: var(--danger);
	}
	.inner {
		gap: 8px;
		padding-top: 12px;
		border-top: 1px solid var(--line-2);
	}
	.inner p {
		margin: 0;
	}
	.grow {
		flex: 1;
	}
</style>
