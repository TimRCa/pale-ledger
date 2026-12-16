/** Captures the browser's install prompt (Android Chrome / desktop Chromium). */
interface BeforeInstallPromptEvent extends Event {
	prompt(): Promise<void>;
	userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

class Install {
	event = $state<BeforeInstallPromptEvent | null>(null);
	installed = $state(false);

	listen() {
		if (typeof window === 'undefined') return;
		this.installed = window.matchMedia('(display-mode: standalone)').matches;
		window.addEventListener('beforeinstallprompt', (e) => {
			e.preventDefault();
			this.event = e as BeforeInstallPromptEvent;
		});
		window.addEventListener('appinstalled', () => {
			this.installed = true;
			this.event = null;
		});
	}

	async prompt() {
		if (!this.event) return;
		await this.event.prompt();
		await this.event.userChoice;
		this.event = null;
	}
}

export const install = new Install();
