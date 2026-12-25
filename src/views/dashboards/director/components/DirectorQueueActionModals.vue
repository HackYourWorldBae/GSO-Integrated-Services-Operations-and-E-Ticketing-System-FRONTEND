<template>
  <!-- Approve Confirm Modal -->
  <Teleport to="body">
    <div v-if="showConfirmModal" class="fixed inset-0 z-[150] flex items-center justify-center p-4 bg-slate-950/75 animate-fade-in overflow-y-auto pointer-events-auto">
      <div class="bg-white rounded-3xl p-6 sm:p-8 max-w-md w-full shadow-2xl border border-slate-200 animate-scale-up space-y-6 my-auto">
        <div class="w-14 h-14 bg-emerald-100 text-emerald-700 rounded-2xl flex items-center justify-center mx-auto">
          <svg xmlns="http://www.w3.org/2000/svg" class="h-7 w-7" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M5 13l4 4L19 7" />
          </svg>
        </div>
        <div class="text-center">
          <h3 class="text-xl font-black text-slate-900">
            {{ isApprovingBorrowingTicket ? 'Approve Borrowing Request?' : 'Approve Service Request?' }}
          </h3>
          <p class="text-xs text-slate-500 font-medium mt-1">
            Ticket <strong class="text-slate-800">#{{ ticketToApprove?.ticketId }}</strong>
            {{ isApprovingBorrowingTicket 
                ? 'will be approved and queued for inventory allocation.' 
                : 'will be approved and queued for admin assignment.' }}
          </p>
        </div>

        <!-- Emergency Priority Decision (Decided by Director before approval for standard service requests) -->
        <div 
          v-if="!isApprovingBorrowingTicket"
          @click="isEmergencyApproval = !isEmergencyApproval"
          :class="[
            'p-4 rounded-2xl border transition-all cursor-pointer select-none flex items-start gap-3.5 text-left',
            isEmergencyApproval 
              ? 'bg-rose-50/90 border-rose-300 ring-2 ring-rose-500/20 shadow-xs' 
              : 'bg-slate-50 border-slate-200 hover:border-slate-300'
          ]"
        >
          <div class="pt-0.5">
            <input
              type="checkbox"
              id="queue-emergency-toggle"
              v-model="isEmergencyApproval"
              @click.stop
              class="w-4 h-4 rounded text-rose-600 focus:ring-rose-500 border-slate-300 cursor-pointer"
            />
          </div>
          <div class="flex-1 min-w-0">
            <div class="flex items-center gap-2">
              <label for="queue-emergency-toggle" class="text-xs font-black uppercase tracking-wider cursor-pointer" :class="isEmergencyApproval ? 'text-rose-900' : 'text-slate-800'">
                Mark as Emergency Request
              </label>
              <span v-if="isEmergencyApproval" class="px-2 py-0.5 rounded-md bg-rose-200 text-rose-800 text-[10px] font-black uppercase tracking-wider animate-pulse">
                Urgent
              </span>
            </div>
            <p class="text-[11px] font-medium leading-relaxed mt-1" :class="isEmergencyApproval ? 'text-rose-700' : 'text-slate-500'">
              Enables priority dispatch and task preemption for unit admins when assigning personnel.
            </p>
          </div>
        </div>
        <div class="flex gap-3">
          <button @click="closeConfirmModal" class="w-full px-5 py-3 bg-slate-100 text-slate-700 text-xs font-bold rounded-xl hover:bg-slate-200 cursor-pointer">
            Cancel
          </button>
          <button @click="confirmApproval" class="w-full px-5 py-3 bg-emerald-600 text-white text-xs font-black uppercase tracking-wider rounded-xl shadow-lg shadow-emerald-600/20 hover:bg-emerald-500 cursor-pointer">
            Confirm Approval
          </button>
        </div>
      </div>
    </div>
  </Teleport>

  <!-- Decline Modal -->
  <Teleport to="body">
    <div v-if="ticketToDecline" class="fixed inset-0 z-[150] flex items-center justify-center p-4 bg-slate-950/75 animate-fade-in overflow-y-auto pointer-events-auto">
      <div class="bg-white rounded-3xl p-6 sm:p-8 max-w-md w-full shadow-2xl border border-slate-200 animate-scale-up space-y-5 my-auto">
        <div class="flex items-center justify-between pb-3 border-b border-slate-100">
          <div class="flex items-center gap-2">
            <div class="p-2 rounded-xl bg-rose-50 text-rose-600">
              <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </div>
            <h3 class="text-base font-black text-slate-900">Decline Request</h3>
          </div>
          <button @click="$emit('close-decline')" class="text-slate-400 hover:text-slate-600 p-1 rounded-lg cursor-pointer">
            <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <div>
          <label class="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
            Decline Reason <span class="text-rose-500">*</span>
          </label>
          <textarea
            v-model="declineReasonInput"
            rows="3"
            placeholder="State reason for declining..."
            class="w-full px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 text-xs font-medium focus:outline-none focus:ring-2 focus:ring-rose-500/20 focus:border-rose-500"
          ></textarea>
        </div>

        <div class="flex gap-3 pt-2">
          <button @click="$emit('close-decline')" class="w-full px-5 py-3 bg-slate-100 text-slate-700 text-xs font-bold rounded-xl hover:bg-slate-200 cursor-pointer">
            Cancel
          </button>
          <button
            @click="confirmDecline"
            :disabled="!declineReasonInput.trim()"
            class="w-full px-5 py-3 bg-rose-600 text-white text-xs font-black uppercase tracking-wider rounded-xl shadow-lg shadow-rose-600/20 hover:bg-rose-500 disabled:opacity-50 cursor-pointer"
          >
            Confirm Decline
          </button>
        </div>
      </div>
    </div>
  </Teleport>

  <!-- Delay Approval Modal -->
  <Teleport to="body">
    <div v-if="ticketToDelay" class="fixed inset-0 z-[150] flex items-center justify-center p-3 sm:p-6 bg-slate-950/75 animate-fade-in overflow-y-auto pointer-events-auto" @click.self="closeDelayModal">
      <div class="bg-white rounded-3xl max-w-lg w-full shadow-2xl border border-slate-200 animate-scale-up flex flex-col max-h-[calc(100dvh-2rem)] sm:max-h-[88vh] overflow-hidden my-auto">
        <!-- Header (Fixed) -->
        <div class="flex items-center justify-between p-5 sm:p-6 pb-4 border-b border-slate-100 shrink-0 bg-white">
          <div class="flex items-center gap-3">
            <div class="p-2.5 sm:p-3 rounded-2xl bg-amber-50 text-amber-700 border border-amber-200 shrink-0">
              <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 sm:h-6 sm:w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <div>
              <h3 class="text-lg sm:text-xl font-black text-slate-900 leading-tight">Delay Ticket Approval</h3>
              <p class="text-xs sm:text-sm text-slate-500 font-semibold mt-0.5">Ticket #{{ ticketToDelay?.ticketId }} will be moved to Delayed Queue</p>
            </div>
          </div>
          <button @click="closeDelayModal" class="text-slate-400 hover:text-slate-600 p-2 rounded-xl hover:bg-slate-100 cursor-pointer transition-colors shrink-0" title="Close">
            <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <!-- Scrollable Modal Body -->
        <div class="p-5 sm:p-6 overflow-y-auto space-y-4 custom-scrollbar flex-1">
          <div>
            <label class="block text-xs sm:text-sm font-black text-slate-800 uppercase tracking-wider mb-2">
              Reason for Delay <span class="text-amber-600">*</span>
            </label>
            <div class="space-y-2">
              <label
                v-for="preset in delayPresets"
                :key="preset"
                class="flex items-center gap-3 p-3 rounded-xl border cursor-pointer text-sm sm:text-[15px] transition-all select-none"
                :class="selectedDelayPreset === preset ? 'bg-amber-50/90 border-amber-300 text-amber-950 font-bold shadow-xs' : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100/70 font-medium'"
              >
                <input
                  type="radio"
                  name="queue-delay-reason"
                  :value="preset"
                  v-model="selectedDelayPreset"
                  class="h-4 w-4 text-amber-600 focus:ring-amber-500 border-slate-300 shrink-0"
                />
                <span>{{ preset }}</span>
              </label>

              <label
                class="flex items-center gap-3 p-3 rounded-xl border cursor-pointer text-sm sm:text-[15px] transition-all select-none"
                :class="selectedDelayPreset === 'Other / Custom Reason' ? 'bg-amber-50/90 border-amber-300 text-amber-950 font-bold shadow-xs' : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100/70 font-medium'"
              >
                <input
                  type="radio"
                  name="queue-delay-reason"
                  value="Other / Custom Reason"
                  v-model="selectedDelayPreset"
                  class="h-4 w-4 text-amber-600 focus:ring-amber-500 border-slate-300 shrink-0"
                />
                <span>Other / Custom Reason</span>
              </label>
            </div>
          </div>

          <div>
            <label class="block text-xs sm:text-sm font-bold text-slate-800 uppercase tracking-wider mb-2">
              {{ selectedDelayPreset === 'Other / Custom Reason' ? 'Specify Custom Reason' : 'Additional Notes (Optional)' }}
              <span v-if="selectedDelayPreset === 'Other / Custom Reason'" class="text-rose-500">*</span>
            </label>
            <textarea
              v-model="delayNotesInput"
              rows="2.5"
              :placeholder="selectedDelayPreset === 'Other / Custom Reason' ? 'Provide clear reason for delaying approval...' : 'e.g., Awaiting delivery of circuit breakers from supplier.'"
              class="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 text-sm sm:text-[15px] font-medium leading-relaxed focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 placeholder:text-slate-400"
            ></textarea>
          </div>

          <div class="p-3 sm:p-3.5 rounded-xl bg-amber-50/70 border border-amber-200/80 text-xs sm:text-sm text-amber-900 flex items-start gap-2.5 leading-relaxed">
            <svg class="w-5 h-5 text-amber-600 shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
            <span>This ticket will be excluded from the pending approval queue until directly approved once items arrive.</span>
          </div>
        </div>

        <!-- Footer Actions (Fixed) -->
        <div class="p-4 sm:p-5 border-t border-slate-100 bg-slate-50/70 flex gap-3 shrink-0">
          <button @click="closeDelayModal" class="w-full px-4 py-2.5 sm:py-3 bg-white border border-slate-200 text-slate-700 text-sm sm:text-[15px] font-bold rounded-xl hover:bg-slate-100 cursor-pointer transition-colors shadow-xs">
            Cancel
          </button>
          <button
            @click="submitDelayApproval"
            :disabled="isSubmittingDelay || (!selectedDelayPreset || (selectedDelayPreset === 'Other / Custom Reason' && !delayNotesInput.trim()))"
            class="w-full px-4 py-2.5 sm:py-3 bg-amber-600 text-white text-sm sm:text-[15px] font-black uppercase tracking-wider rounded-xl shadow-lg shadow-amber-600/20 hover:bg-amber-500 disabled:opacity-50 cursor-pointer transition-all flex items-center justify-center gap-2"
          >
            <svg v-if="isSubmittingDelay" class="animate-spin h-4 w-4 text-white" fill="none" viewBox="0 0 24 24"><circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle><path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z"></path></svg>
            <span>{{ isSubmittingDelay ? 'Saving...' : 'Confirm Delay' }}</span>
          </button>
        </div>
      </div>
    </div>
  </Teleport>

  <!-- ======================= ESCALATE TO DIRECTOR MODAL ======================= -->
  <Teleport to="body">
    <div v-if="showEscalateModal" class="fixed inset-0 z-[150] flex items-center justify-center p-3 sm:p-4 bg-slate-950/75 animate-fade-in overflow-y-auto pointer-events-auto" @click.self="closeEscalateModal">
      <!-- FGMU: Confirmation Modal (Direct confirmation without justification requirement) -->
      <div v-if="isFgmu" class="bg-white rounded-3xl p-6 sm:p-8 max-w-md w-full shadow-2xl border border-slate-200 animate-scale-up space-y-6 my-auto">
        <div class="w-14 h-14 bg-purple-100 text-purple-700 rounded-2xl flex items-center justify-center mx-auto">
          <svg class="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 10l7-7m0 0l7 7m-7-7v18"/></svg>
        </div>
        <div class="text-center">
          <h3 class="text-xl font-black text-slate-900">
            Request Director Approval?
          </h3>
          <p class="text-xs sm:text-sm text-slate-500 font-medium mt-1">
            Ticket <strong class="text-slate-800 font-bold">#{{ ticketToEscalate?.ticketId || ticketToEscalate?.id }}</strong>
            will be submitted to the Executive Director for approval.
          </p>
        </div>

        <!-- Ticket Summary -->
        <div class="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-2.5 text-left text-xs sm:text-sm">
          <div class="flex items-center justify-between">
            <span class="text-slate-500 font-medium">Requester</span>
            <span class="font-bold text-slate-800 truncate max-w-[200px]">{{ ticketToEscalate?.requester || ticketToEscalate?.name || 'N/A' }}</span>
          </div>
          <div class="flex items-center justify-between">
            <span class="text-slate-500 font-medium">Service / Task</span>
            <span class="font-bold text-slate-800 truncate max-w-[200px]">{{ ticketToEscalate?.service_type || ticketToEscalate?.service || 'N/A' }}</span>
          </div>
          <div v-if="ticketToEscalate?.location" class="flex items-center justify-between">
            <span class="text-slate-500 font-medium">Location</span>
            <span class="font-bold text-slate-800 truncate max-w-[200px]">{{ ticketToEscalate?.location }}</span>
          </div>
        </div>

        <!-- Action Buttons -->
        <div class="flex gap-3">
          <button
            @click="closeEscalateModal"
            class="w-full px-5 py-3 bg-slate-100 text-slate-700 text-xs sm:text-sm font-bold rounded-xl hover:bg-slate-200 cursor-pointer transition-colors"
          >
            Cancel
          </button>
          <button
            @click="submitEscalation"
            :disabled="isSubmittingEscalate"
            class="w-full px-5 py-3 bg-purple-600 text-white text-xs sm:text-sm font-black uppercase tracking-wider rounded-xl shadow-lg shadow-purple-600/20 hover:bg-purple-500 disabled:opacity-50 cursor-pointer transition-all flex items-center justify-center gap-2"
          >
            <svg v-if="isSubmittingEscalate" class="animate-spin h-4 w-4 text-white" fill="none" viewBox="0 0 24 24"><circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle><path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z"></path></svg>
            <span>{{ isSubmittingEscalate ? 'Requesting...' : 'Confirm Request' }}</span>
          </button>
        </div>
      </div>

      <!-- Non-FGMU (LEAU): Justification Presets & Notes Modal -->
      <div v-else class="bg-white rounded-3xl max-w-xl w-full shadow-2xl border border-slate-200 animate-scale-up flex flex-col my-auto overflow-hidden">
        <div class="p-5 sm:p-6 pb-4 border-b border-slate-100 flex items-start justify-between gap-3 bg-gradient-to-r from-purple-50/50 to-white">
          <div class="flex items-center gap-3">
            <div class="w-12 h-12 rounded-2xl bg-purple-100 text-purple-700 flex items-center justify-center shrink-0">
              <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 10l7-7m0 0l7 7m-7-7v18"/></svg>
            </div>
            <div>
              <h3 class="text-lg sm:text-xl font-black text-slate-900 leading-tight">Request Director Approval</h3>
              <p class="text-sm sm:text-base text-slate-600 font-semibold mt-0.5">Ticket <strong class="text-slate-900 font-bold">#{{ ticketToEscalate?.ticketId }}</strong></p>
            </div>
          </div>
          <button @click="closeEscalateModal" class="text-slate-400 hover:text-slate-700 p-2 rounded-xl hover:bg-slate-100 transition-colors cursor-pointer min-h-[44px] min-w-[44px] flex items-center justify-center" aria-label="Close modal">
            <svg class="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" /></svg>
          </button>
        </div>

        <div class="p-5 sm:p-6 space-y-5">
          <!-- Reason Presets -->
          <div class="space-y-2">
            <label class="block text-sm sm:text-base font-extrabold uppercase tracking-wide text-slate-800">Select Justification Preset</label>
            <div class="grid grid-cols-1 gap-2">
              <button
                v-for="preset in escalationPresets"
                :key="preset"
                type="button"
                @click="selectedEscalationPreset = preset; if (preset !== 'Other / Custom Justification') escalateReasonInput = preset"
                class="px-4 py-3 sm:py-3.5 rounded-xl border text-left text-sm sm:text-base font-bold transition-all cursor-pointer min-h-[48px] flex items-center"
                :class="selectedEscalationPreset === preset ? 'bg-purple-600 text-white border-purple-600 shadow-sm' : 'bg-slate-50 hover:bg-slate-100 border-slate-200 text-slate-800'"
              >
                {{ preset }}
              </button>
            </div>
          </div>

          <!-- Custom Reason Textarea -->
          <div class="space-y-2">
            <label class="block text-sm sm:text-base font-extrabold uppercase tracking-wide text-slate-800">
              Detailed Justification / Notes <span class="text-rose-500">*</span>
            </label>
            <textarea
              v-model="escalateReasonInput"
              rows="3"
              placeholder="Explain why this request requires executive Director approval..."
              class="w-full px-4 py-3 sm:py-3.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 text-sm sm:text-base font-medium leading-relaxed focus:outline-none focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500 placeholder:text-slate-400"
            ></textarea>
          </div>
        </div>

        <div class="p-4 sm:p-5 border-t border-slate-100 bg-slate-50/70 flex gap-3 shrink-0">
          <button @click="closeEscalateModal" class="w-full px-5 py-3 sm:py-3.5 bg-white border border-slate-200 text-slate-700 text-sm sm:text-base font-bold rounded-xl hover:bg-slate-100 cursor-pointer min-h-[48px]">
            Cancel
          </button>
          <button
            @click="submitEscalation"
            :disabled="isSubmittingEscalate || !escalateReasonInput.trim()"
            class="w-full px-5 py-3 sm:py-3.5 bg-purple-600 text-white text-sm sm:text-base font-black uppercase tracking-wider rounded-xl shadow-lg shadow-purple-600/20 hover:bg-purple-500 disabled:opacity-50 cursor-pointer transition-all flex items-center justify-center gap-2 min-h-[48px]"
          >
            <svg v-if="isSubmittingEscalate" class="animate-spin h-5 w-5 text-white" fill="none" viewBox="0 0 24 24"><circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle><path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z"></path></svg>
            <span>{{ isSubmittingEscalate ? 'Escalating...' : 'Submit to Director' }}</span>
          </button>
        </div>
      </div>
    </div>
  </Teleport>

  <!-- ======================= DE-ESCALATE / RETURN MODAL ======================= -->
  <Teleport to="body">
    <div v-if="showDeescalateModal" class="fixed inset-0 z-[150] flex items-center justify-center p-3 sm:p-4 bg-slate-950/75 animate-fade-in overflow-y-auto pointer-events-auto" @click.self="closeDeescalateModal">
      <div class="bg-white rounded-3xl max-w-lg w-full shadow-2xl border border-slate-200 animate-scale-up flex flex-col my-auto overflow-hidden">
        <div class="p-5 sm:p-6 pb-4 border-b border-slate-100 flex items-start justify-between gap-3">
          <div class="flex items-center gap-3">
            <div class="w-11 h-11 rounded-2xl bg-amber-100 text-amber-700 flex items-center justify-center shrink-0">
              <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 10h10a8 8 0 018 8v2M3 10l6 6m-6-6l6-6"/></svg>
            </div>
            <div>
              <h3 class="text-base sm:text-lg font-black text-slate-900 leading-tight">
                {{ isDirector ? 'Return Request to Unit Head' : (isFgmu ? 'Recall Request from Director' : 'Recall Escalation') }}
              </h3>
              <p class="text-xs text-slate-500 font-medium">Ticket <strong class="text-slate-800">#{{ ticketToDeescalate?.ticketId }}</strong></p>
            </div>
          </div>
          <button @click="closeDeescalateModal" class="text-slate-400 hover:text-slate-700 p-1.5 rounded-xl hover:bg-slate-100 transition-colors cursor-pointer">
            <svg class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" /></svg>
          </button>
        </div>

        <div class="p-5 sm:p-6 space-y-4 text-xs sm:text-sm">
          <p class="text-slate-600 leading-relaxed font-medium">
            {{ isDirector
              ? 'This ticket will be returned to the Unit Head queue for direct administrative review.'
              : (isFgmu
                  ? 'Recall this ticket from the Director back to your FGMU review queue.'
                  : 'Cancel executive escalation and return this ticket to the Unit Head approval queue for direct processing.'
                )
            }}
          </p>

          <div class="space-y-1.5">
            <label class="block text-xs font-black uppercase tracking-wider text-slate-600">Notes / Instructions (Optional)</label>
            <textarea
              v-model="deescalateNotesInput"
              rows="3"
              :placeholder="isDirector ? 'e.g., Routine maintenance approved to proceed at unit level with current supplies.' : 'e.g., Reclaiming ticket to be handled with existing unit manpower.'"
              class="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 text-xs sm:text-sm font-medium focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500"
            ></textarea>
          </div>
        </div>

        <div class="p-4 sm:p-5 border-t border-slate-100 bg-slate-50/70 flex gap-3 shrink-0">
          <button @click="closeDeescalateModal" class="w-full px-4 py-2.5 bg-white border border-slate-200 text-slate-700 text-xs font-bold rounded-xl hover:bg-slate-100 cursor-pointer">
            Cancel
          </button>
          <button
            @click="submitDeescalation"
            :disabled="isSubmittingDeescalate"
            class="w-full px-4 py-2.5 bg-amber-600 text-white text-xs font-black uppercase tracking-wider rounded-xl shadow-lg shadow-amber-600/20 hover:bg-amber-500 disabled:opacity-50 cursor-pointer transition-all flex items-center justify-center gap-2"
          >
            <svg v-if="isSubmittingDeescalate" class="animate-spin h-4 w-4 text-white" fill="none" viewBox="0 0 24 24"><circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle><path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z"></path></svg>
            <span>{{ isSubmittingDeescalate ? 'Processing...' : (isDirector ? 'Confirm Return to Unit' : 'Confirm Recall') }}</span>
          </button>
        </div>
      </div>
    </div>
  </Teleport>
