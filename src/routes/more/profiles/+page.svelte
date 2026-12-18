<script lang="ts">
	import { app } from '#lib/store/app.svelte.ts';
	import { PROFILE_KINDS, PROTECTIONS, suggestedProtection, type ProfileKind } from '#lib/logic/progress.ts';
	import ProtectionQuestion from '#lib/ui/ProtectionQuestion.svelte';
	import { completion, achievementSummary } from '#lib/logic/evaluate.ts';
	import TopBar from '#lib/ui/TopBar.svelte';
	import Icon from '#lib/ui/Icon.svelte';
	import { to } from '#lib/ui/nav.ts';
	import { goto } from '$app/navigation';

	let adding = $state(false);
	let name = $state('');
	let kind = $state<ProfileKind>('main');
	// Follows the kind of save until the player picks an answer themselves.
	let played = $state<string | undefined>(undefined);
	const answer = $derived(played ?? suggestedProtection(kind));
	let editing = $state<string | null>(null);
	let editName = $state('');
	let editKind = $state<ProfileKind>('main');
	let resetting = $state(false);
	let resetNotes = $state(false);
	const kindLabel = (k: ProfileKind) => PROFILE_KINDS.find((x) => x.kind === k)!.label;

	function create() {
		app.createProfile(name || kindLabel(kind), kind, PROTECTIONS.find((x) => x.id === answer)!.lift);
		adding = false;
		name = '';
		played = undefined;
		goto(to.setup());
	}
	function startEdit(id: string) {
		const p = app.profiles.find((x) => x.id === id)!;
		editing = id;
		resetting = resetNotes = false;
		editName = p.name;
		editKind = p.kind;
	}
	function saveEdit() {
		if (editing) app.updateProfile(editing, { name: editName.trim() || 'Save', kind: editKind });
		editing = null;
	}
	function reset(id: string) {
		app.resetProgress(id, { notes: resetNotes });
		resetting = resetNotes = false;
		editing = null;
	}
	function remove(id: string) {
		const p = app.profiles.find((x) => x.id === id)!;
		if (confirm(`Delete the profile "${p.name}" and all its progress? Export a backup first if unsure.`)) {
			app.deleteProfile(id);
			editing = null;
		}
	}
</script>

<TopBar title="Profiles" back={to.more()} />

<main class="page stack">
	<p class="small muted">One profile per save file. Achievements count across all profiles, so Steel Soul, speedrun and the other side of exclusive choices can live in their own profiles.</p>
	<div class="list">
		{#each app.profiles as p (p.id)}
			{@const c = completion(p).percent}
			{@const a = achievementSummary(p).unlocked}
			{#if editing === p.id}
				<div class="edit stack">
					<label class="small muted" for="en">Name</label>
					<input id="en" type="text" bind:value={editName} maxlength="60" />
					<label class="small muted" for="ek">Type</label>
					<select id="ek" bind:value={editKind}>
						{#each PROFILE_KINDS as k (k.kind)}<option value={k.kind}>{k.label}</option>{/each}
					</select>
					<div class="row">
						<button class="btn primary grow" onclick={saveEdit}>Save</button>
						<button class="btn" onclick={() => app.duplicateProfile(p.id)}>Duplicate</button>
						<button class="btn danger" disabled={app.profiles.length <= 1} onclick={() => remove(p.id)}>Delete</button>
					</div>
					{#if !resetting}
						<button class="btn block danger" onclick={() => (resetting = true)}><Icon name="undo" size={18} />Reset progress</button>
					{:else}
						<div class="card reset stack" role="group" aria-label="Reset progress">
							<strong>Start {p.name} over?</strong>
							<p class="small muted">
								Clears everything marked on this profile: items, confirmed achievements, the session history and where you are. The name, type and other profiles stay. You can undo it right after; for safety, <a href={to.backup()}>download a backup</a> first.
							</p>
							<label class="check small"><input type="checkbox" bind:checked={resetNotes} />Also clear notes, favourites and Later</label>
							<div class="row">
								<button class="btn danger grow" onclick={() => reset(p.id)}>Reset progress</button>
								<button class="btn" onclick={() => (resetting = false)}>Cancel</button>
							</div>
						</div>
					{/if}
				</div>
			{:else}
				<div class="prow">
					<button class="link-row" onclick={() => app.switchProfile(p.id)} aria-pressed={p.id === app.activeId}>
						<span class="radio" class:on={p.id === app.activeId}></span>
						<span class="grow">
							<span>{p.name}</span><br />
							<span class="small muted">{kindLabel(p.kind)} · {c}% · {a}/63</span>
						</span>
					</button>
					<button class="icon" aria-label={`Edit ${p.name}`} onclick={() => startEdit(p.id)}><Icon name="sliders" size={20} /></button>
				</div>
			{/if}
		{/each}
	</div>

	{#if adding}
		<section class="card stack">
			<h2>New profile</h2>
			<div class="kinds">
				{#each PROFILE_KINDS as k (k.kind)}
					<button class="kind" class:on={kind === k.kind} onclick={() => (kind = k.kind)} aria-pressed={kind === k.kind}>
						<strong>{k.label}</strong><span class="small muted">{k.description}</span>
					</button>
				{/each}
			</div>
			<input type="text" bind:value={name} placeholder={kindLabel(kind)} maxlength="60" aria-label="Profile name" />
			<h3>Have you played Hollow Knight before?</h3>
			<p class="small muted">Sets how much this save hides of what you have not come across yet.</p>
			<ProtectionQuestion selected={answer} pick={(id) => (played = id)} />
			<div class="row">
				<button class="btn primary grow" onclick={create}>Create and set up</button>
				<button class="btn" onclick={() => (adding = false)}>Cancel</button>
			</div>
		</section>
	{:else}
		<button class="btn block" onclick={() => (adding = true)}><Icon name="plus" />Add profile</button>
	{/if}
</main>

<style>
	.prow {
		display: flex;
		align-items: center;
	}
	.prow .link-row {
		flex: 1;
	}
	.icon {
		width: 52px;
		height: 56px;
		display: grid;
		place-items: center;
		color: var(--muted);
	}
	.radio {
		width: 22px;
		height: 22px;
		border-radius: 50%;
		border: 2px solid var(--locked);
		flex: 0 0 auto;
	}
	.radio.on {
		border-color: color-mix(in srgb, var(--essence) 70%, transparent);
		background: radial-gradient(circle, var(--essence) 0 5px, transparent 6px);
	}
	.grow {
		flex: 1;
		min-width: 0;
	}
	.edit {
		padding: 14px;
	}
	.kinds {
		display: grid;
		gap: 8px;
	}
	.kind {
		display: flex;
		flex-direction: column;
		gap: 2px;
		text-align: left;
		padding: 10px 12px;
		border-radius: var(--radius-sm);
		border: 1px solid var(--line);
		background: var(--surface-2);
	}
	.kind.on {
		border-color: color-mix(in srgb, var(--essence) 55%, var(--line-2));
		background: color-mix(in srgb, var(--essence) 9%, var(--surface-2));
	}
	h3 {
		margin: 6px 0 0;
		font-size: 1rem;
	}
	h3 + p {
		margin: 0;
	}
	.reset {
		border-color: color-mix(in srgb, var(--danger) 55%, var(--line));
		gap: 8px;
	}
	.reset p {
		margin: 0;
	}
	.check {
		display: flex;
		align-items: center;
		gap: 10px;
		min-height: 40px;
	}
	.check input {
		width: 20px;
		height: 20px;
		accent-color: var(--danger);
	}
</style>
