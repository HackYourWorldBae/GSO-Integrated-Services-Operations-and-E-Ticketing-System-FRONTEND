<template>
    <!-- ═══ 4. Available Personnel Section (job requests only; borrowing uses inventory) ═══ -->
    <div v-if="!isBorrowingSelected" class="bg-white rounded-2xl sm:rounded-3xl border border-slate-200/80 shadow-xs p-4 sm:p-6 space-y-4 sm:space-y-6">
      
      <!-- Section Header & Legend -->
      <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4 pb-4 border-b border-slate-100">
        <div>
          <h3 data-tour="dispatch-staff-roster" class="text-lg sm:text-xl font-black text-slate-900 flex items-center gap-2.5">
            <span class="w-2.5 h-6 bg-emerald-500 rounded-full"></span>
            Available Personnel
          </h3>
          <p class="text-xs text-slate-500 mt-0.5">
            Select personnel below to assign them to the active target request.
          </p>
        </div>

        <!-- Action Toolbar: Refresh -->
        <div class="flex items-center gap-2 self-start sm:self-auto">
          <button
            type="button"
            @click="refreshData"
            :disabled="loadingTickets"
            class="px-3.5 py-2 min-h-[38px] rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition-colors cursor-pointer active:scale-95 disabled:opacity-50 flex items-center gap-1.5 shadow-2xs touch-manipulation"
            title="Refresh workforce roster and queue"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              class="h-3.5 w-3.5"
              :class="{ 'animate-spin': loadingTickets }"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
            </svg>
            <span>{{ loadingTickets ? 'Refreshing...' : 'Refresh Roster' }}</span>
          </button>
        </div>
      </div>

      <!-- Search & Specialty Category Filter Bar -->
      <div class="space-y-3">
        <!-- 🎯 Smart Service Auto-Filter Banner -->
        <div
          v-if="selectedTicket && targetService"
          class="p-3.5 sm:p-4 rounded-2xl bg-gradient-to-r from-emerald-500/15 via-emerald-500/5 to-teal-500/10 border border-emerald-500/30 flex flex-col sm:flex-row sm:items-center justify-between gap-3 animate-fade-in"
        >
          <div class="flex items-center gap-2.5 min-w-0">
            <div class="w-8 h-8 rounded-xl bg-emerald-600 text-white flex items-center justify-center shrink-0 shadow-xs">
              <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 10V3L4 14h7v7l9-11h-7z" />
              </svg>
            </div>
            <div class="min-w-0">
              <div class="flex items-center gap-2 flex-wrap">
                <span class="text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded-full bg-emerald-600 text-white">
                  Specialty Auto-Filter
                </span>
                <span class="text-xs font-black text-slate-900 truncate">
                  {{ targetService }}
                </span>
              </div>
              <p class="text-[11px] text-slate-500 font-medium truncate mt-0.5">
                <template v-if="serviceMatchedWorkersCount > 0">
                  Filtering <strong class="text-emerald-700 font-bold">{{ serviceMatchedWorkersCount }}</strong> worker{{ serviceMatchedWorkersCount !== 1 ? 's' : '' }} specialized for this service
                </template>
                <template v-else>
                  No workers currently configured with this exact specialty. Showing all roster.
                </template>
              </p>
            </div>
          </div>

          <!-- Filter Mode Switcher -->
          <div class="flex items-center gap-1.5 shrink-0 bg-white/80 p-1 rounded-xl border border-slate-200/80 w-full sm:w-auto">
            <button
              type="button"
              @click="$emit('update:autoFilterByService', true); $emit('update:personnelCategoryFilter', 'all')"
              :class="['flex-1 sm:flex-none px-3 py-1.5 rounded-lg text-xs font-black transition-all cursor-pointer touch-manipulation text-center', autoFilterByService ? 'bg-emerald-600 text-white shadow-xs' : 'text-slate-600 hover:text-slate-900']"
            >
              Matched Specialists ({{ serviceMatchedWorkersCount }})
            </button>
            <button
              type="button"
              @click="$emit('update:autoFilterByService', false); $emit('update:personnelCategoryFilter', 'all')"
              :class="['flex-1 sm:flex-none px-3 py-1.5 rounded-lg text-xs font-black transition-all cursor-pointer touch-manipulation text-center', !autoFilterByService && personnelCategoryFilter === 'all' ? 'bg-slate-800 text-white shadow-xs' : 'text-slate-600 hover:text-slate-900']"
            >
              Show All Workers ({{ props.store?.personnel?.length || 0 }})
            </button>
          </div>
        </div>

        <div class="relative w-full max-w-md">
          <input
            :value="personnelSearch" @input="$emit('update:personnelSearch', $event.target.value)"
            type="text"
            placeholder="Search personnel by name or profession..."
            class="w-full pl-9 pr-4 py-2.5 min-h-[44px] rounded-xl border border-slate-200 text-base sm:text-xs font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500/40 bg-slate-50/60 transition-all placeholder:text-slate-400"
          />
          <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
        </div>

        <!-- Specialty Category Chips -->
        <div v-if="store.categories && store.categories.length > 0" class="flex items-center gap-1.5 overflow-x-auto custom-scrollbar pt-1 text-xs pb-1 -mx-1 px-1">
          <button
            type="button"
            @click="$emit('update:autoFilterByService', false); $emit('update:personnelCategoryFilter', 'all')"
            :class="['px-3 py-1.5 min-h-[36px] flex items-center rounded-lg font-bold transition-all cursor-pointer whitespace-nowrap touch-manipulation', !autoFilterByService && personnelCategoryFilter === 'all' ? 'bg-slate-800 text-white shadow-xs' : 'bg-slate-100 text-slate-600 hover:bg-slate-200']"
          >
            All Specialties
          </button>
          <button
            v-for="cat in store.categories"
            :key="cat.id"
            type="button"
            @click="$emit('update:autoFilterByService', false); $emit('update:personnelCategoryFilter', cat.name)"
            :class="[
              'px-3 py-1.5 min-h-[36px] flex items-center gap-1.5 rounded-lg font-bold transition-all cursor-pointer whitespace-nowrap touch-manipulation',
              !autoFilterByService && personnelCategoryFilter === cat.name
                ? 'bg-emerald-600 text-white shadow-xs'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200',
              selectedTicket && isServiceMatchingCategory(cat, targetService) ? 'ring-2 ring-emerald-500/50 font-black' : ''
            ]"
          >
            <span>{{ cat.name }}</span>
            <span
              v-if="selectedTicket && isServiceMatchingCategory(cat, targetService)"
              class="w-1.5 h-1.5 rounded-full bg-emerald-500 shrink-0"
              title="Supports requested service"
            ></span>
          </button>
        </div>
      </div>

      <!-- Personnel Cards Grid -->
      <div v-if="filteredPersonnel.length === 0" class="py-16 text-center text-slate-400 bg-slate-50 rounded-2xl border border-dashed border-slate-200 space-y-3">
        <p>No personnel found matching the specified filters.</p>
        <div v-if="autoFilterByService && selectedTicket" class="pt-1">
          <button
            type="button"
            @click="$emit('update:autoFilterByService', false); $emit('update:personnelCategoryFilter', 'all')"
            class="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-900 text-white text-xs font-black transition-all cursor-pointer shadow-xs inline-flex items-center gap-1.5"
          >
            <span>Show All Available Workers</span>
          </button>
        </div>
      </div>

      <div v-else class="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3.5 sm:gap-4">
        <div
          v-for="worker in filteredPersonnel"
          :key="worker.id"
          class="p-4 rounded-2xl border transition-all flex flex-col justify-between gap-3.5 bg-white shadow-xs"
          :class="[
            isWorkerAssigned(worker.id)
              ? 'border-emerald-500 ring-2 ring-emerald-500/20 bg-emerald-50/10'
              : 'border-slate-200/90 hover:border-slate-300'
          ]"
        >
          <!-- Worker Info: Status, Full Name, Specialty -->
          <div class="flex items-start justify-between gap-2.5">
            <div class="flex items-center gap-2.5 min-w-0">
              <div class="w-10 h-10 rounded-xl bg-slate-100 text-slate-800 flex items-center justify-center font-black text-xs shrink-0 border border-slate-200">
                {{ getInitials(worker.name) }}
              </div>
              <div class="min-w-0">
                <h4 class="text-xs font-black text-slate-900 truncate leading-tight">{{ worker.name }}</h4>
                <span class="text-[11px] font-bold text-slate-500 truncate block mt-0.5">
                  {{ worker.specialty || worker.role || 'General Staff' }}
                </span>
              </div>
            </div>

            <!-- Status Badge -->
            <span
              :class="[
                'px-2 py-0.5 rounded-full text-[9px] font-black uppercase tracking-wider shrink-0 border',
                worker.status === 'Available'
                  ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                  : worker.status === 'Working'
                    ? 'bg-amber-50 text-amber-700 border-amber-200'
                    : 'bg-rose-50 text-rose-700 border-rose-200'
              ]"
            >
              {{ worker.status }}
            </span>
          </div>

          <!-- Worker Card Actions -->
          <div class="pt-2 border-t border-slate-100 flex items-center gap-2 flex-wrap sm:flex-nowrap">
            <!-- Assignment CTA -->
            <button
              v-if="selectedTicket && !isWorkerAssigned(worker.id) && worker.status !== 'On Leave'"
              type="button"
              @click="assignWorkerToTicket(worker)"
              :class="[
                'flex-1 py-2.5 px-3 min-h-[40px] rounded-xl text-xs font-black transition-all shadow-xs active:scale-95 cursor-pointer flex items-center justify-center gap-1.5 touch-manipulation',
                isEmergency
                  ? 'bg-rose-600 hover:bg-rose-700 text-white'
                  : 'bg-emerald-600 hover:bg-emerald-700 text-white'
              ]"
            >
              <svg v-if="isEmergency" xmlns="http://www.w3.org/2000/svg" class="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M13 10V3L4 14h7v7l9-11h-7z" />
              </svg>
              <svg v-else xmlns="http://www.w3.org/2000/svg" class="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M12 4v16m8-8H4" />
              </svg>
              <span>{{ isEmergency ? 'Preempt & Assign' : 'Assign to Ticket' }}</span>
            </button>

            <!-- Already Assigned Indicator -->
            <button
              v-else-if="selectedTicket && isWorkerAssigned(worker.id)"
              type="button"
              @click="removeAssignment({ workerId: worker.id, workerName: worker.name })"
              class="flex-1 py-2.5 px-3 min-h-[40px] rounded-xl bg-emerald-100 text-emerald-800 text-xs font-black border border-emerald-300 hover:bg-rose-100 hover:text-rose-800 hover:border-rose-300 transition-colors flex items-center justify-center gap-1.5 cursor-pointer touch-manipulation"
              title="Click to remove from assignment"
            >
              <svg xmlns="http://www.w3.org/2000/svg" class="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M5 13l4 4L19 7" />
              </svg>
              <span>Assigned (Remove)</span>
            </button>

            <!-- Disabled if On Leave -->
            <div
              v-else-if="worker.status === 'On Leave'"
              class="flex-1 py-2.5 px-3 min-h-[40px] rounded-xl bg-slate-100 text-slate-400 text-xs font-bold text-center flex items-center justify-center border border-slate-200 cursor-not-allowed"
            >
              On Leave (Unavailable)
            </div>

            <!-- Prompt to select ticket first if none is active -->
            <router-link
              v-else
              :to="unitCode.toUpperCase() === 'SSU' ? '/admin/ssu/collab-tickets?tab=approved' : `/admin/${unitCode.toLowerCase()}/approved-tickets`"
              class="flex-1 py-2.5 px-3 min-h-[40px] rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-600 text-xs font-bold text-center transition-colors cursor-pointer flex items-center justify-center"
            >
              Select Ticket to Assign
            </router-link>
          </div>
        </div>
      </div>
    </div>
</template>

<script setup>
defineProps({
  isBorrowingSelected: Boolean,
  selectedTicket: { type: Object, default: null },
  tickets: { type: Array, default: () => [] },
  loadingTickets: Boolean,
  unitCode: { type: String, required: true },
  store: { type: Object, required: true },
  filteredPersonnel: { type: Array, default: () => [] },
  serviceMatchedWorkersCount: { type: Number, default: 0 },
  autoFilterByService: Boolean,
  personnelCategoryFilter: { type: String, default: 'all' },
  personnelSearch: { type: String, default: '' },
  assignWorkerToTicket: { type: Function, required: true },
  getInitials: { type: Function, required: true },
  isServiceMatchingCategory: { type: Function, required: true },
  isWorkerAssigned: { type: Function, required: true },
  refreshData: { type: Function, required: true },
  removeAssignment: { type: Function, required: true },
});

defineEmits(['update:personnelSearch', 'update:autoFilterByService', 'update:personnelCategoryFilter']);
</script>
