import { ref, reactive } from 'vue';
import { TOAST_DEFAULTS, TOAST_CATALOG } from '@/constants/toastCatalog';

// ============================================================================
// Universal Toast Notification Store
//
// Timer-driven reactive singleton immune to CSS `prefers-reduced-motion`
// overrides (`animation-duration: 0.01ms !important`) and route transitions.
// Supports `toast.success/error/warning/info/warn`, centralized catalog
// triggers via `toast.trigger(key, params, overrides)`, pause/resume on hover
// or focus, deduplication, and bounded concurrent visible count.
// ============================================================================

const PROGRESS_TICK_MS = 50;

const toasts = ref([]);
const toastConfig = reactive({
  ...TOAST_DEFAULTS,
  durationByType: { ...TOAST_DEFAULTS.durationByType },
});

const timers = new Map();
let nextToastSeq = 1;

const normalizeType = (type) => {
  if (type === 'warn') return 'warning';
  if (type === 'success' || type === 'error' || type === 'warning' || type === 'info') {
    return type;
  }
  return 'info';
};

const clearTimerHandles = (id) => {
  const entry = timers.get(id);
  if (!entry) return;
  if (entry.timeoutId != null) {
    clearTimeout(entry.timeoutId);
    entry.timeoutId = null;
  }
  if (entry.intervalId != null) {
    clearInterval(entry.intervalId);
    entry.intervalId = null;
  }
};

const removeToast = (id) => {
  clearTimerHandles(id);
  timers.delete(id);
  const idx = toasts.value.findIndex((t) => t.id === id);
  if (idx !== -1) {
    toasts.value.splice(idx, 1);
  }
};

const startTimers = (id) => {
  const item = toasts.value.find((t) => t.id === id);
  const timerState = timers.get(id);
  if (!item || !timerState || item.persistent || timerState.remaining <= 0) return;

  clearTimerHandles(id);
  timerState.paused = false;
  timerState.startedAt = Date.now();

  timerState.timeoutId = setTimeout(() => {
    removeToast(id);
  }, timerState.remaining);

  timerState.intervalId = setInterval(() => {
    const state = timers.get(id);
    const current = toasts.value.find((t) => t.id === id);
    if (!state || !current || state.paused || current.duration <= 0) return;

    const elapsed = Date.now() - state.startedAt;
    const left = Math.max(0, state.remaining - elapsed);
    current.progress = Math.max(0, Math.min(100, (left / current.duration) * 100));
  }, PROGRESS_TICK_MS);
};

const pauseToast = (id) => {
  const item = toasts.value.find((t) => t.id === id);
  const timerState = timers.get(id);
  if (!item || !timerState || item.persistent || timerState.paused) return;

  const elapsed = Date.now() - timerState.startedAt;
  timerState.remaining = Math.max(0, timerState.remaining - elapsed);
  timerState.paused = true;
  clearTimerHandles(id);
  item.paused = true;
  if (item.duration > 0) {
    item.progress = Math.max(0, Math.min(100, (timerState.remaining / item.duration) * 100));
  }
};

const resumeToast = (id) => {
  const item = toasts.value.find((t) => t.id === id);
  const timerState = timers.get(id);
  if (!item || !timerState || item.persistent || !timerState.paused) return;

  item.paused = false;
  if (timerState.remaining <= 0) {
    removeToast(id);
    return;
  }
  startTimers(id);
};

const resolveDuration = (type, options = {}) => {
  if (options.persistent === true) return 0;
  if (options.autoClose === false) return 0;
  if (typeof options.duration === 'number') {
    return options.duration > 0 ? options.duration : 0;
  }
  if (typeof options.autoClose === 'number') {
    return options.autoClose > 0 ? options.autoClose : 0;
  }
  return toastConfig.durationByType[type] ?? TOAST_DEFAULTS.durationByType.info;
};

const evictIfNeeded = () => {
  while (toasts.value.length >= toastConfig.maxVisible) {
    const oldestDismissibleIdx = toasts.value.findIndex((t) => !t.persistent);
    const targetIdx = oldestDismissibleIdx !== -1 ? oldestDismissibleIdx : 0;
    const victim = toasts.value[targetIdx];
    if (!victim) break;
    removeToast(victim.id);
  }
};

