<template>
  <Teleport to="body">
    <Transition name="modal">
      <div
        v-if="showCancelModal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="cancel-ticket-modal-title"
        class="fixed inset-0 z-[150] flex items-center justify-center p-4 bg-slate-950/70 animate-fade-in overflow-y-auto pointer-events-auto"
        @click.self="$emit('close')"
      >
        <div class="w-full max-w-md bg-white rounded-3xl border border-slate-200 shadow-2xl p-6 sm:p-7 transform transition-all my-auto" @click.stop>
          <div class="flex items-center gap-3.5 mb-3">
            <div class="w-11 h-11 rounded-2xl bg-rose-50 border border-rose-100 flex items-center justify-center text-rose-500 shrink-0">
              <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
              </svg>
            </div>
            <div>
              <h3 id="cancel-ticket-modal-title" class="text-lg font-bold text-slate-900 leading-tight">Cancel Request</h3>
              <p class="text-xs text-slate-500 font-mono mt-0.5">#{{ ticketToCancel?.ticketId }}</p>
            </div>
          </div>

          <p class="text-sm text-slate-600 leading-relaxed mb-4">
            Are you sure you want to cancel this request? This can't be undone.
          </p>

          <div class="mb-4">
            <label for="cancel-reason-textarea" class="block text-sm font-semibold text-slate-700 mb-2">Reason (optional)</label>
            <div class="flex flex-wrap gap-1.5 mb-2.5">
              <button
                v-for="r in ['Problem already solved', 'Submitted by mistake', 'Duplicate request', 'Schedule conflict']"
                :key="r"
                type="button"
                @click="cancellationReason = r"
                class="px-3 py-1.5 min-h-[36px] text-xs font-medium rounded-lg border transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
                :class="cancellationReason === r ? 'bg-slate-900 text-white border-slate-900' : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'"
              >
                {{ r }}
              </button>
            </div>
            <textarea
              id="cancel-reason-textarea"
              v-model="cancellationReason"
              rows="2"
              placeholder="Add a short note if needed..."
              class="w-full text-sm p-3 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 outline-none transition-all placeholder:text-slate-400"
            ></textarea>
          </div>

          <div class="flex items-center justify-end gap-2 mt-5">
            <button
              type="button"
              @click="$emit('close')"
              class="min-h-[44px] px-4 py-2.5 text-sm font-semibold text-slate-700 hover:text-slate-900 hover:bg-slate-100 rounded-xl transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-400"
              :disabled="isCancelling"
            >
              Keep Request
            </button>
            <button
              type="button"
              @click="executeCancelTicket"
              class="min-h-[44px] px-5 py-2.5 bg-rose-600 hover:bg-rose-700 text-white text-sm font-semibold rounded-xl transition-all shadow-xs active:scale-[0.98] flex items-center gap-2 cursor-pointer disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500 focus-visible:ring-offset-1"
              :disabled="isCancelling"
            >
              <svg v-if="isCancelling" class="animate-spin h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" aria-hidden="true">
                <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z"></path>
              </svg>
              <span>{{ isCancelling ? 'Cancelling...' : 'Cancel Request' }}</span>
            </button>
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<script setup>
defineProps({
  showCancelModal: Boolean,
  ticketToCancel: { type: Object, default: null },
  isCancelling: Boolean,
  executeCancelTicket: { type: Function, required: true },
});

const cancellationReason = defineModel('cancellationReason', { type: String, default: '' });

defineEmits(['close']);
</script>
