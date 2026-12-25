<template>
    <!-- ═══ Unified Compact Toolbar: Stage Tabs + Search + Filters + Refresh ═══ -->
    <div class="bg-white rounded-2xl border border-slate-200 shadow-xs">

      <!-- Top Row: Stage Tabs (Jobs, Borrowing & Collab) + Urgency Filter Pills -->
      <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-2 p-1.5 border-b border-slate-100">
        <!-- Stage Tabs -->
        <div class="flex items-center gap-1.5 flex-wrap sm:flex-nowrap">
          <!-- Tab: Job Schedules -->
          <button
            type="button"
            data-tour="scheduled-tab-jobs"
            @click="switchScheduledTab('jobs')"
            :class="[
              'flex items-center gap-2 px-3.5 sm:px-4 py-2.5 rounded-xl font-black text-xs uppercase tracking-wider transition-all duration-200 cursor-pointer shadow-xs active:scale-95',
              scheduledTab === 'jobs'
                ? 'bg-amber-600 text-white shadow-md shadow-amber-600/20'
                : 'bg-slate-50 text-slate-600 hover:bg-slate-100 hover:text-slate-900 border border-slate-200/70'
            ]"
          >
            <svg xmlns="http://www.w3.org/2000/svg" class="h-3.5 w-3.5" :class="scheduledTab === 'jobs' ? 'text-white' : 'text-slate-500'" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
            <span>Job Schedules</span>
            <span
              :class="[
                'ml-1.5 px-2.5 py-0.5 rounded-lg text-xs sm:text-sm font-black leading-none min-w-[24px] text-center shadow-xs transition-all',
                scheduledTab === 'jobs' ? 'bg-white text-amber-950 font-black' : 'bg-amber-100 text-amber-950'
              ]"
            >
              {{ scheduledTickets.length }}
            </span>
          </button>

          <!-- Tab (LEAU / FGMU): Borrowing Requests -->
          <button
            v-if="hasBorrowing"
            type="button"
            data-tour="scheduled-tab-borrowing"
            @click="switchScheduledTab('borrowing')"
            :class="[
              'flex items-center gap-2 px-3.5 sm:px-4 py-2.5 rounded-xl font-black text-xs uppercase tracking-wider transition-all duration-200 cursor-pointer shadow-xs active:scale-95',
              scheduledTab === 'borrowing'
                ? 'bg-amber-600 text-white shadow-md shadow-amber-600/20'
                : 'bg-slate-50 text-slate-600 hover:bg-slate-100 hover:text-slate-900 border border-slate-200/70'
            ]"
          >
            <svg xmlns="http://www.w3.org/2000/svg" class="h-3.5 w-3.5" :class="scheduledTab === 'borrowing' ? 'text-white' : 'text-slate-500'" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
            </svg>
            <span>Borrowing Requests</span>
            <span
              :class="[
                'ml-1.5 px-2.5 py-0.5 rounded-lg text-xs sm:text-sm font-black leading-none min-w-[24px] text-center shadow-xs transition-all',
                scheduledTab === 'borrowing' ? 'bg-white text-amber-950 font-black' : 'bg-amber-100 text-amber-950'
              ]"
            >
              {{ borrowingAwaitingCount }}
            </span>
          </button>

          <!-- Tab: Collab Tickets -->
          <button
            type="button"
            data-tour="scheduled-tab-collab"
            @click="switchScheduledTab('collab')"
            :class="[
              'flex items-center gap-2 px-3.5 sm:px-4 py-2.5 rounded-xl font-black text-xs uppercase tracking-wider transition-all duration-200 cursor-pointer shadow-xs active:scale-95',
              scheduledTab === 'collab'
                ? 'bg-indigo-600 shadow-indigo-600/20 text-white shadow-md'
                : 'bg-slate-50 text-slate-600 hover:bg-slate-100 hover:text-slate-900 border border-slate-200/70'
            ]"
          >
            <svg xmlns="http://www.w3.org/2000/svg" class="h-3.5 w-3.5" :class="scheduledTab === 'collab' ? 'text-white' : 'text-indigo-500'" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
            </svg>
            <span>Collab Tickets</span>
            <span
              :class="[
                'ml-1.5 px-2.5 py-0.5 rounded-lg text-xs sm:text-sm font-black leading-none min-w-[24px] text-center shadow-xs transition-all',
                scheduledTab === 'collab' ? 'bg-white text-indigo-950 font-black' : 'bg-indigo-100 text-indigo-950'
              ]"
            >
              {{ collabScheduledCount }}
            </span>
          </button>
        </div>

        <!-- Urgency Filters (job schedules and collab) -->
        <div
          v-if="scheduledTab === 'jobs' || scheduledTab === 'collab'"
          data-tour="scheduled-urgency-filters"
          class="inline-flex p-1 rounded-xl bg-slate-100 border border-slate-200/60 text-xs font-bold self-start sm:self-auto flex-wrap sm:flex-nowrap gap-1"
        >
          <button
            type="button"
            @click="setUrgencyFilter('all')"
            :class="[
              'px-3 py-1.5 min-h-[36px] rounded-lg transition-all cursor-pointer touch-manipulation',
              urgencyFilter === 'all'
                ? 'bg-white text-slate-900 shadow-xs font-black'
                : 'text-slate-500 hover:text-slate-800'
            ]"
          >
            All ({{ currentTabTotalCount }})
          </button>
          <button
            type="button"
            @click="setUrgencyFilter('emergency')"
            :class="[
              'px-3 py-1.5 min-h-[36px] rounded-lg transition-all cursor-pointer touch-manipulation',
              urgencyFilter === 'emergency'
                ? 'bg-rose-600 text-white shadow-xs font-black'
                : 'text-rose-600 hover:bg-rose-50'
            ]"
          >
            Emergency ({{ emergencyCount }})
          </button>
          <button
            type="button"
            @click="setUrgencyFilter('standard')"
            :class="[
              'px-3 py-1.5 min-h-[36px] rounded-lg transition-all cursor-pointer touch-manipulation',
              urgencyFilter === 'standard'
                ? 'bg-white text-slate-900 shadow-xs font-black'
                : 'text-slate-500 hover:text-slate-800'
            ]"
          >
            Standard
          </button>
        </div>
      </div>

      <!-- Bottom Row: Search + Service Category Filter + Refresh (shared by jobs, borrowing, and collab) -->
      <div class="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 p-2">
        <!-- Search Input -->
        <div class="relative flex-1">
          <div class="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
            <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
          </div>
          <input
            :value="searchQuery" @input="$emit('update:searchQuery', $event.target.value); $emit('reset-page')"
            
            data-tour="scheduled-search-input"
            type="text"
            :placeholder="scheduledTab === 'borrowing' ? 'Search ticket #, borrower, item, ID...' : 'Search ticket #, title, service, requester, worker, room...'"
            :class="[
              'w-full pl-9 pr-9 py-2.5 min-h-[44px] rounded-xl bg-slate-50 border border-slate-200 text-slate-900 text-base sm:text-xs font-semibold placeholder:text-slate-400 placeholder:font-normal focus:outline-none focus:ring-2 focus:bg-white transition-all',
              themeFocusRing
            ]"
          />
          <button
            v-if="searchQuery"
            @click="$emit('update:searchQuery', ''); $emit('reset-page')"
            class="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-slate-600 cursor-pointer min-h-[44px] min-w-[44px] justify-center"
          >
            <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <!-- Service Filter Dropdown (job schedules only) -->
        <select
          v-if="scheduledTab === 'jobs'"
          :value="selectedServiceFilter" @change="$emit('update:selectedServiceFilter', $event.target.value); $emit('reset-page')"
          
          :class="[
            'px-3 py-2.5 min-h-[44px] rounded-xl bg-slate-50 border border-slate-200 text-slate-700 text-base sm:text-xs font-semibold focus:outline-none transition-all shrink-0 cursor-pointer',
            themeFocusBorder
          ]"
        >
          <option value="">All Services</option>
          <option v-for="service in uniqueServices" :key="service" :value="service">{{ service }}</option>
        </select>

        <!-- Refresh Button -->
        <button
          type="button"
          @click="refreshScheduledAll"
          :disabled="loading"
          class="p-2.5 min-h-[44px] min-w-[44px] rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-500 hover:text-slate-800 transition-all flex items-center justify-center disabled:opacity-50 shrink-0 cursor-pointer active:scale-95 touch-manipulation"
          title="Refresh scheduled tickets list"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            class="h-4 w-4"
            :class="{ 'animate-spin': loading }"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
          </svg>
        </button>
      </div>

      <!-- Implementation Date Filters (Job Schedules and Collab Tickets) -->
      <ScheduleDateFilterBar
        v-if="scheduledTab === 'jobs' || scheduledTab === 'collab'"
        :model-value="scheduleDateFilter"
        @update:model-value="$emit('update:scheduleDateFilter', $event); $emit('reset-page')"
        :counts="scheduleDateCounts"
        :accent="isScheduledCollab ? 'indigo' : (isLEAU ? 'amber' : 'emerald')"
        :singular-label="isScheduledCollab ? 'collab job' : 'job'"
        :plural-label="isScheduledCollab ? 'collab jobs' : 'jobs'"
      />
    </div>

