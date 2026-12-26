<script setup>
import { useToast } from '@/utils/toast';

const { toasts, toastConfig, dismiss, pause, resume } = useToast();

const VARIANT_CLASSES = {
  success: {
    card: 'border-emerald-200 border-l-emerald-500',
    iconWrap: 'bg-emerald-50 text-emerald-600 ring-1 ring-emerald-200/70',
    title: 'text-emerald-950',
    barTrack: 'bg-emerald-100/80',
    barFill: 'bg-emerald-500',
    closeBtn: 'text-slate-400 hover:text-emerald-700 hover:bg-emerald-50 focus-visible:outline-emerald-600',
  },
  error: {
    card: 'border-rose-200 border-l-rose-500',
    iconWrap: 'bg-rose-50 text-rose-600 ring-1 ring-rose-200/70',
    title: 'text-rose-950',
    barTrack: 'bg-rose-100/80',
    barFill: 'bg-rose-500',
    closeBtn: 'text-slate-400 hover:text-rose-700 hover:bg-rose-50 focus-visible:outline-rose-600',
  },
  warning: {
    card: 'border-amber-200 border-l-amber-500',
    iconWrap: 'bg-amber-50 text-amber-600 ring-1 ring-amber-200/70',
    title: 'text-amber-950',
    barTrack: 'bg-amber-100/80',
    barFill: 'bg-amber-500',
    closeBtn: 'text-slate-400 hover:text-amber-800 hover:bg-amber-50 focus-visible:outline-amber-600',
  },
  info: {
    card: 'border-blue-200 border-l-blue-500',
    iconWrap: 'bg-blue-50 text-blue-600 ring-1 ring-blue-200/70',
    title: 'text-blue-950',
    barTrack: 'bg-blue-100/80',
    barFill: 'bg-blue-500',
    closeBtn: 'text-slate-400 hover:text-blue-700 hover:bg-blue-50 focus-visible:outline-blue-600',
  },
};

const getVariant = (type) => VARIANT_CLASSES[type] || VARIANT_CLASSES.info;

const handlePause = (id) => {
  if (toastConfig.pauseOnHover) pause(id);
};

const handleResume = (id) => {
  if (toastConfig.pauseOnHover) resume(id);
};
</script>

<template>
  <Teleport to="body">
    <div
      role="region"
      aria-label="Notifications"
      class="pointer-events-none fixed z-[100001] flex flex-col gap-2.5 w-[calc(100vw-2rem)] sm:w-[400px] max-w-[420px]"
      :style="{
        top: 'max(1rem, env(safe-area-inset-top))',
        right: 'max(1rem, env(safe-area-inset-right))',
      }"
    >
      <TransitionGroup name="universal-toast">
        <div
          v-for="item in toasts"
          :key="item.id"
          :role="item.type === 'error' || item.type === 'warning' ? 'alert' : 'status'"
          :aria-live="item.type === 'error' || item.type === 'warning' ? 'assertive' : 'polite'"
          aria-atomic="true"
          class="pointer-events-auto relative overflow-hidden rounded-xl border border-l-4 bg-white/95 backdrop-blur-md shadow-xl shadow-slate-900/10"
          :class="getVariant(item.type).card"
          @mouseenter="handlePause(item.id)"
          @mouseleave="handleResume(item.id)"
          @focusin="handlePause(item.id)"
          @focusout="handleResume(item.id)"
        >
          <div class="flex items-start gap-3 px-4 py-3.5">
            <!-- Semantic Icon Badge -->
            <div
              class="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg mt-0.5"
              :class="getVariant(item.type).iconWrap"
              aria-hidden="true"
            >
              <!-- Success -->
              <svg v-if="item.type === 'success'" xmlns="http://www.w3.org/2000/svg" class="h-[18px] w-[18px]" viewBox="0 0 20 20" fill="currentColor">
                <path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clip-rule="evenodd" />
              </svg>
              <!-- Error -->
              <svg v-else-if="item.type === 'error'" xmlns="http://www.w3.org/2000/svg" class="h-[18px] w-[18px]" viewBox="0 0 20 20" fill="currentColor">
                <path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clip-rule="evenodd" />
              </svg>
              <!-- Warning -->
              <svg v-else-if="item.type === 'warning'" xmlns="http://www.w3.org/2000/svg" class="h-[18px] w-[18px]" viewBox="0 0 20 20" fill="currentColor">
                <path fill-rule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clip-rule="evenodd" />
              </svg>
              <!-- Info -->
              <svg v-else xmlns="http://www.w3.org/2000/svg" class="h-[18px] w-[18px]" viewBox="0 0 20 20" fill="currentColor">
                <path fill-rule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clip-rule="evenodd" />
              </svg>
            </div>

            <!-- Copy -->
            <div class="min-w-0 flex-1 max-h-[40vh] overflow-y-auto pr-1">
              <p
                v-if="item.title"
                class="text-[13px] font-bold leading-snug tracking-tight mb-0.5"
                :class="getVariant(item.type).title"
              >
                {{ item.title }}
              </p>
              <p class="text-[13px] font-medium leading-relaxed text-slate-700 break-words [overflow-wrap:anywhere]">
                {{ item.message }}
              </p>
            </div>

            <!-- Dismiss Button -->
            <button
              v-if="item.dismissible"
              type="button"
              aria-label="Dismiss notification"
              class="inline-icon-btn -mr-1 -mt-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-1"
              :class="getVariant(item.type).closeBtn"
              @click="dismiss(item.id)"
            >
              <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                <path fill-rule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clip-rule="evenodd" />
              </svg>
            </button>
          </div>

          <!-- JS-driven Progress Bar (immune to prefers-reduced-motion) -->
          <div
            v-if="!item.persistent"
            class="h-1 w-full overflow-hidden"
            :class="getVariant(item.type).barTrack"
            aria-hidden="true"
          >
            <div
              class="h-full origin-left"
              :class="getVariant(item.type).barFill"
              :style="{ width: `${item.progress}%` }"
            />
          </div>
        </div>
      </TransitionGroup>
    </div>
  </Teleport>
</template>

<style scoped>
.universal-toast-enter-active {
  transition: opacity 0.22s ease, transform 0.22s cubic-bezier(0.16, 1, 0.3, 1);
}

.universal-toast-leave-active {
  transition: opacity 0.18s ease, transform 0.18s ease;
}

.universal-toast-enter-from {
  opacity: 0;
  transform: translateX(16px) scale(0.97);
}

.universal-toast-leave-to {
  opacity: 0;
  transform: translateX(16px) scale(0.97);
}

.universal-toast-move {
  transition: transform 0.22s ease;
}
</style>
