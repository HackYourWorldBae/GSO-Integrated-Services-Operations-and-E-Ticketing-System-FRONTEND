<template>
    <!-- ═══ Compact Toolbar: Stage Pill + Search + Refresh ═══ -->
    <!-- Hidden when embedded under a parent tabbed toolbar (director-style): -->
    <!-- the parent toolbar owns the tabs + shared search input instead. -->
    <div v-if="!hideToolbar" class="bg-white rounded-2xl border border-slate-200 shadow-xs">
      <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-2 p-1.5 border-b border-slate-100">
        <!-- If showStageTabs is false: show the single stage pill -->
        <div v-if="!showStageTabs" class="flex items-center gap-1.5">
          <div class="flex items-center gap-2 px-4 py-2.5 rounded-xl font-black text-xs uppercase tracking-wider text-white shadow-md bg-indigo-600">
            <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
            </svg>
            <span>{{ stageLabel }}</span>
            <span class="ml-1.5 px-2.5 py-0.5 rounded-lg text-xs sm:text-sm font-black leading-none min-w-[24px] text-center shadow-xs bg-white text-indigo-950">
              {{ tickets.length }}
            </span>
          </div>
        </div>

        <!-- If showStageTabs is true: show tabs beside Collab Requests (Awaiting Dispatch) -->
        <div v-else class="flex items-center gap-1.5 flex-wrap sm:flex-nowrap">
          <!-- Tab 1: Collab Requests (Awaiting Dispatch) -->
          <button
            type="button"
            data-tour="collab-tab-approved"
            @click="switchStageTab('approved')"
            :class="[
              'flex items-center gap-2 px-3.5 sm:px-4 py-2.5 rounded-xl font-black text-xs uppercase tracking-wider transition-all duration-200 cursor-pointer shadow-xs active:scale-95',
              currentStage === 'approved'
                ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/20'
                : 'bg-slate-50 text-slate-600 hover:bg-slate-100 hover:text-slate-900 border border-slate-200/70'
            ]"
          >
            <svg xmlns="http://www.w3.org/2000/svg" class="h-3.5 w-3.5" :class="currentStage === 'approved' ? 'text-white' : 'text-indigo-600'" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
            </svg>
            <span>Collab Requests (Awaiting Dispatch)</span>
            <span
              :class="[
                'ml-1.5 px-2.5 py-0.5 rounded-lg text-xs sm:text-sm font-black leading-none min-w-[24px] text-center shadow-xs transition-all',
                currentStage === 'approved' ? 'bg-white text-slate-950 font-black' : 'bg-slate-200 text-slate-800'
              ]"
            >
              {{ stageCounts.approved }}
            </span>
          </button>

          <!-- Tab 2: Dispatched -->
          <button
            type="button"
            data-tour="collab-tab-scheduled"
            @click="switchStageTab('scheduled')"
            :class="[
              'flex items-center gap-2 px-3.5 sm:px-4 py-2.5 rounded-xl font-black text-xs uppercase tracking-wider transition-all duration-200 cursor-pointer shadow-xs active:scale-95',
              currentStage === 'scheduled'
                ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/20'
                : 'bg-slate-50 text-slate-600 hover:bg-slate-100 hover:text-slate-900 border border-slate-200/70'
            ]"
          >
            <svg xmlns="http://www.w3.org/2000/svg" class="h-3.5 w-3.5" :class="currentStage === 'scheduled' ? 'text-white' : 'text-slate-500'" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
            <span>Dispatched</span>
            <span
              :class="[
                'ml-1.5 px-2.5 py-0.5 rounded-lg text-xs sm:text-sm font-black leading-none min-w-[24px] text-center shadow-xs transition-all',
                currentStage === 'scheduled' ? 'bg-white text-slate-950 font-black' : 'bg-slate-200 text-slate-800'
              ]"
            >
              {{ stageCounts.scheduled }}
            </span>
          </button>

          <!-- Tab 3: Active Collab -->
          <button
            type="button"
            data-tour="collab-tab-active"
            @click="switchStageTab('active')"
            :class="[
              'flex items-center gap-2 px-3.5 sm:px-4 py-2.5 rounded-xl font-black text-xs uppercase tracking-wider transition-all duration-200 cursor-pointer shadow-xs active:scale-95',
              currentStage === 'active'
                ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/20'
                : 'bg-slate-50 text-slate-600 hover:bg-slate-100 hover:text-slate-900 border border-slate-200/70'
            ]"
          >
            <svg xmlns="http://www.w3.org/2000/svg" class="h-3.5 w-3.5" :class="currentStage === 'active' ? 'text-white' : 'text-emerald-600'" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 10V3L4 14h7v7l9-11h-7z" />
            </svg>
            <span>Active Collab</span>
            <span
              :class="[
                'ml-1.5 px-2.5 py-0.5 rounded-lg text-xs sm:text-sm font-black leading-none min-w-[24px] text-center shadow-xs transition-all',
                currentStage === 'active' ? 'bg-white text-slate-950 font-black' : 'bg-emerald-100 text-emerald-950'
              ]"
            >
              {{ stageCounts.active }}
            </span>
          </button>
        </div>

        <div class="text-[11px] text-slate-500 font-semibold px-2">
          <span v-if="effectiveMode === 'approved'">Incoming requests awaiting your unit's dispatch</span>
          <span v-else-if="effectiveMode === 'scheduled'">Dispatched collaboration requests scheduled with assigned personnel</span>
          <span v-else-if="effectiveMode === 'active'">Live cross-unit execution tracking with turnaround duration monitoring</span>
          <span v-else>Incoming collaboration requests for your unit</span>
        </div>
      </div>

      <div class="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 p-2">
        <!-- Urgency Filters (standalone toolbar) -->
        <div class="inline-flex p-1 rounded-xl bg-slate-100 border border-slate-200/60 text-xs font-bold self-start sm:self-auto flex-wrap sm:flex-nowrap gap-1" data-tour="collab-urgency-filters">
          <button
            type="button"
            @click="setUrgencyFilter('all')"
            :class="[
              'px-3 py-1.5 min-h-[36px] rounded-lg transition-all cursor-pointer touch-manipulation',
              effectiveUrgencyFilter === 'all'
                ? 'bg-white text-slate-900 shadow-xs font-black'
                : 'text-slate-500 hover:text-slate-800'
            ]"
          >
            All ({{ tickets.length }})
          </button>
          <button
            type="button"
            @click="setUrgencyFilter('emergency')"
            :class="[
              'px-3 py-1.5 min-h-[36px] rounded-lg transition-all cursor-pointer touch-manipulation',
              effectiveUrgencyFilter === 'emergency'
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
              effectiveUrgencyFilter === 'standard'
                ? 'bg-white text-slate-900 shadow-xs font-black'
                : 'text-slate-500 hover:text-slate-800'
            ]"
          >
            Standard
          </button>
        </div>

        <div class="relative flex-1">
          <div class="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
            <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
          </div>
          <input
            :value="searchQuery"
            @input="$emit('update:searchQuery', $event.target.value); $emit('reset-page')"
            data-tour="collab-search-input"
            type="text"
            placeholder="Search ticket #, title, service, requester, unit..."
            class="w-full pl-9 pr-9 py-2.5 min-h-[44px] rounded-xl bg-slate-50 border border-slate-200 text-slate-900 text-base sm:text-xs font-semibold placeholder:text-slate-400 placeholder:font-normal focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 focus:bg-white transition-all"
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
        <button
          type="button"
          @click="handleManualRefresh"
          :disabled="loading"
          class="p-2.5 min-h-[44px] min-w-[44px] rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-500 hover:text-slate-800 transition-all flex items-center justify-center disabled:opacity-50 shrink-0 cursor-pointer active:scale-95"
          title="Refresh collab ticket list"
        >
          <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" :class="{ 'animate-spin': loading }" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
          </svg>
        </button>
      </div>

      <!-- Implementation Date Filters (Dispatched / Scheduled stage only) -->
      <ScheduleDateFilterBar
        v-if="effectiveMode === 'scheduled'"
        :model-value="internalScheduleDateFilter"
        :counts="scheduleDateCounts"
        accent="indigo"
        singular-label="collab job"
        plural-label="collab jobs"
        @update:model-value="$emit('update:internalScheduleDateFilter', $event); $emit('reset-page')"
      />
    </div>
</template>

<script setup>
import ScheduleDateFilterBar from '@/components/dispatch/ScheduleDateFilterBar.vue';

defineProps({
  hideToolbar: Boolean,
  showStageTabs: Boolean,
  currentStage: { type: String, default: 'approved' },
  effectiveMode: { type: String, default: 'approved' },
  effectiveUrgencyFilter: { type: String, default: 'all' },
  emergencyCount: { type: Number, default: 0 },
  loading: Boolean,
  scheduleDateCounts: { type: Object, required: true },
  searchQuery: { type: String, default: '' },
  internalScheduleDateFilter: { type: String, default: 'all' },
  stageCounts: { type: Object, required: true },
  stageLabel: { type: String, default: '' },
  tickets: { type: Array, default: () => [] },
  handleManualRefresh: { type: Function, required: true },
  setUrgencyFilter: { type: Function, required: true },
  switchStageTab: { type: Function, required: true },
});

defineEmits(['update:searchQuery', 'update:internalScheduleDateFilter', 'reset-page']);
</script>
