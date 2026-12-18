/**
 * A short tick when the player marks something (Vibration API), so a mark made without looking
 * at the phone is felt. Android Chrome supports it; Safari on iPhone and desktop Firefox have no
 * `navigator.vibrate`, and desktop Chrome has one that does nothing. Where there is no touch
 * screen or no Vibration API the setting is not offered and `tick()` does nothing.
 *
 * Reads the platform on every call (no state kept), so it is safe outside a browser and in tests.
 */

/** Length of the tick, in milliseconds: short enough to feel like a click, long enough for slow motors. */
export const TICK_MS = 10;

type VibrateNav = Navigator & { vibrate?: (pattern: number | number[]) => boolean };

/** The Vibration API and a touch screen: the only devices where a tick can be felt. */
export function canVibrate(): boolean {
	if (typeof navigator === 'undefined' || typeof (navigator as VibrateNav).vibrate !== 'function') return false;
	// A touch screen anywhere, not the primary pointer only: a phone with a mouse still vibrates.
	return typeof matchMedia === 'function' && matchMedia('(any-pointer: coarse)').matches;
}

/**
 * One tick. Call it from the tap that marked something: browsers ignore vibration before the
 * page has been tapped, and a tick that arrives late reads as a buzz, not a click.
 */
export function tick(): void {
	if (!canVibrate()) return;
	try {
		(navigator as VibrateNav).vibrate!(TICK_MS);
	} catch {
		/* blocked by a permissions policy or the browser: marking works the same without it */
	}
}
