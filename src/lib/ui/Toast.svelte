<script lang="ts">
	import { fly, fade } from 'svelte/transition';
	import { cubicOut } from 'svelte/easing';
	import { app } from '#lib/store/app.svelte.ts';
	import Icon from './Icon.svelte';

	/*
	 * The toast says what just happened and offers Undo, without getting in the way of the next mark.
	 * It hugs its words in the bottom right, above the bottom nav, where a thumb on an Android phone
	 * already rests, and keeps clear of the column on the left where lists put their checkboxes, so
	 * marking one thing after another never lands on it. It is fixed over the page: nothing moves
	 * when it comes or goes.
	 *  - Marks in a row: it stays where it is and only its words change (no new entrance each time).
	 *  - A tap on it puts it away and does nothing else: a tap never reaches something it hides.
	 *  - A swipe down puts it away too (it came up from there); a short drag springs back.
	 *  - Where its words would lie over a marking control (`data-mark`: a card's mark strip in the
	 *    Images layout spans the whole card), it is only Undo, a 48px round button in the corner,
	 *    clear of every mark's box; its words are still said to screen readers. Once small it stays
	 *    small until it goes, so it never changes shape under a thumb marking one thing after another.
	 * Svelte's transitions run outside CSS, so reduced motion is honoured here.
	 */
	const still = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
	const enter = { y: 12, duration: still ? 0 : 200, easing: cubicOut };
	const leave = { duration: still ? 0 : 140 };

	let el: HTMLDivElement | undefined = $state();
	let compact = $state(false);
	const shown = $derived(!!app.toast);
	const canUndo = $derived(!!app.toast?.undo && app.canUndoFor(app.toast.profileId));

	/** Whether the toast, at its full size, lies over any marking control on the page. */
	function overMark() {
		if (!el) return false;
		const t = el.getBoundingClientRect();
		for (const m of document.querySelectorAll('[data-mark]')) {
			const r = m.getBoundingClientRect();
			if (r.width && r.right > t.left && r.left < t.right && r.bottom > t.top && r.top < t.bottom) return true;
		}
		return false;
	}
	let frame = 0;
	function check() {
		cancelAnimationFrame(frame);
		frame = requestAnimationFrame(() => {
			if (!compact && overMark()) compact = true;
		});
	}
	// A new toast starts at full size; its words changing (marks in a row) keep the size it has.
	$effect(() => {
		if (!shown) compact = false;
	});
	$effect(() => {
		void app.toast?.text;
		if (!shown || compact) return;
		// Measured before the browser paints, so a toast that would cover a mark is never drawn full size.
		if (overMark()) {
			compact = true;
			return;
		}
		addEventListener('scroll', check, { passive: true });
		addEventListener('resize', check);
		return () => {
			removeEventListener('scroll', check);
			removeEventListener('resize', check);
			cancelAnimationFrame(frame);
		};
	});

	let drag: { id: number; y: number; t: number; dy: number } | null = null;

	function down(e: PointerEvent) {
		if (!el || (e.target as Element).closest('.undo')) return;
		drag = { id: e.pointerId, y: e.clientY, t: performance.now(), dy: 0 };
		el.setPointerCapture(e.pointerId);
		el.style.transition = 'none';
		app.holdToast(true);
	}

	function move(e: PointerEvent) {
		if (!drag || !el || e.pointerId !== drag.id) return;
		const dy = e.clientY - drag.y;
		// Down follows the finger; up gives a little and no more.
		drag.dy = dy > 0 ? dy : dy * 0.2;
		if (!still) el.style.transform = `translateY(${drag.dy}px)`;
	}

	function up(e: PointerEvent) {
		if (!drag || !el || e.pointerId !== drag.id) return;
		const { dy, t } = drag;
		drag = null;
		const h = el.offsetHeight;
		const speed = dy / Math.max(1, performance.now() - t);
		const tap = Math.abs(dy) < 8;
		if (tap || dy > h / 2 || speed > 0.11) {
			// Away, on along the way it was going.
			if (!tap && !still) {
				el.style.transition = 'transform 160ms cubic-bezier(0.22, 1, 0.36, 1), opacity 160ms ease-out';
				el.style.transform = `translateY(${h + 16}px)`;
				el.style.opacity = '0';
			}
			app.dismissToast();
			return;
		}
		el.style.transition = 'transform 200ms cubic-bezier(0.22, 1, 0.36, 1)';
		el.style.transform = '';
		app.holdToast(false);
	}

	function cancel(e: PointerEvent) {
		if (!drag || !el || e.pointerId !== drag.id) return;
		drag = null;
		el.style.transition = 'transform 200ms cubic-bezier(0.22, 1, 0.36, 1)';
		el.style.transform = '';
		app.holdToast(false);
	}
