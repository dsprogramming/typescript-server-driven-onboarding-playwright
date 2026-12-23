/**
 * Changes the page with a short fade where the browser can do it, and at once where it cannot or the person wants less motion.
 *
 * The browser may run the change one frame later, but always runs it, and a second change ends the fade of the first.
 */
export function crossfade(change: () => void): void {
  const wantsLessMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (wantsLessMotion || !('startViewTransition' in document)) {
    change();
    return;
  }
  // A fade that is skipped, for example in a hidden tab, rejects here. The change itself has still happened.
  document.startViewTransition(change).ready.catch(() => undefined);
}
