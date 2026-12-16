import { resolve } from '$app/paths';

/** Typed internal links (respect the configured base path). */
export const to = {
	home: () => resolve('/'),
	tracker: () => resolve('/tracker'),
	checklist: () => resolve('/checklist'),
	category: (category: string) => resolve('/checklist/[category]', { category }),
	areas: () => resolve('/areas'),
	area: (area: string) => resolve('/areas/[area]', { area }),
	achievements: () => resolve('/achievements'),
	achievement: (id: string) => resolve('/achievements/[id]', { id }),
	item: (id: string) => resolve('/item/[id]', { id }),
	search: () => resolve('/search'),
	more: () => resolve('/more'),
	profiles: () => resolve('/more/profiles'),
	setup: () => resolve('/more/setup'),
	completion: () => resolve('/more/completion'),
	choices: () => resolve('/more/choices'),
	/** The choices page scrolled to one choice or point of no return. */
	choice: (id: string) => `${resolve('/more/choices')}?focus=${encodeURIComponent(id)}`,
	backup: () => resolve('/more/backup'),
	about: () => resolve('/more/about'),
	saved: () => resolve('/more/saved'),
	everything: () => resolve('/more/everything')
};
