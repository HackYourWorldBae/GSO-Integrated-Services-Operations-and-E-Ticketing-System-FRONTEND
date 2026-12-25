<template>
    <!-- ═══ Selected Ticket Target Banner ═══ -->
    <div
      v-if="selectedTicket && !isBorrowingSelected"
      class="p-4 sm:p-6 md:p-8 rounded-2xl sm:rounded-3xl md:rounded-[2.5rem] bg-gradient-to-br from-slate-900 via-slate-850 to-slate-900 text-white shadow-xl relative overflow-hidden border border-emerald-500/30 animate-scale-up space-y-4 sm:space-y-6"
    >
      <div class="absolute top-0 right-0 w-80 h-80 rounded-full pointer-events-none -mr-20 -mt-20" style="background: radial-gradient(circle, rgba(16,185,129,0.14) 0%, transparent 70%);"></div>

      <!-- Top Row: Ticket Overview & Action Buttons -->
      <div class="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4 sm:gap-6 pb-4 sm:pb-6 border-b border-white/10">
        <div class="min-w-0">
          <div class="flex items-center gap-2 sm:gap-3 mb-2 flex-wrap">
            <span class="text-xs sm:text-sm font-black text-emerald-400 bg-white/10 px-2.5 sm:px-3 py-1 rounded-full border border-white/10">
              #{{ selectedTicket.id }}
            </span>
            <span
              v-if="selectedTicket.is_emergency"
              class="px-2.5 py-0.5 rounded-full bg-rose-500 text-white text-[10px] font-black uppercase tracking-wider animate-pulse"
            >
              Emergency
            </span>
            <span v-if="selectedTicket.requester" class="text-xs text-slate-300 font-medium truncate">
              Requested by <strong class="text-white">{{ selectedTicket.requester }}</strong>
            </span>
          </div>
          <h3 class="text-xl sm:text-2xl font-black text-white tracking-tight break-words">
            {{ selectedTicket.type || selectedTicket.title || 'Facilities Service Request' }}
          </h3>
          <p class="text-slate-300 font-medium text-xs sm:text-sm mt-1 flex items-center gap-2 flex-wrap">
            <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4 text-emerald-400 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
            <span class="break-words">{{ selectedTicket.location || selectedTicket.college_building || 'Campus Facility' }}</span>
            <span v-if="selectedTicket.office_room">({{ selectedTicket.office_room }})</span>
          </p>
        </div>

        <div class="flex items-center gap-2 sm:gap-2.5 shrink-0 flex-wrap w-full md:w-auto">
          <button
            type="button"
            @click="openCollaborationModal"
            class="flex-1 sm:flex-none px-3.5 sm:px-4 py-2.5 min-h-[44px] bg-indigo-500/20 hover:bg-indigo-500/30 text-indigo-300 hover:text-white text-xs font-black rounded-xl transition-all border border-indigo-500/30 cursor-pointer touch-manipulation flex items-center gap-1.5 justify-center shadow-xs"
            title="Request collaboration with other university units"
          >
            <svg class="h-4 w-4 text-indigo-400 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
            </svg>
            <span class="truncate">Unit Collaboration</span>
          </button>
          <button
            type="button"
            @click="openTicketScopeModal"
            class="flex-1 sm:flex-none px-3.5 sm:px-4 py-2.5 min-h-[44px] bg-white/10 hover:bg-white/20 text-white text-xs font-black rounded-xl transition-all border border-white/10 cursor-pointer touch-manipulation flex items-center justify-center truncate"
          >
            Review Details
          </button>
          <button
            type="button"
            @click="clearSelectedTicket"
            class="p-2.5 min-h-[44px] min-w-[44px] bg-rose-500/20 hover:bg-rose-500/30 text-rose-300 hover:text-white rounded-xl transition-colors border border-rose-500/30 cursor-pointer touch-manipulation flex items-center justify-center shrink-0"
            title="Deselect ticket"
          >
            <svg class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" /></svg>
          </button>
        </div>
      </div>

      <!-- Bottom Row: Scheduling & Turnaround Configuration Controls -->
      <!-- Hidden for incoming collab dispatches: the requesting unit owns the schedule -->
      <div v-if="!isReceivingCollabDispatch" data-tour="dispatch-schedule-controls" class="relative z-10 grid grid-cols-1 md:grid-cols-2 gap-3 sm:gap-4 pt-2">
        <!-- Implementation Date Picker Card -->
        <div
          @click="openDatePicker"
          class="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-3.5 bg-white/5 p-3.5 sm:p-4 rounded-2xl border border-white/10 hover:border-emerald-400/50 hover:bg-white/[0.08] transition-all cursor-pointer group select-none min-h-[44px]"
        >
          <div class="flex items-center gap-3 sm:gap-3.5 min-w-0">
            <div class="w-10 h-10 sm:w-11 sm:h-11 bg-emerald-500/20 rounded-xl flex items-center justify-center text-emerald-400 shrink-0 border border-emerald-400/30 group-hover:scale-105 transition-transform">
              <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 sm:h-6 sm:w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
            </div>
            <div class="flex flex-col min-w-0">
              <span class="text-[10px] font-black text-slate-300 uppercase tracking-widest cursor-pointer">
                Implementation Date <span class="text-rose-400">*</span>
              </span>
              <p class="text-sm sm:text-base md:text-lg font-black text-white group-hover:text-emerald-300 transition-colors truncate mt-0.5">
                {{ formattedDateDisplay }}
              </p>
            </div>
          </div>

          <!-- Clickable Calendar Trigger Button -->
          <div class="flex items-center gap-2 shrink-0 self-end sm:self-auto">
            <input
              ref="datePickerInput"
              type="text"
              class="sr-only pointer-events-none"
              tabindex="-1"
              aria-hidden="true"
            />
            <div
              ref="changeButtonRef"
              class="px-3.5 py-2 min-h-[38px] rounded-xl bg-emerald-600 group-hover:bg-emerald-500 text-white text-xs font-black uppercase tracking-wider flex items-center gap-1.5 shadow-sm transition-all touch-manipulation cursor-pointer"
            >
              <svg xmlns="http://www.w3.org/2000/svg" class="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
              <span>Change</span>
            </div>
          </div>
        </div>

        <!-- Target Working Days Card (Strict 1-31 Days Limit) -->
        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4 bg-white/5 p-3.5 sm:p-4 rounded-2xl border border-white/10 hover:border-emerald-400/40 transition-all">
          <div class="flex items-center gap-3 sm:gap-3.5 min-w-0">
            <div class="w-10 h-10 sm:w-11 sm:h-11 bg-emerald-500/20 rounded-xl flex items-center justify-center text-emerald-400 shrink-0 border border-emerald-400/30">
              <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 sm:h-6 sm:w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <div class="flex flex-col min-w-0">
              <label for="sched-days" class="text-[10px] font-black text-slate-300 uppercase tracking-widest cursor-pointer flex items-center gap-1.5 flex-wrap">
                <span>Target Working Days</span>
                <span class="text-rose-400">*</span>
                <span class="text-[9px] px-1.5 py-0.5 text-emerald-300 bg-emerald-500/20 rounded font-black tracking-normal border border-emerald-500/30">MAX 31 DAYS</span>
              </label>

            </div>
          </div>

          <!-- Emphasized Number with Steppers Clamped Strictly to 1..31 -->
          <div class="flex items-center gap-1.5 bg-white/10 p-1.5 rounded-xl border border-white/10 shrink-0 self-end sm:self-auto">
            <button
              type="button"
              @click="setWorkingDays(Math.max(1, Number(workingDays || 1) - 1))"
              :disabled="Number(workingDays) <= 1"
              class="w-10 h-10 sm:w-11 sm:h-11 rounded-lg bg-white/10 hover:bg-white/20 disabled:opacity-30 disabled:cursor-not-allowed text-white flex items-center justify-center font-black text-xl transition-all cursor-pointer active:scale-95 select-none touch-manipulation"
              title="Decrease days"
            >
              −
            </button>
            <input
              id="sched-days"
              type="number"
              min="1"
              max="31"
              step="1"
              :value="workingDays"
              @input="$emit('update:workingDays', Number($event.target.value)); handleWorkingDaysInput($event)"
              @blur="handleWorkingDaysBlur"
              class="w-12 sm:w-16 text-center bg-transparent text-xl sm:text-3xl font-black text-white outline-none font-mono selection:bg-emerald-500"
            />
            <button
              type="button"
              @click="setWorkingDays(Math.min(31, Number(workingDays || 0) + 1))"
              :disabled="Number(workingDays) >= 31"
              class="w-10 h-10 sm:w-11 sm:h-11 rounded-lg bg-emerald-600 hover:bg-emerald-500 disabled:opacity-30 disabled:cursor-not-allowed text-white flex items-center justify-center font-black text-xl transition-all cursor-pointer active:scale-95 shadow-xs select-none touch-manipulation"
              title="Increase days"
            >
              +
            </button>
          </div>
        </div>
      </div>
      <div v-else class="relative z-10 pt-2">
        <!-- Receiving-end notice: schedule & materials belong to the requesting unit -->
        <div class="bg-indigo-500/10 border border-indigo-400/30 rounded-2xl p-4 space-y-3">
          <div class="flex items-start gap-3">
            <div class="w-10 h-10 rounded-xl bg-indigo-500/20 text-indigo-300 border border-indigo-400/30 flex items-center justify-center shrink-0">
              <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <div class="min-w-0">
              <h4 class="text-sm font-black text-white">Joint Ticket from {{ requestingUnitCode }}</h4>
              <p class="text-[11px] text-slate-300 font-medium mt-0.5 leading-relaxed">
                Schedule and materials were set up by the requesting unit — read-only for your unit.
                Just assign your personnel below; they will follow the joint schedule.
              </p>
            </div>
          </div>
          <!-- Read-only joint schedule set by the requesting unit -->
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <div class="flex items-center gap-3 bg-white/5 border border-white/10 rounded-xl px-3.5 py-3">
              <div class="w-9 h-9 bg-indigo-500/20 rounded-lg flex items-center justify-center text-indigo-300 shrink-0 border border-indigo-400/30">
                <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
              </div>
              <div class="min-w-0">
                <span class="text-[10px] font-black text-slate-400 uppercase tracking-widest block">Work Date (set by {{ requestingUnitCode }})</span>
                <p class="text-sm sm:text-base font-black text-white truncate mt-0.5">{{ receivingScheduleDate || 'To be scheduled' }}</p>
              </div>
            </div>
            <div class="flex items-center gap-3 bg-white/5 border border-white/10 rounded-xl px-3.5 py-3">
              <div class="w-9 h-9 bg-indigo-500/20 rounded-lg flex items-center justify-center text-indigo-300 shrink-0 border border-indigo-400/30">
                <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <div class="min-w-0">
                <span class="text-[10px] font-black text-slate-400 uppercase tracking-widest block">Target Duration (set by {{ requestingUnitCode }})</span>
                <p class="text-sm sm:text-base font-black text-white truncate mt-0.5">
                  {{ receivingWorkingDays ? receivingWorkingDays + (receivingWorkingDays === 1 ? ' working day' : ' working days') : 'To be scheduled' }}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

  </div>
</template>

<script setup>
defineProps({
  selectedTicket: { type: Object, required: true },
  isBorrowingSelected: Boolean,
  isReceivingCollabDispatch: Boolean,
  requestingUnitCode: { type: String, default: '' },
  receivingScheduleDate: { type: String, default: '' },
  receivingWorkingDays: { type: [Number, String], default: '' },
  formattedDateDisplay: { type: String, default: '' },
  workingDays: { type: Number, default: 1 },
  clearSelectedTicket: { type: Function, required: true },
  handleWorkingDaysBlur: { type: Function, required: true },
  handleWorkingDaysInput: { type: Function, required: true },
  openCollaborationModal: { type: Function, required: true },
  openDatePicker: { type: Function, required: true },
  openTicketScopeModal: { type: Function, required: true },
  setWorkingDays: { type: Function, required: true },
});

defineEmits(['update:workingDays']);
</script>
