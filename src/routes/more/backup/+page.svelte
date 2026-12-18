<script lang="ts">
	import { app } from '#lib/store/app.svelte.ts';
	import { BACKUP_ACCEPT, backupFileName, lastBackupLabel, parseBackup, shareFileName, type Backup } from '#lib/store/backup.ts';
	import TopBar from '#lib/ui/TopBar.svelte';
	import Icon from '#lib/ui/Icon.svelte';
	import { to } from '#lib/ui/nav.ts';

	let pending = $state<Backup | null>(null);
	let error = $state('');
	let fileInput: HTMLInputElement | undefined = $state();
	let sharing = $state(false);

	/** The backup as a file: `.json` to download, the same JSON as plain text to share (see `shareFileName`). */
	function file(kind: 'download' | 'share'): File {
		const text = JSON.stringify(app.exportBackup(), null, 1);
		return kind === 'share' ? new File([text], shareFileName(), { type: 'text/plain' }) : new File([text], backupFileName(), { type: 'application/json' });
	}

	async function download(message = 'Backup saved to your downloads.') {
		await app.flush();
		const f = file('download');
		const url = URL.createObjectURL(f);
		const a = document.createElement('a');
		a.href = url;
		a.download = f.name;
		a.click();
		setTimeout(() => URL.revokeObjectURL(url), 1000);
		app.backedUp();
		app.notify(message);
	}

	/**
	 * Hand the backup to another app (Drive, email, a chat with yourself) through the system share
	 * sheet. The share starts straight from the tap: the browser allows it only right after one.
	 */
	async function share() {
		if (sharing) return;
		sharing = true;
		try {
			await navigator.share({ files: [file('share')], title: 'Pale Ledger backup' });
			app.backedUp();
			app.notify('Backup shared.');
		} catch (e) {
			// Closing the share sheet is not a failure, and nothing left the device.
			if ((e as Error)?.name !== 'AbortError') await download('Sharing did not work here, so the backup was downloaded instead.');
		} finally {
			sharing = false;
		}
	}

	/** Whether this browser can share a file (Android Chrome, Safari, Chrome on Windows and macOS). */
	const canShare = (() => {
		try {
			return typeof navigator !== 'undefined' && typeof navigator.share === 'function' && navigator.canShare?.({ files: [new File(['{}'], 'x.txt', { type: 'text/plain' })] }) === true;
		} catch {
			return false;
		}
	})();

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
		<p class="small last" class:muted={!app.lastBackup}>{lastBackupLabel(app.lastBackup)}</p>
		{#if canShare}
			<button class="btn primary block" disabled={sharing} onclick={share}><Icon name="share" />Share backup…</button>
			<button class="btn block" onclick={() => download()}><Icon name="download" />Download backup (.json)</button>
			<p class="tiny faint">Share sends it to another app, like Drive or email, as a text file. Import takes either file.</p>
		{:else}
			<button class="btn primary block" onclick={() => download()}><Icon name="download" />Download backup (.json)</button>
		{/if}
	</section>

	<section class="card stack">
		<h2>Import</h2>
		<input bind:this={fileInput} class="sr-only" id="file" type="file" accept={BACKUP_ACCEPT} onchange={pick} />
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
	.last {
		margin: 0;
	}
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