</template>

<script setup>
defineProps({
  closeConfirmModal: { type: Function, required: true },
  closeDeescalateModal: { type: Function, required: true },
  closeDelayModal: { type: Function, required: true },
  closeEscalateModal: { type: Function, required: true },
  confirmApproval: { type: Function, required: true },
  confirmDecline: { type: Function, required: true },
  delayPresets: { type: Array, default: () => [] },
  escalationPresets: { type: Array, default: () => [] },
  isApprovingBorrowingTicket: Boolean,
  isDirector: Boolean,
  isFgmu: Boolean,
  isSubmittingDeescalate: Boolean,
  isSubmittingDelay: Boolean,
  isSubmittingEscalate: Boolean,
  showConfirmModal: Boolean,
  showDeescalateModal: Boolean,
  showEscalateModal: Boolean,
  submitDeescalation: { type: Function, required: true },
  submitDelayApproval: { type: Function, required: true },
  submitEscalation: { type: Function, required: true },
  ticketToApprove: { type: Object, default: null },
  ticketToDecline: { type: Object, default: null },
  ticketToDeescalate: { type: Object, default: null },
  ticketToDelay: { type: Object, default: null },
  ticketToEscalate: { type: Object, default: null },
});

const declineReasonInput = defineModel('declineReasonInput', { type: String, default: '' });
const deescalateNotesInput = defineModel('deescalateNotesInput', { type: String, default: '' });
const delayNotesInput = defineModel('delayNotesInput', { type: String, default: '' });
const escalateReasonInput = defineModel('escalateReasonInput', { type: String, default: '' });
const isEmergencyApproval = defineModel('isEmergencyApproval', { type: Boolean, default: false });
const selectedDelayPreset = defineModel('selectedDelayPreset', { type: String, default: '' });
const selectedEscalationPreset = defineModel('selectedEscalationPreset', { type: String, default: '' });

defineEmits(['close-decline']);
</script>
