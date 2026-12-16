/**
 * Keep the screen on while the app is visible (Screen Wake Lock API), for playing with the phone
 * propped up beside the console. The browser drops the lock when the page is hidden, so it is
 * taken again when the page comes back.
 */
type Sentinel = { release(): Promise<void>; addEventListener(t: 'release', f: () => void): void };
type WakeNav = Navigator & { wakeLock?: { request(type: 'screen'): Promise<Sentinel> } };

class Wake {
	supported = typeof navigator !== 'undefined' && 'wakeLock' in navigator;
	active = $state(false);
	private want = false;
	private sentinel: Sentinel | null = null;
	private listening = false;

	async set(on: boolean) {
		this.want = on;
		if (!this.supported) return;
		if (!this.listening) {
			this.listening = true;
			document.addEventListener('visibilitychange', () => {
				if (document.visibilityState === 'visible' && this.want && !this.sentinel) void this.acquire();
			});
		}
		if (on) await this.acquire();
		else await this.sentinel?.release().catch(() => {});
	}

	private async acquire() {
		if (this.sentinel || document.visibilityState !== 'visible') return;
		try {
			const s = await (navigator as WakeNav).wakeLock!.request('screen');
			this.sentinel = s;
			this.active = true;
			s.addEventListener('release', () => {
				this.sentinel = null;
				this.active = false;
			});
		} catch {
			this.active = false;
		}
	}
}

export const wake = new Wake();
