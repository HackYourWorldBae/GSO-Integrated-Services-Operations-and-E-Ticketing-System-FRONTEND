<template>
      <Teleport to="body">
        <div
          v-if="selectedLogForDetail"
          class="fixed inset-0 z-[150] overflow-y-auto bg-slate-950/75 flex items-center justify-center p-3 sm:p-6 pointer-events-auto animate-fade-in"
          @click.self="closeLogDetailModal"
        >
          <div
            class="my-auto bg-white rounded-2xl sm:rounded-3xl border border-slate-200 shadow-2xl max-w-lg w-full p-5 sm:p-6 animate-scale-up space-y-5 max-h-[calc(100dvh-2rem)] sm:max-h-[88vh] overflow-y-auto custom-scrollbar pointer-events-auto"
            @click.stop
          >
            <!-- Modal Header -->
            <div class="flex items-center justify-between pb-4 border-b border-slate-100">
              <div class="flex items-center gap-2.5">
                <div class="p-2.5 rounded-xl bg-purple-50 text-purple-700 shrink-0">
                  <svg class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                  </svg>
                </div>
                <div>
                  <h3 class="text-base font-extrabold text-slate-900 tracking-tight">Log Details</h3>
                  <p class="text-[11px] text-slate-400 font-medium">Record #{{ selectedLogForDetail.id }}</p>
                </div>
              </div>
              <button
                @click="closeLogDetailModal"
                class="p-2 rounded-xl text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors cursor-pointer"
                title="Close"
              >
                <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            <!-- Modal Body Details -->
            <div class="space-y-4">
              <!-- Event Classification & Timestamp -->
              <div class="grid grid-cols-2 gap-3 p-3 rounded-2xl bg-slate-50 border border-slate-200/80">
                <div>
                  <div class="text-[10px] font-bold uppercase tracking-wider text-slate-400">Event</div>
                  <div class="mt-1">
                    <span
                      class="px-2.5 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider border inline-flex items-center"
                      :class="getLogBadgeClass(selectedLogForDetail.event_type)"
                    >
                      {{ formatLogEventName(selectedLogForDetail.event_type) }}
                    </span>
                  </div>
                </div>
                <div>
                  <div class="text-[10px] font-bold uppercase tracking-wider text-slate-400">Recorded At</div>
                  <div class="text-xs font-bold text-slate-800 mt-1 font-mono">
                    {{ formatDate(selectedLogForDetail.created_at) }}
                  </div>
                </div>
              </div>

              <!-- Initiator & Security Info -->
              <div class="grid grid-cols-2 gap-3 p-3 rounded-2xl bg-slate-50 border border-slate-200/80">
                <div>
                  <div class="text-[10px] font-bold uppercase tracking-wider text-slate-400">Initiated By</div>
                  <div class="text-xs font-bold text-slate-800 mt-1">
                    {{ selectedLogForDetail.actor_name || 'System' }}
                  </div>
                </div>
                <div>
                  <div class="text-[10px] font-bold uppercase tracking-wider text-slate-400">Network IP</div>
                  <div class="text-xs font-mono font-bold text-slate-700 mt-1">
                    {{ selectedLogForDetail.ip_address || '127.0.0.1' }}
                  </div>
                </div>
              </div>

              <!-- Operation Outcome & Description -->
              <div class="p-3.5 rounded-2xl bg-white border border-slate-200 space-y-1.5 shadow-2xs">
                <div class="text-[10px] font-bold uppercase tracking-wider text-slate-400">Details</div>
                <p class="text-xs text-slate-800 leading-relaxed font-medium whitespace-pre-wrap">
                  {{ selectedLogForDetail.details || 'No additional details logged.' }}
                </p>
              </div>

              <!-- Device / Environment Summary if available -->
              <div v-if="selectedLogForDetail.device_summary" class="p-3 rounded-2xl bg-slate-50 border border-slate-200 text-xs text-slate-600">
                <span class="text-[10px] font-bold uppercase tracking-wider text-slate-400 block mb-0.5">Environment</span>
                <span class="font-mono text-[11px]">{{ selectedLogForDetail.device_summary }}</span>
              </div>
            </div>

            <!-- Modal Footer -->
            <div class="pt-3 border-t border-slate-100 flex justify-end">
              <button
                @click="closeLogDetailModal"
                type="button"
                class="px-5 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold transition-all cursor-pointer shadow-sm active:scale-95"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      </Teleport>
</template>

<script setup>
defineProps({
  selectedLogForDetail: { type: Object, default: null },
  closeLogDetailModal: { type: Function, required: true },
  formatDate: { type: Function, required: true },
  formatLogEventName: { type: Function, required: true },
  getLogBadgeClass: { type: Function, required: true },
});
</script>