</script>

<div class="toast-wrap" aria-live="polite">
	{#if app.toast && compact && !canUndo}
		<!-- Small, with nothing to undo: only heard. -->
		<div class="sr-only" role="status">{app.toast.text}</div>
	{:else if app.toast && compact}
		<div class="toast small" role="status" in:fly|global={enter} out:fade|global={leave}>
			<span class="sr-only">{app.toast.text}</span>
			<button class="undo round hit press" title="Undo" onclick={() => app.undo(app.toast?.profileId)}><Icon name="undo" size={20} /><span class="sr-only">Undo</span></button>
		</div>
	{:else if app.toast}
		<div
			class="toast"
			role="status"
			bind:this={el}
			in:fly|global={enter}
			out:fade|global={compact ? { duration: 0 } : leave}
			onpointerdown={down}
			onpointermove={move}
			onpointerup={up}
			onpointercancel={cancel}
		>
			<span class="text">{app.toast.text}</span>
			{#if canUndo}
				<button class="undo hit press" onclick={() => app.undo(app.toast?.profileId)}><Icon name="undo" size={18} />Undo</button>
			{/if}
		</div>
	{/if}
</div>

<style>
	/*
	 * Bottom right of the page column, above the bottom nav. Its left edge never comes within
	 * --toast-clear of the column's edge: the 56px checkbox column of a list and its inset.
	 */
	.toast-wrap {
		--toast-clear: 78px;
		position: fixed;
		left: 0;
		right: 0;
		bottom: calc(var(--nav-h) + var(--safe-b) + 10px);
		z-index: 30;
		display: grid;
		justify-items: end;
		align-items: end;
		pointer-events: none;
		max-width: 760px;
		margin: 0 auto;
		padding: 0 12px 0 var(--toast-clear);
	}
	.toast {
		pointer-events: auto;
		touch-action: none;
		display: flex;
		align-items: center;
		gap: 4px;
		max-width: 100%;
		min-height: 52px;
		padding: 4px 4px 4px 16px;
		background: var(--surface-3);
		border: 1px solid var(--line);
		border-radius: var(--radius);
		box-shadow: 0 8px 24px #0008;
		user-select: none;
		-webkit-user-select: none;
	}
	.text {
		flex: 1 1 auto;
		min-width: 0;
		padding: 6px 0;
		font-size: 0.9rem;
		line-height: 1.3;
		overflow-wrap: break-word;
		display: -webkit-box;
		-webkit-line-clamp: 3;
		line-clamp: 3;
		-webkit-box-orient: vertical;
		overflow: hidden;
	}
	.undo {
		flex: 0 0 auto;
		display: inline-flex;
		align-items: center;
		gap: 6px;
		min-height: var(--tap);
		padding: 0 14px;
		border-radius: var(--radius-sm);
		color: var(--accent-strong);
		font-weight: 700;
	}
	.undo:active {
		background: var(--surface-2);
	}
	/* Only Undo: a round 48px button in the corner, on the same surface and lift. */
	.toast.small {
		min-height: 0;
		padding: 0;
		border-radius: 50%;
		touch-action: auto;
	}
	.undo.round {
		width: var(--tap);
		height: var(--tap);
		padding: 0;
		justify-content: center;
		border-radius: 50%;
	}
</style>
