<template>
      <!-- Archive Inactive Users Modal -->
      <div
        v-if="isArchiveModalOpen"
        class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 animate-fade-in"
        @click.self="closeArchiveInactiveModal"
      >
        <div class="relative w-full max-w-xl bg-white rounded-3xl shadow-2xl border border-slate-200 overflow-hidden animate-scale-up">
          <!-- Modal Header -->
          <div class="px-6 py-5 bg-gradient-to-r from-amber-50 to-orange-50 border-b border-amber-100 flex items-start justify-between gap-4">
            <div class="flex items-center gap-3">
              <div class="w-10 h-10 rounded-2xl bg-amber-100 border border-amber-300 text-amber-700 flex items-center justify-center shrink-0 shadow-2xs">
                <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 8h14M5 8a2 2 0 110-4h14a2 2 0 110 4M5 8v10a2 2 0 002 2h10a2 2 0 002-2V8m-9 4h4" />
                </svg>
              </div>
              <div>
                <h3 class="text-base font-black text-slate-900 tracking-tight">Archive Inactive Users</h3>
                <p class="text-xs text-slate-500 font-medium mt-0.5">Accounts with no logins or service ticket requests for 6+ months</p>
              </div>
            </div>
            <button
              type="button"
              @click="closeArchiveInactiveModal"
              :disabled="isArchivingLoading"
              class="p-1.5 rounded-xl text-slate-400 hover:text-slate-600 hover:bg-white/80 transition-colors disabled:opacity-50 cursor-pointer"
            >
              <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          <!-- Modal Body -->
          <div class="p-6 space-y-4">
            <!-- Informational Policy Banner -->
            <div class="p-4 rounded-2xl bg-amber-50/70 border border-amber-200/80 text-xs text-amber-900 space-y-1.5">
              <div class="flex items-center gap-2 font-bold text-amber-950">
                <svg class="w-4 h-4 text-amber-600 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <span>Inactivity Archive Policy (180+ Days)</span>
              </div>
              <p class="leading-relaxed text-slate-700">
                Users who have not requested a service ticket or logged in for 6 months will have their active sessions revoked and portal access disabled. All historical tickets, work logs, and accountability records remain permanently intact. Accounts can be reactivated at any time.
              </p>
            </div>

            <!-- Scanning / Loading State -->
            <div v-if="isFetchingCandidates" class="py-12 flex flex-col items-center justify-center gap-2 text-slate-400">
              <svg class="animate-spin h-7 w-7 text-amber-500" fill="none" viewBox="0 0 24 24">
                <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              <span class="text-xs font-bold text-slate-500">Scanning for accounts inactive for 6+ months...</span>
            </div>

            <!-- Empty State -->
            <div v-else-if="inactiveCandidates.length === 0" class="py-10 text-center space-y-2">
              <div class="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-600 border border-emerald-200 flex items-center justify-center mx-auto">
                <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M5 13l4 4L19 7" />
                </svg>
              </div>
              <h4 class="text-sm font-bold text-slate-900">All Accounts Are Active</h4>
              <p class="text-xs text-slate-500 max-w-sm mx-auto">
                No user accounts meet the 6-month inactivity criteria. All non-archived users have active logins or recent ticket submissions.
              </p>
            </div>

            <!-- Candidate Accounts List -->
            <div v-else class="space-y-3">
              <div class="flex items-center justify-between text-xs font-bold text-slate-700">
                <span>Accounts to be Archived ({{ inactiveCandidates.length }})</span>
                <span class="text-[11px] text-amber-800 font-bold bg-amber-100/70 px-2 py-0.5 rounded-md border border-amber-200">
                  6+ Months Inactive
                </span>
              </div>

              <div class="max-h-60 overflow-y-auto custom-scrollbar border border-slate-200 rounded-2xl divide-y divide-slate-100 bg-slate-50/50">
                <div
                  v-for="cand in inactiveCandidates"
                  :key="cand.id"
                  class="p-3 flex items-center justify-between gap-3 hover:bg-white transition-colors"
                >
                  <div class="flex items-center gap-2.5 min-w-0">
                    <div class="w-8 h-8 rounded-xl bg-amber-100 text-amber-800 font-bold flex items-center justify-center text-xs shrink-0 border border-amber-200">
                      {{ cand.first_name ? cand.first_name.charAt(0).toUpperCase() : 'U' }}
                    </div>
                    <div class="min-w-0">
                      <div class="flex items-center gap-1.5">
                        <span class="text-xs font-bold text-slate-900 truncate">{{ cand.first_name }} {{ cand.last_name }}</span>
                        <span class="text-[9px] font-black uppercase px-1.5 py-0.2 rounded border bg-slate-100 text-slate-600">
                          {{ cand.role }}
                        </span>
                      </div>
                      <div class="text-[11px] text-slate-500 truncate">{{ cand.email || 'No email' }}</div>
                    </div>
                  </div>
                  <div class="text-right shrink-0">
                    <span class="text-[10px] font-bold text-amber-800 bg-amber-100 px-2 py-0.5 rounded-md border border-amber-200 whitespace-nowrap">
                      ~{{ cand.inactive_months }} mo inactive
                    </span>
                    <div class="text-[9px] text-slate-400 mt-0.5">
                      {{ cand.resolved_last_login_at ? 'Last login: ' + new Date(cand.resolved_last_login_at).toLocaleDateString() : 'Never logged in' }}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- Modal Footer -->
          <div class="px-6 py-4 bg-slate-50 border-t border-slate-100 flex items-center justify-end gap-2.5">
            <button
              type="button"
              @click="closeArchiveInactiveModal"
              :disabled="isArchivingLoading"
              class="px-4 py-2.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-bold transition-colors cursor-pointer disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="button"
              v-if="inactiveCandidates.length > 0"
              @click="handleArchiveInactiveConfirm"
              :disabled="isArchivingLoading"
              class="px-5 py-2.5 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-black uppercase tracking-wider shadow-sm transition-all flex items-center gap-2 cursor-pointer disabled:opacity-50"
            >
              <svg v-if="isArchivingLoading" class="animate-spin h-3.5 w-3.5" fill="none" viewBox="0 0 24 24">
                <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              <span>{{ isArchivingLoading ? 'Archiving Accounts...' : `Archive ${inactiveCandidates.length} Inactive User(s)` }}</span>
            </button>
          </div>
        </div>
      </div>
</template>

<script setup>
defineProps({
  isArchiveModalOpen: Boolean,
  inactiveCandidates: { type: Array, default: () => [] },
  isFetchingCandidates: Boolean,
  isArchivingLoading: Boolean,
  closeArchiveInactiveModal: { type: Function, required: true },
  handleArchiveInactiveConfirm: { type: Function, required: true },
});
</script>
