<script lang="ts" module>
	// Original, generic line icons (24×24). No game art.
	const P: Record<string, string> = {
		home: 'M3 11l9-7 9 7M5 10v10h5v-6h4v6h5V10',
		list: 'M8 6h13M8 12h13M8 18h13M3.5 6h.01M3.5 12h.01M3.5 18h.01',
		map: 'M9 4L3 6v14l6-2 6 2 6-2V4l-6 2-6-2zM9 4v14M15 6v14',
		trophy: 'M7 4h10v4a5 5 0 01-10 0V4zM7 6H4a3 3 0 003 4M17 6h3a3 3 0 01-3 4M12 13v4M8 21h8M9 17h6',
		more: 'M5 12h.01M12 12h.01M19 12h.01',
		search: 'M11 4a7 7 0 100 14 7 7 0 000-14zM20 20l-4-4',
		check: 'M5 12.5l4.5 4.5L19 7.5',
		undo: 'M9 7L4 12l5 5M4 12h11a5 5 0 010 10h-2',
		back: 'M15 5l-7 7 7 7',
		chevron: 'M9 5l7 7-7 7',
		down: 'M6 9l6 6 6-6',
		updown: 'M8 9.5l4-4 4 4M8 14.5l4 4 4-4',
		x: 'M6 6l12 12M18 6L6 18',
		plus: 'M12 5v14M5 12h14',
		minus: 'M5 12h14',
		external: 'M14 4h6v6M20 4l-9 9M18 14v6H4V6h6',
		star: 'M12 3.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.9l-5.2 2.7 1-5.8-4.3-4.1 5.9-.9z',
		bookmark: 'M6 3h12v18l-6-4-6 4z',
		note: 'M5 4h14v12l-4 4H5zM15 20v-4h4M8 9h8M8 13h5',
		filter: 'M4 5h16l-6 8v5l-4 2v-7z',
		grid: 'M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z',
		rows: 'M4 6h16M4 12h16M4 18h16',
		info: 'M12 3a9 9 0 100 18 9 9 0 000-18zM12 11v6M12 7.5h.01',
		warning: 'M12 4L2.5 20h19zM12 10v5M12 17.5h.01',
		lock: 'M6 11h12v9H6zM8.5 11V8a3.5 3.5 0 017 0v3',
		eye: 'M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12zM12 9a3 3 0 100 6 3 3 0 000-6z',
		eyeoff: 'M3 3l18 18M10.6 6.1A9.8 9.8 0 0112 6c6 0 10 6 10 6a17 17 0 01-3.3 3.8M6.4 7.5C3.8 9.3 2 12 2 12s4 6 10 6c1.4 0 2.7-.3 3.9-.8',
		user: 'M12 4a4 4 0 100 8 4 4 0 000-8zM4 20a8 8 0 0116 0',
		download: 'M12 4v11M7 10l5 5 5-5M4 20h16',
		upload: 'M12 20V9M7 14l5-5 5 5M4 4h16',
		share: 'M18 2.5a2.5 2.5 0 100 5 2.5 2.5 0 000-5zM6 9.5a2.5 2.5 0 100 5 2.5 2.5 0 000-5zM18 16.5a2.5 2.5 0 100 5 2.5 2.5 0 000-5zM8.2 10.8l7.6-4.4M8.2 13.2l7.6 4.4',
		sliders: 'M4 7h10M18 7h2M4 17h2M10 17h10M16 4v6M8 14v6',
		book: 'M5 4h11a3 3 0 013 3v13H8a3 3 0 01-3-3zM5 17a3 3 0 013-3h11',
		wand: 'M4 20L15 9M14 4v2M19 9h2M17.5 5.5l1.5-1.5M12 7l5 5',
		fork: 'M6 3v6a6 6 0 006 6 6 6 0 006-6V3M12 15v6',
		percent: 'M19 5L5 19M7 5a2 2 0 100 4 2 2 0 000-4zM17 15a2 2 0 100 4 2 2 0 000-4z',
		target: 'M12 3a9 9 0 100 18 9 9 0 000-18zM12 7a5 5 0 100 10 5 5 0 000-10zM12 11a1 1 0 100 2 1 1 0 000-2z',
		zoomin: 'M11 4a7 7 0 100 14 7 7 0 000-14zM20 20l-4-4M11 8v6M8 11h6',
		zoomout: 'M11 4a7 7 0 100 14 7 7 0 000-14zM20 20l-4-4M8 11h6',
		reset: 'M4 12a8 8 0 108-8 8.5 8.5 0 00-6 2.5L4 8M4 4v4h4',
		// category icons
		wing: 'M3 17c4-1 7-4 9-9 1 4 4 7 9 8-4 2-8 2-11 0-2 1-4 1-7 1z',
		soul: 'M12 3c3 4 6 6 6 10a6 6 0 01-12 0c0-2 1-3 2-4 0 2 1 3 2 3-1-3 0-6 2-9z',
		nail: 'M12 2l2 12-2 3-2-3zM8 17h8M12 17v5',
		charm: 'M12 3l7 4v6c0 4-3 7-7 8-4-1-7-4-7-8V7zM12 8v8M8 12h8',
		skull: 'M12 3a8 8 0 00-8 8c0 3 2 5 3 6v3h10v-3c1-1 3-3 3-6a8 8 0 00-8-8zM9 11h.01M15 11h.01M10 17v3M14 17v3',
		ghost: 'M6 20V10a6 6 0 0112 0v10l-2-2-2 2-2-2-2 2-2-2zM10 10h.01M14 10h.01',
		eyeclosed: 'M3 12c3 4 15 4 18 0M7 15l-1 2M12 16v2M17 15l1 2',
		essence: 'M12 2v4M12 18v4M2 12h4M18 12h4M5 5l3 3M16 16l3 3M5 19l3-3M16 8l3-3M12 9a3 3 0 100 6 3 3 0 000-6z',
		mask: 'M5 4h14v7a7 7 0 01-14 0zM9 10h.01M15 10h.01M9 15c2 1 4 1 6 0',
		vessel: 'M9 3h6v3l3 4v8a3 3 0 01-3 3H9a3 3 0 01-3-3v-8l3-4zM6 13h12',
		ore: 'M4 15l4-9 8-2 4 7-5 9-8-1zM8 6l3 6 9-1M11 12l-4 7',
		notch: 'M12 3a9 9 0 100 18 9 9 0 000-18zM12 8a4 4 0 100 8 4 4 0 000-8z',
		grub: 'M8 20c-3 0-4-3-3-5l2-5c1-3 3-5 5-5s4 2 5 5l2 5c1 2 0 5-3 5zM10 10h.01M14 10h.01M9 15h6',
		root: 'M12 3v8M12 11c-4 1-6 4-7 9M12 11c4 1 6 4 7 9M12 11v10M8 7l4 4 4-4',
		journal: 'M6 3h12v18H6zM9 3v18M12 8h4M12 12h4',
		stag: 'M7 3l2 4M17 3l-2 4M5 6l4 2h6l4-2M9 8v4l-2 8M15 8v4l2 8M9 12h6',
		bench: 'M4 10h16M5 10v8M19 10v8M4 14h16M7 6h10v4',
		tram: 'M6 4h12a2 2 0 012 2v10H4V6a2 2 0 012-2zM4 11h16M8 16l-2 4M16 16l2 4M8 13.5h.01M16 13.5h.01',
		key: 'M8 14a4 4 0 110-8 4 4 0 010 8zM11 10h10M18 10v4M15 10v3',
		relic: 'M12 3l3 6 6 1-4 4 1 7-6-3-6 3 1-7-4-4 6-1z',
		egg: 'M12 3c4 0 7 6 7 11a7 7 0 01-14 0c0-5 3-11 7-11z',
		npc: 'M12 3a4 4 0 100 8 4 4 0 000-8zM5 21v-2a5 5 0 015-5h4a5 5 0 015 5v2',
		crown: 'M3 8l4 4 5-7 5 7 4-4-2 11H5zM5 19h14',
		flame: 'M12 3c1 4 6 6 6 11a6 6 0 01-12 0c0-3 2-5 3-6 0 2 1 3 2 3 0-3 0-5 1-8z',
		statue: 'M9 3h6v4H9zM8 7h8l-1 8H9zM6 15h12v3H6zM5 18h14v3H5z',
		secret: 'M4 4h16v16H4zM4 4l16 16M12 4v6M4 12h6',
		unknown: 'M12 3a9 9 0 100 18 9 9 0 000-18zM9.5 9.5a2.5 2.5 0 114 2c-1 .7-1.5 1.2-1.5 2.5M12 17h.01',
		door: 'M6 21V4h12v17M3 21h18M14 12h.01',
		pin: 'M12 21s-7-6.2-7-11.5a7 7 0 0114 0C19 14.8 12 21 12 21zM12 7a2.5 2.5 0 100 5 2.5 2.5 0 000-5z',
		sun: 'M12 8a4 4 0 100 8 4 4 0 000-8zM12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4',
		sparkle: 'M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8zM19 15l.8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8z',
		compass: 'M12 3a9 9 0 100 18 9 9 0 000-18zM15.5 8.5l-2 5-5 2 2-5z',
		clock: 'M12 3a9 9 0 100 18 9 9 0 000-18zM12 7v5l3 2',
		follow: 'M12 3a9 9 0 100 18 9 9 0 000-18zM12 8a4 4 0 100 8 4 4 0 000-8zM12 1v4M12 19v4M1 12h4M19 12h4'
	};
	export const ICONS = P;
</script>

<script lang="ts">
	let { name, size = 22, label, class: cls = '', weight = 1.8 }: { name: string; size?: number; label?: string; class?: string; weight?: number } = $props();
	const filled = $derived(name === 'star-filled' || name === 'bookmark-filled');
	const d = $derived(P[name.replace('-filled', '')] ?? P.info);
</script>

<svg
	class={cls}
	width={size}
	height={size}
	viewBox="0 0 24 24"
	fill={filled ? 'currentColor' : 'none'}
	stroke="currentColor"
	stroke-width={weight}
	stroke-linecap="round"
	stroke-linejoin="round"
	role={label ? 'img' : undefined}
	aria-label={label}
	aria-hidden={label ? undefined : 'true'}><path {d} /></svg
>
