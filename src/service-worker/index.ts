/// <reference types="@sveltejs/kit" />
/**
 * Offline support: precaches the app shell and static files at install time and serves them
 * cache-first. Navigations fall back to the cached SPA shell, so every route works offline.
 * Progress lives in IndexedDB, which the service worker never touches, so updates keep it.
 */
import { self } from '$app/service-worker';
import { immutable, assets } from '$app/manifest';
import { version } from '$app/env';

const CACHE = `pale-ledger-${version}`;
const scope = new URL(self.registration.scope);
// The app shell is the scope root: every static host serves the SPA there (index.html itself may 404, as under `vite preview`).
const SHELL = scope.pathname;
const PRECACHE = [...immutable.map((f) => f.path), ...assets.map((f) => f.path), SHELL];

self.addEventListener('install', (event) => {
	event.waitUntil(
		caches
			.open(CACHE)
			.then((c) => c.addAll(PRECACHE.map((p) => new URL(p, scope).pathname)))
			.then(() => self.skipWaiting())
	);
});

self.addEventListener('activate', (event) => {
	event.waitUntil(
		caches
			.keys()
			.then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
			.then(() => self.clients.claim())
	);
});

self.addEventListener('fetch', (event) => {
	const req = event.request;
	if (req.method !== 'GET') return;
	const url = new URL(req.url);
	if (url.origin !== self.location.origin) return;

	if (req.mode === 'navigate') {
		// Network first for pages so a new version is picked up; cached shell when offline.
		// `no-cache` asks the server every time: hosts let browsers keep a page for minutes, and an
		// old page would load the old version's scripts. (A navigate request cannot be cloned
		// with options, so this fetches by URL.)
		event.respondWith(
			fetch(url.href, { cache: 'no-cache', credentials: 'same-origin' })
				.then((res) => {
					if (res.ok) {
						const copy = res.clone();
						void caches.open(CACHE).then((c) => c.put(SHELL, copy));
					}
					return res;
				})
				.catch(async () => (await caches.match(SHELL, { ignoreVary: true })) ?? Response.error())
		);
		return;
	}

	// ignoreVary: hosts often send `Vary: Origin`, and module scripts are requested with an
	// Origin header the precache request did not have, which would otherwise miss the cache.
	event.respondWith(
		caches.match(req, { ignoreVary: true }).then(
			(hit) =>
				hit ??
				fetch(req).then((res) => {
					if (res.ok && res.type === 'basic') {
						const copy = res.clone();
						void caches.open(CACHE).then((c) => c.put(req, copy));
					}
					return res;
				})
		)
	);
});
