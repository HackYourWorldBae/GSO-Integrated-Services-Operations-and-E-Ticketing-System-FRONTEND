<template>
      <Teleport to="body">
        <Transition name="modal">
          <div
            v-if="showCancelModal"
            class="fixed inset-0 z-[150] flex items-center justify-center p-4 bg-slate-950/75 animate-fade-in overflow-y-auto pointer-events-auto"
            @click.self="$emit('close')"
          >
            <div class="w-full max-w-md bg-white rounded-3xl border border-slate-200 shadow-2xl p-6 sm:p-8 transform transition-all my-auto" @click.stop>
              <div class="flex items-center gap-3.5 mb-4">
                <div class="w-12 h-12 rounded-2xl bg-rose-50 border border-rose-100 flex items-center justify-center text-rose-500 shrink-0">
                  <svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                  </svg>
                </div>
                <div>
                  <h3 class="text-lg font-black text-slate-900 leading-tight">Cancel Service Request</h3>
                  <p class="text-xs text-slate-500 font-medium">Ticket <span class="font-mono font-bold text-slate-700">#{{ ticketToCancel?.ticketId }}</span></p>
                </div>
              </div>

              <p class="text-xs text-slate-600 leading-relaxed mb-4">
                Are you sure you want to cancel this request? This action cannot be undone once confirmed.
              </p>

              <!-- Quick Reasons -->
              <div class="mb-3">
                <label class="block text-[10px] font-black text-slate-400 uppercase tracking-wider mb-1.5">Reason for Cancellation</label>
                <div class="flex flex-wrap gap-1.5 mb-2">
                  <button
                    v-for="r in ['Problem already solved', 'Submitted by mistake', 'Duplicate request', 'Schedule conflict']"
                    :key="r"
                    type="button"
                    @click="cancellationReason = r"
                    class="px-2.5 py-1 text-[11px] font-bold rounded-lg border transition-all"
                    :class="cancellationReason === r ? 'bg-slate-900 text-white border-slate-900' : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'"
                  >
                    {{ r }}
                  </button>
                </div>
                <textarea
                  v-model="cancellationReason"
                  rows="2"
                  placeholder="Optional details or reason..."
                  class="w-full text-xs p-3 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:border-slate-400 focus:ring-0 transition-all placeholder:text-slate-400"
                ></textarea>
              </div>

              <!-- Action buttons -->
              <div class="flex items-center justify-end gap-2.5 mt-6">
                <button
                  type="button"
                  @click="$emit('close')"
                  class="px-4 py-2.5 text-xs font-bold text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-xl transition-all"
                  :disabled="isCancelling"
                >
                  Keep Request
                </button>
                <button
                  type="button"
                  @click="executeCancelTicket"
                  class="px-5 py-2.5 bg-rose-600 hover:bg-rose-500 text-white text-xs font-black uppercase tracking-wider rounded-xl transition-all shadow-md shadow-rose-600/20 active:scale-95 flex items-center gap-2"
                  :disabled="isCancelling"
                >
                  <svg v-if="isCancelling" class="animate-spin h-3.5 w-3.5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                    <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z"></path>
                  </svg>
                  <span>{{ isCancelling ? 'Cancelling...' : 'Confirm Cancellation' }}</span>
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
