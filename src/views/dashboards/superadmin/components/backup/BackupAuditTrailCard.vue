<template>
        <!-- Dedicated Disaster Recovery & Backup Audit Trail         -->
        <!-- ======================================================== -->
        <div class="bg-white rounded-2xl sm:rounded-3xl border border-slate-200/90 shadow-sm overflow-hidden">
          <!-- Card Header & Controls Toolbar -->
          <div class="p-5 sm:p-6 border-b border-slate-100 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div>
              <div class="flex items-center gap-2 flex-wrap">
                <h3 class="text-base font-extrabold text-slate-900">Activity Logs</h3>
                <span class="px-2.5 py-0.5 rounded-full bg-purple-100 text-purple-700 text-[10px] font-bold uppercase tracking-wider border border-purple-200">
                  {{ filteredLogs.length === recentLogs.length ? `${recentLogs.length} Events` : `${filteredLogs.length} of ${recentLogs.length} Events` }}
                </span>
              </div>
              <p class="text-xs text-slate-500 mt-0.5">Audit trail of database snapshot, cloud sync, and restoration events</p>
            </div>

            <!-- In-Page Audit Controls (Search, Event Filter & Page Size) -->
            <div class="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 w-full lg:w-auto">
              <!-- Search Input -->
              <div class="relative flex-1 sm:w-60">
                <div class="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                  <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                  </svg>
                </div>
                <input
                  :value="logSearch"
                  @input="$emit('update:logSearch', $event.target.value); handleLogSearchInput()"
                  type="text"
                  placeholder="Filter logs..."
                  class="w-full pl-9 pr-8 py-2 rounded-xl bg-slate-50 border border-slate-200 text-slate-800 text-xs font-medium placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500 focus:bg-white transition-all min-h-[38px]"
                />
                <button
                  v-if="logSearch"
                  @click="$emit('update:logSearch', ''); handleLogSearchInput()"
                  class="absolute inset-y-0 right-0 pr-2.5 flex items-center text-slate-400 hover:text-slate-600 cursor-pointer"
                  title="Clear search"
                >
                  <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>

              <!-- Event Type Filter -->
              <select
                :value="logEventTypeFilter"
                @change="$emit('update:logEventTypeFilter', $event.target.value); handleLogFilterChange()"
                class="px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-slate-700 text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500 focus:bg-white transition-all min-h-[38px] cursor-pointer"
              >
                <option value="ALL">All Event Types</option>
                <option value="SYSTEM_BACKUP_CREATED">Snapshot Created</option>
                <option value="SYSTEM_RESTORE_EXECUTED">System Restored</option>
                <option value="SYSTEM_BACKUP_SYNCED">Drive Synced</option>
                <option value="SYSTEM_BACKUP_DELETED">Snapshot Deleted</option>
                <option value="SYSTEM_BACKUP_SCHEDULE_UPDATED">Schedule Updated</option>
                <option value="SYSTEM_BACKUP_PURGED_RETENTION">Retention Purged</option>
              </select>

              <!-- Page Size -->
              <select
                :value="logPageSize"
                @change="$emit('update:logPageSize', Number($event.target.value)); changeLogPage(1)"
                class="px-2.5 py-2 rounded-xl bg-slate-50 border border-slate-200 text-slate-700 text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500 focus:bg-white transition-all min-h-[38px] cursor-pointer"
                title="Records per page"
              >
                <option :value="10">10 / page</option>
                <option :value="25">25 / page</option>
                <option :value="50">50 / page</option>
              </select>
            </div>
          </div>

          <!-- Empty State (No logs overall) -->
          <div v-if="recentLogs.length === 0" class="p-8 text-center">
            <div class="w-12 h-12 rounded-2xl bg-slate-100 flex items-center justify-center text-slate-400 mx-auto mb-3">
              <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <p class="text-sm font-bold text-slate-700">No activity logs recorded yet.</p>
            <p class="text-xs text-slate-400 mt-1">Snapshot creation, syncs, and database restores will automatically appear here.</p>
          </div>

          <!-- Filter Empty State -->
          <div v-else-if="filteredLogs.length === 0" class="p-8 text-center">
            <p class="text-sm font-bold text-slate-700">No logs match your filter criteria.</p>
            <p class="text-xs text-slate-400 mt-1">Try adjusting your search or resetting the event filter.</p>
            <button
              @click="clearLogFilters"
              class="mt-3 px-3.5 py-1.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-bold transition-all cursor-pointer shadow-xs"
            >
              Reset Filters
            </button>
          </div>

          <!-- Logs Desktop Table (Hidden on mobile < md) -->
          <div v-else class="hidden md:block overflow-x-auto">
            <table class="w-full text-left border-collapse">
              <thead>
                <tr class="bg-slate-50/75 border-b border-slate-200/60 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  <th class="py-3 px-6">Timestamp</th>
                  <th class="py-3 px-4">Event</th>
                  <th class="py-3 px-4">Initiated By</th>
                  <th class="py-3 px-6">Details</th>
                  <th class="py-3 px-4 text-right">View</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-slate-100 text-xs">
                <tr
                  v-for="log in paginatedLogs"
                  :key="log.id"
                  @click="openLogDetailModal(log)"
                  class="hover:bg-purple-50/30 transition-colors cursor-pointer group"
                >
                  <td class="py-3 px-6 font-mono text-slate-600 whitespace-nowrap">
                    {{ formatDate(log.created_at) }}
                  </td>
                  <td class="py-3 px-4 whitespace-nowrap">
                    <span
                      class="px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider border inline-flex items-center gap-1"
                      :class="getLogBadgeClass(log.event_type)"
                    >
                      {{ formatLogEventName(log.event_type) }}
                    </span>
                  </td>
                  <td class="py-3 px-4 font-semibold text-slate-700 whitespace-nowrap">
                    <div class="flex items-center gap-2">
                      <div class="w-6 h-6 rounded-full bg-slate-100 border border-slate-200 text-slate-600 text-[10px] font-bold flex items-center justify-center">
                        {{ (log.actor_name || 'System').charAt(0).toUpperCase() }}
                      </div>
                      <span>{{ log.actor_name || 'System / Admin' }}</span>
                    </div>
                  </td>
                  <td class="py-3 px-6 text-slate-600">
                    <p class="leading-relaxed line-clamp-1 max-w-xl" :title="log.details">{{ log.details }}</p>
                  </td>
                  <td class="py-3 px-4 text-right whitespace-nowrap">
                    <button
                      @click.stop="openLogDetailModal(log)"
                      class="p-1.5 rounded-lg text-slate-400 group-hover:text-purple-600 group-hover:bg-purple-50 transition-colors cursor-pointer"
                      title="Inspect Event"
                    >
                      <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                      </svg>
                    </button>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          <!-- Logs Mobile Card Stack (Visible on mobile < md) -->
          <div v-if="filteredLogs.length > 0" class="block md:hidden divide-y divide-slate-100">
            <div
              v-for="log in paginatedLogs"
              :key="'mob-' + log.id"
              @click="openLogDetailModal(log)"
              class="p-4 space-y-2 hover:bg-slate-50 transition-colors cursor-pointer"
            >
              <div class="flex items-center justify-between gap-2 flex-wrap">
                <span
                  class="px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider border"
                  :class="getLogBadgeClass(log.event_type)"
                >
                  {{ formatLogEventName(log.event_type) }}
                </span>
                <span class="text-[11px] font-mono text-slate-500">
                  {{ formatDate(log.created_at) }}
                </span>
              </div>
              <p class="text-xs text-slate-700 leading-relaxed font-medium">{{ log.details }}</p>
              <div class="flex items-center justify-between pt-1 text-[11px] text-slate-500">
                <span class="font-semibold">{{ log.actor_name || 'System / Admin' }}</span>
                <span class="text-purple-600 font-bold flex items-center gap-1">
                  Details
                  <svg class="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7" />
                  </svg>
                </span>
              </div>
            </div>
          </div>

          <!-- Pagination Footer -->
          <div
            v-if="filteredLogs.length > 0"
            class="p-4 sm:px-6 border-t border-slate-100 bg-slate-50/50 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs"
          >
            <div class="text-slate-500 font-medium">
              Showing
              <span class="font-bold text-slate-700">{{ (currentLogPage - 1) * logPageSize + 1 }}</span>
              to
              <span class="font-bold text-slate-700">{{ Math.min(currentLogPage * logPageSize, filteredLogs.length) }}</span>
              of
              <span class="font-bold text-slate-700">{{ filteredLogs.length }}</span>
              operations
            </div>

            <div class="flex items-center gap-2">
              <button
                @click="changeLogPage(currentLogPage - 1)"
                :disabled="currentLogPage <= 1"
                class="px-3 py-1.5 rounded-lg border border-slate-200 bg-white text-slate-700 font-bold hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition-all cursor-pointer shadow-2xs"
              >
                Previous
              </button>
              <span class="px-2.5 py-1 text-slate-600 font-bold">
                {{ currentLogPage }} / {{ totalLogPages }}
              </span>
              <button
                @click="changeLogPage(currentLogPage + 1)"
                :disabled="currentLogPage >= totalLogPages"
                class="px-3 py-1.5 rounded-lg border border-slate-200 bg-white text-slate-700 font-bold hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition-all cursor-pointer shadow-2xs"
              >
                Next
              </button>
            </div>
          </div>
        </div>
</template>

<script setup>
defineProps({
  recentLogs: { type: Array, default: () => [] },
  filteredLogs: { type: Array, default: () => [] },
  paginatedLogs: { type: Array, default: () => [] },
  currentLogPage: { type: Number, default: 1 },
  totalLogPages: { type: Number, default: 1 },
  logPageSize: { type: Number, default: 10 },
  logEventTypeFilter: { type: String, default: '' },
  logSearch: { type: String, default: '' },
  changeLogPage: { type: Function, required: true },
  clearLogFilters: { type: Function, required: true },
  formatDate: { type: Function, required: true },
  formatLogEventName: { type: Function, required: true },
  getLogBadgeClass: { type: Function, required: true },
  handleLogFilterChange: { type: Function, required: true },
  handleLogSearchInput: { type: Function, required: true },
  openLogDetailModal: { type: Function, required: true },
});

defineEmits(['update:logSearch', 'update:logEventTypeFilter', 'update:logPageSize']);
</script>
