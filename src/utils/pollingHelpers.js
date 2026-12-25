/**
 * pollingHelpers.js
 *
 * Shared visibility-aware polling + debounced focus/visibilitychange helper.
 * Prevents background tabs from wasting CPU/RAM/requests and avoids
 * double-firing when window.focus and document.visibilitychange occur back-to-back.
 */

export function createVisibilityAwarePoller(fn, intervalMs, options = {}) {
  const focusCooldownMs = options.focusCooldownMs ?? 3000;
  const shouldPoll = options.shouldPoll ?? (() => true);

  let timer = null;
  let lastTriggerAt = 0;
  let stopped = false;

  const run = (respectCooldown = false) => {
    if (stopped) return;
    if (typeof document !== 'undefined' && document.hidden) return;
    if (!shouldPoll()) return;

    const now = Date.now();
    if (respectCooldown && now - lastTriggerAt < focusCooldownMs) return;
    lastTriggerAt = now;

    fn();
  };

  const onVisibilityOrFocus = () => {
    if (typeof document !== 'undefined' && document.hidden) return;
    run(true);
  };

  timer = setInterval(() => run(false), intervalMs);

  if (typeof window !== 'undefined') {
    window.addEventListener('focus', onVisibilityOrFocus);
  }
  if (typeof document !== 'undefined') {
    document.addEventListener('visibilitychange', onVisibilityOrFocus);
  }

  return {
    triggerNow: () => run(false),
    stop: () => {
      stopped = true;
      if (timer) {
        clearInterval(timer);
        timer = null;
      }
      if (typeof window !== 'undefined') {
        window.removeEventListener('focus', onVisibilityOrFocus);
      }
      if (typeof document !== 'undefined') {
        document.removeEventListener('visibilitychange', onVisibilityOrFocus);
      }
    },
  };
}