const pushToast = (rawType, message, options = {}) => {
  const type = normalizeType(rawType);
  const text = message == null ? '' : String(message);
  if (!text) return null;

  const duration = resolveDuration(type, options);
  const persistent = duration === 0;
  const now = Date.now();

  // Dedupe identical messages fired within the configured window
  if (toastConfig.dedupeWindowMs > 0) {
    const duplicate = toasts.value.find(
      (t) =>
        t.type === type &&
        t.message === text &&
        (t.title || '') === (options.title || '') &&
        now - t.createdAt < toastConfig.dedupeWindowMs
    );
    if (duplicate) {
      duplicate.createdAt = now;
      duplicate.progress = 100;
      duplicate.duration = duration;
      duplicate.persistent = persistent;
      duplicate.paused = false;
      clearTimerHandles(duplicate.id);
      if (!persistent) {
        timers.set(duplicate.id, {
          timeoutId: null,
          intervalId: null,
          startedAt: now,
          remaining: duration,
          duration,
          paused: false,
        });
        startTimers(duplicate.id);
      }
      return duplicate.id;
    }
  }

  evictIfNeeded();

  const id = `toast-${nextToastSeq++}`;
  const toastItem = {
    id,
    type,
    title: options.title || '',
    message: text,
    catalogKey: options.catalogKey || null,
    duration,
    persistent,
    progress: 100,
    paused: false,
    createdAt: now,
    dismissible: options.dismissible !== false,
  };

  toasts.value.push(toastItem);

  if (!persistent) {
    timers.set(id, {
      timeoutId: null,
      intervalId: null,
      startedAt: now,
      remaining: duration,
      duration,
      paused: false,
    });
    startTimers(id);
  }

  return id;
};

const clearAllToasts = () => {
  for (const id of Array.from(timers.keys())) {
    clearTimerHandles(id);
  }
  timers.clear();
  toasts.value = [];
};

const configureToast = (partial = {}) => {
  if (!partial || typeof partial !== 'object') return;
  if (partial.durationByType && typeof partial.durationByType === 'object') {
    Object.assign(toastConfig.durationByType, partial.durationByType);
  }
  const { durationByType: _ignored, ...rest } = partial;
  Object.assign(toastConfig, rest);
};

const triggerCatalogToast = (catalogKey, params = {}, overrides = {}) => {
  const entry = TOAST_CATALOG[catalogKey];
  if (!entry) {
    console.warn(`[toast] Unknown catalog key "${catalogKey}"`);
    return pushToast(
      overrides.type || 'info',
      overrides.message || String(catalogKey),
      overrides
    );
  }

  const resolvedMessage =
    overrides.message !== undefined
      ? overrides.message
      : typeof entry.message === 'function'
        ? entry.message(params)
        : entry.message;

  return pushToast(overrides.type || entry.type, resolvedMessage, {
    title: overrides.title !== undefined ? overrides.title : entry.title,
    duration:
      overrides.duration !== undefined
        ? overrides.duration
        : overrides.autoClose !== undefined
          ? undefined
          : entry.duration,
    autoClose: overrides.autoClose,
    persistent: overrides.persistent,
    dismissible: overrides.dismissible,
    catalogKey: entry.key,
  });
};

export const toast = {
  success: (message, options) => pushToast('success', message, options),
  error: (message, options) => pushToast('error', message, options),
  warning: (message, options) => pushToast('warning', message, options),
  warn: (message, options) => pushToast('warning', message, options),
  info: (message, options) => pushToast('info', message, options),
  trigger: triggerCatalogToast,
  dismiss: removeToast,
  clearAll: clearAllToasts,
  pause: pauseToast,
  resume: resumeToast,
  configure: configureToast,
  POSITION: {
    TOP_RIGHT: 'top-right',
    TOP_LEFT: 'top-left',
    BOTTOM_RIGHT: 'bottom-right',
    BOTTOM_LEFT: 'bottom-left',
  },
};

export const useToast = () => ({
  toasts,
  toastConfig,
  toast,
  dismiss: removeToast,
  clearAll: clearAllToasts,
  pause: pauseToast,
  resume: resumeToast,
  configure: configureToast,
  trigger: triggerCatalogToast,
});