</template>

<script setup>
import ScheduleDateFilterBar from '@/components/dispatch/ScheduleDateFilterBar.vue';

defineProps({
  borrowingAwaitingCount: { type: Number, default: 0 },
  collabScheduledCount: { type: Number, default: 0 },
  currentPage: { type: Number, default: 1 },
  currentTabTotalCount: { type: Number, default: 0 },
  emergencyCount: { type: Number, default: 0 },
  hasBorrowing: Boolean,
  isLEAU: Boolean,
  isScheduledCollab: Boolean,
  loading: Boolean,
  scheduleDateCounts: { type: Object, required: true },
  scheduleDateFilter: { type: String, default: 'all' },
  scheduledTab: { type: String, default: 'jobs' },
  scheduledTickets: { type: Array, default: () => [] },
  searchQuery: { type: String, default: '' },
  selectedServiceFilter: { type: String, default: 'all' },
  themeFocusBorder: { type: String, default: '' },
  themeFocusRing: { type: String, default: '' },
  uniqueServices: { type: Array, default: () => [] },
  urgencyFilter: { type: String, default: 'all' },
  refreshScheduledAll: { type: Function, required: true },
  setUrgencyFilter: { type: Function, required: true },
  switchScheduledTab: { type: Function, required: true },
});

defineEmits(['update:searchQuery', 'update:selectedServiceFilter', 'update:scheduleDateFilter', 'reset-page']);
</script>
