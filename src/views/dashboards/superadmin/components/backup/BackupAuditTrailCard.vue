<template>
  <!-- Unified System & Recovery Audit Trail -->
  <div class="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
    <!-- Header Row: Title, Count, Search, Refresh & CSV Export -->
    <div class="px-4 sm:px-5 pt-4 pb-3 border-b border-slate-100 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
      <div class="min-w-0">
        <div class="flex items-center gap-2 flex-wrap">
          <h3 class="text-base font-extrabold text-slate-900 tracking-tight">System &amp; Recovery Audit Trail</h3>
          <span class="px-2.5 py-0.5 rounded-full bg-purple-100 text-purple-700 text-[10px] font-bold uppercase tracking-wider border border-purple-200 tabular-nums">
            {{ pagination.total }} {{ pagination.total === 1 ? 'Event' : 'Events' }}
          </span>
        </div>
        <p class="text-xs text-slate-500 mt-0.5">
          Unified audit log of database snapshots, cloud syncs, restorations, and maintenance events
        </p>
      </div>

      <div class="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 w-full lg:w-auto shrink-0">
        <!-- Search -->
        <div class="relative flex-1 sm:w-64">
          <div class="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
            <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
          </div>
          <input
            v-model="filters.search"
            @input="handleSearchInput"
            type="text"
            placeholder="Search event, actor, IP, or details..."
            class="w-full pl-9 pr-8 py-2 rounded-xl bg-slate-50 border border-slate-200 text-slate-800 text-xs font-medium placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500 focus:bg-white transition-colors min-h-[38px]"
          />
          <button
            v-if="filters.search"
            type="button"
            @click="filters.search = ''; applyFilters()"
            class="absolute inset-y-0 right-0 pr-2.5 flex items-center text-slate-400 hover:text-slate-600 cursor-pointer"
            aria-label="Clear audit search"
          >
            <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <div class="flex items-center gap-2 shrink-0">
          <!-- Refresh -->
          <button
            type="button"
            @click="fetchSystemLogs"
            :disabled="loading"
            class="w-9 h-[38px] rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-600 flex items-center justify-center cursor-pointer disabled:opacity-50"
            title="Refresh audit trail"
            aria-label="Refresh audit trail"
          >
            <svg class="w-4 h-4" :class="{ 'animate-spin text-purple-600': loading }" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
            </svg>
          </button>

          <!-- Export CSV -->
          <button
            type="button"
            @click="handleExportCsv"
            :disabled="isExporting || pagination.total === 0"
            class="flex-1 sm:flex-initial px-3.5 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-800 text-xs font-bold flex items-center justify-center gap-1.5 min-h-[38px] cursor-pointer disabled:opacity-50"
          >
            <svg class="w-4 h-4 text-slate-500" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
            <span>{{ isExporting ? 'Exporting...' : 'Export CSV' }}</span>
          </button>
        </div>
      </div>
    </div>

    <!-- Filter Strip: Event Type, Severity, Date Presets & Custom Range -->
    <div class="px-4 sm:px-5 py-2.5 bg-slate-50/70 border-b border-slate-100 flex flex-wrap items-center gap-2">
      <select
        v-model="filters.event_type"
        @change="applyFilters"
        class="px-2.5 py-1.5 rounded-lg bg-white border border-slate-200 text-slate-700 text-xs font-semibold focus:outline-none focus:border-purple-500 min-h-[32px] cursor-pointer"
        aria-label="Filter by event type"
      >
        <option value="">All Event Types</option>
        <option value="SYSTEM_BACKUP_CREATED">Snapshot Created</option>
        <option value="SYSTEM_RESTORE_EXECUTED">System Restored</option>
        <option value="SYSTEM_BACKUP_SYNCED">Drive Synced</option>
        <option value="SYSTEM_BACKUP_DELETED">Snapshot Deleted</option>
        <option value="SYSTEM_BACKUP_SCHEDULE_UPDATED">Schedule Updated</option>
        <option value="SYSTEM_BACKUP_PURGED_RETENTION">Retention Purged</option>
        <option value="MAINTENANCE_MODE_ACTIVATED">Maintenance Enabled</option>
        <option value="MAINTENANCE_MODE_DEACTIVATED">Maintenance Disabled</option>
      </select>

      <select
        v-model="filters.severity"
        @change="applyFilters"
        class="px-2.5 py-1.5 rounded-lg bg-white border border-slate-200 text-slate-700 text-xs font-semibold focus:outline-none focus:border-purple-500 min-h-[32px] cursor-pointer"
        aria-label="Filter by severity"
      >
        <option value="">All Severities</option>
        <option value="critical">Critical</option>
        <option value="warning">Warning</option>
        <option value="notice">Notice</option>
        <option value="info">Info</option>
      </select>

      <!-- Date Presets -->
      <div class="inline-flex items-center p-0.5 rounded-lg bg-slate-200/70 gap-0.5">
        <button
          v-for="preset in DATE_PRESETS"
          :key="preset.id"
          type="button"
          @click="applyDatePreset(preset.id)"
          class="px-2.5 py-1 rounded-md text-[11px] font-bold transition-colors cursor-pointer"
          :class="datePreset === preset.id ? 'bg-white text-slate-900 shadow-2xs' : 'text-slate-600 hover:text-slate-900'"
        >
          {{ preset.label }}
        </button>
      </div>

      <!-- Custom Date Range -->
      <div class="flex items-center gap-1.5 text-xs">
        <input
          v-model="filters.date_from"
          @change="datePreset = 'custom'; applyFilters()"
          type="date"
          aria-label="From date"
          class="px-2 py-1 rounded-lg bg-white border border-slate-200 text-xs font-semibold text-slate-700 min-h-[32px]"
        />
        <span class="text-slate-400 font-bold">–</span>
        <input
          v-model="filters.date_to"
          @change="datePreset = 'custom'; applyFilters()"
          type="date"
          aria-label="To date"
          class="px-2 py-1 rounded-lg bg-white border border-slate-200 text-xs font-semibold text-slate-700 min-h-[32px]"
        />
      </div>

      <button
        v-if="hasActiveFilters"
        type="button"
        @click="resetFilters"
        class="px-2.5 py-1.5 rounded-lg bg-slate-200/80 hover:bg-slate-300/70 text-slate-700 text-xs font-bold min-h-[32px] cursor-pointer"
      >
        Reset
      </button>
    </div>

    <!-- Stable-Height Table Body Region -->
    <div class="relative md:min-h-[516px] flex flex-col">
      <!-- Non-shifting top progress bar during page/filter changes -->
      <div
        v-if="loading && logs.length > 0"
        class="absolute inset-x-0 top-0 h-0.5 bg-purple-500 animate-pulse z-10 pointer-events-none"
      ></div>

      <!-- Loading State -->
      <div v-if="loading && logs.length === 0" class="flex-1 py-12 flex flex-col items-center justify-center gap-2.5 text-slate-400">
        <svg class="animate-spin h-6 w-6 text-purple-600" fill="none" viewBox="0 0 24 24">
          <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
          <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
        </svg>
        <span class="text-xs font-bold">Loading system &amp; recovery logs...</span>
      </div>

      <!-- Empty State -->
      <div v-else-if="logs.length === 0" class="flex-1 py-10 px-6 flex flex-col items-center justify-center text-center">
        <div class="w-12 h-12 rounded-2xl bg-slate-100 flex items-center justify-center text-slate-400 mx-auto mb-3">
          <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
        </div>
        <p class="text-sm font-bold text-slate-700">
          {{ hasActiveFilters ? 'No audit events match your filters.' : 'No system or recovery logs recorded yet.' }}
        </p>
        <p class="text-xs text-slate-400 mt-1">
          {{ hasActiveFilters ? 'Try adjusting your search query, event type, or date range.' : 'Snapshot creation, Drive syncs, restorations, and maintenance mode changes will appear here.' }}
        </p>
        <button
          v-if="hasActiveFilters"
          type="button"
          @click="resetFilters"
          class="mt-3 px-3.5 py-1.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-bold transition-colors cursor-pointer"
        >
          Reset Filters
        </button>
      </div>

      <!-- Desktop Compact Table (5 Columns) -->
      <div v-else>
        <div class="hidden md:block overflow-x-auto">
          <table class="w-full text-left border-collapse">
            <thead>
              <tr class="bg-slate-50/40 border-b border-slate-100 text-[10px] font-black uppercase tracking-widest text-slate-400">
                <th class="py-2.5 px-4">Timestamp</th>
                <th class="py-2.5 px-4">Event &amp; Severity</th>
                <th class="py-2.5 px-4">Initiated By</th>
                <th class="py-2.5 px-4">Details</th>
                <th class="py-2.5 px-4 text-right">View</th>
              </tr>
            </thead>
            <tbody
              class="divide-y divide-slate-100 text-xs transition-opacity duration-150"
              :class="{ 'opacity-50 pointer-events-none': loading }"
            >
              <tr
                v-for="log in logs"
                :key="log.id"
                @click="openDetail(log)"
                class="h-12 hover:bg-purple-50/30 transition-colors cursor-pointer group"
              >
              <td class="py-2 px-4 font-mono text-slate-600 whitespace-nowrap">
                {{ formatDate(log.created_at) }}
              </td>
              <td class="py-2 px-4 whitespace-nowrap">
                <div class="flex items-center gap-1.5">
                  <span
                    class="px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider border inline-flex items-center"
                    :class="getLogBadgeClass(log.event_type)"
                  >
                    {{ formatLogEventName(log.event_type) }}
                  </span>
                  <span
                    v-if="log.severity"
                    class="px-1.5 py-0.5 rounded text-[9px] font-black uppercase tracking-wider border"
                    :class="getSeverityBadgeClass(log.severity)"
                  >
                    {{ log.severity }}
                  </span>
                </div>
              </td>
              <td class="py-2 px-4 font-semibold text-slate-700 whitespace-nowrap">
                <div class="flex items-center gap-2">
                  <div class="w-6 h-6 rounded-full bg-slate-100 border border-slate-200 text-slate-600 text-[10px] font-bold flex items-center justify-center shrink-0">
                    {{ getActorName(log).charAt(0).toUpperCase() }}
                  </div>
                  <span class="truncate max-w-[160px]">{{ getActorName(log) }}</span>
                </div>
              </td>
              <td class="py-2 px-4 text-slate-600">
                <p class="leading-snug line-clamp-1 max-w-lg" :title="log.details">{{ log.details || '—' }}</p>
              </td>
              <td class="py-2 px-4 text-right whitespace-nowrap">
                <button
                  type="button"
                  @click.stop="openDetail(log)"
                  class="px-2.5 py-1 rounded-lg text-slate-500 group-hover:text-purple-700 group-hover:bg-purple-50 text-xs font-bold transition-colors cursor-pointer"
                  title="Inspect event"
                >
                  Details
                </button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <!-- Mobile Card Stack -->
      <div
        class="block md:hidden divide-y divide-slate-100 transition-opacity duration-150"
        :class="{ 'opacity-50 pointer-events-none': loading }"
      >
        <div
          v-for="log in logs"
          :key="'mob-' + log.id"
          @click="openDetail(log)"
          class="p-3.5 space-y-1.5 hover:bg-slate-50 transition-colors cursor-pointer"
        >
          <div class="flex items-center justify-between gap-2 flex-wrap">
            <div class="flex items-center gap-1.5">
              <span
                class="px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider border"
                :class="getLogBadgeClass(log.event_type)"
              >
                {{ formatLogEventName(log.event_type) }}
              </span>
              <span
                v-if="log.severity"
                class="px-1.5 py-0.5 rounded text-[9px] font-black uppercase border"
                :class="getSeverityBadgeClass(log.severity)"
              >
                {{ log.severity }}
              </span>
            </div>
            <span class="text-[11px] font-mono text-slate-500">{{ formatDate(log.created_at) }}</span>
          </div>
          <p class="text-xs text-slate-700 leading-snug line-clamp-2">{{ log.details }}</p>
          <div class="flex items-center justify-between pt-0.5 text-[11px] text-slate-500">
            <span class="font-semibold">{{ getActorName(log) }}</span>
            <span class="text-purple-600 font-bold">Details ›</span>
          </div>
        </div>
      </div>
      </div>
    </div>

    <!-- Strict 10-Per-Page Pagination Footer -->
    <div v-if="logs.length > 0" class="px-4 sm:px-5 py-2.5 bg-slate-50/70 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-2.5">
      <span class="text-xs text-slate-500 font-medium">
        Showing <strong class="text-slate-800">{{ paginationRange.start }}</strong> to
        <strong class="text-slate-800">{{ paginationRange.end }}</strong> of
        <strong class="text-slate-800">{{ pagination.total }}</strong> events
      </span>

      <div class="flex items-center gap-1 flex-wrap justify-center">
        <button
          type="button"
          @click="changePage(1)"
          :disabled="currentPage <= 1 || loading"
          class="px-2 py-1 rounded-lg border border-slate-200 bg-white text-slate-600 hover:bg-slate-100 disabled:opacity-40 disabled:cursor-not-allowed transition-all text-xs font-bold cursor-pointer"
          title="First page"
        >
          «
        </button>
        <button
          type="button"
          @click="changePage(currentPage - 1)"
          :disabled="currentPage <= 1 || loading"
          class="px-2.5 py-1 rounded-lg border border-slate-200 bg-white text-slate-600 hover:bg-slate-100 disabled:opacity-40 disabled:cursor-not-allowed transition-all text-xs font-bold cursor-pointer"
        >
          ‹ Prev
        </button>

        <template v-for="(p, idx) in displayedPages" :key="'syspage-' + idx">
          <span v-if="p === '...'" class="px-1.5 text-slate-400 font-bold text-xs">...</span>
          <button
            v-else
            type="button"
            @click="changePage(p)"
            :disabled="loading"
            :class="[
              'w-7 h-7 rounded-lg text-xs font-black transition-all cursor-pointer',
              currentPage === p
                ? 'bg-purple-600 text-white shadow-xs'
                : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-100'
            ]"
          >
            {{ p }}
          </button>
        </template>

        <button
          type="button"
          @click="changePage(currentPage + 1)"
          :disabled="currentPage >= totalPages || loading"
          class="px-2.5 py-1 rounded-lg border border-slate-200 bg-white text-slate-600 hover:bg-slate-100 disabled:opacity-40 disabled:cursor-not-allowed transition-all text-xs font-bold cursor-pointer"
        >
          Next ›
        </button>
        <button
          type="button"
          @click="changePage(totalPages)"
          :disabled="currentPage >= totalPages || loading"
          class="px-2 py-1 rounded-lg border border-slate-200 bg-white text-slate-600 hover:bg-slate-100 disabled:opacity-40 disabled:cursor-not-allowed transition-all text-xs font-bold cursor-pointer"
          title="Last page"
        >
          »
        </button>
      </div>
    </div>

    <!-- Embedded Event Inspector Modal -->
    <BackupLogDetailModal
      :selected-log-for-detail="selectedLog"
      :close-log-detail-modal="closeDetail"
      :format-date="formatDate"
      :format-log-event-name="formatLogEventName"
      :get-log-badge-class="getLogBadgeClass"
    />
  </div>
</template>

<script setup>
import { ref, shallowRef, reactive, computed, watch, onMounted, onBeforeUnmount } from 'vue';
import { toast } from 'vue3-toastify';
import BackupLogDetailModal from './BackupLogDetailModal.vue';
import { fetchAccountActivityLogs, logAuditAccess } from '@/api/superadmin';
import { downloadCsvFile } from '@/utils/csvExport';

const props = defineProps({
  refreshKey: { type: Number, default: 0 },
  formatDate: { type: Function, required: true },
});

const PAGE_SIZE = 10;

const DATE_PRESETS = [
  { id: 'all', label: 'All' },
  { id: 'today', label: 'Today' },
  { id: '7d', label: '7d' },
  { id: '30d', label: '30d' },
];

const loading = ref(false);
const isExporting = ref(false);
const logs = shallowRef([]);
const selectedLog = ref(null);
const datePreset = ref('all');
let searchTimeout = null;

const filters = reactive({
  search: '',
  event_type: '',
  severity: '',
  date_from: '',
  date_to: '',
});

const pagination = reactive({
  total: 0,
  limit: PAGE_SIZE,
  offset: 0,
});

const currentPage = computed(() => Math.floor(pagination.offset / PAGE_SIZE) + 1);
const totalPages = computed(() => Math.max(1, Math.ceil(pagination.total / PAGE_SIZE)));

const paginationRange = computed(() => {
  if (pagination.total === 0) return { start: 0, end: 0 };
  const start = pagination.offset + 1;
  const end = Math.min(pagination.offset + PAGE_SIZE, pagination.total);
  return { start, end };
});

const displayedPages = computed(() => {
  const current = currentPage.value;
  const total = totalPages.value;
  if (total <= 7) {
    return Array.from({ length: total }, (_, i) => i + 1);
  }
  const pages = [1];
  if (current > 3) pages.push('...');
  const start = Math.max(2, current - 1);
  const end = Math.min(total - 1, current + 1);
  for (let i = start; i <= end; i++) pages.push(i);
  if (current < total - 2) pages.push('...');
  pages.push(total);
  return pages;
});

const hasActiveFilters = computed(() =>
  Boolean(filters.search || filters.event_type || filters.severity || filters.date_from || filters.date_to)
);

const buildParams = (extra = {}) => {
  const params = {
    category: 'system',
    include_system_backup: '1',
    limit: PAGE_SIZE,
    offset: pagination.offset,
    ...extra,
  };
  if (filters.search.trim()) params.search = filters.search.trim();
  if (filters.event_type) params.event_type = filters.event_type;
  if (filters.severity) params.severity = filters.severity;
  if (filters.date_from) params.date_from = filters.date_from;
  if (filters.date_to) params.date_to = filters.date_to;
  return params;
};

const fetchSystemLogs = async () => {
  loading.value = true;
  try {
    const res = await fetchAccountActivityLogs(buildParams());
    const payload = res.data?.data || res.data || {};
    logs.value = payload.logs || [];
    pagination.total = Number(payload.total ?? logs.value.length);
  } catch (err) {
    console.error('Failed to fetch system & recovery logs:', err);
    toast.error('Failed to load system & recovery audit trail.');
  } finally {
    loading.value = false;
  }
};

const applyFilters = () => {
  pagination.offset = 0;
  fetchSystemLogs();
};

const handleSearchInput = () => {
  clearTimeout(searchTimeout);
  searchTimeout = setTimeout(() => {
    applyFilters();
  }, 300);
};

const toIsoDate = (date) => {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
};

const applyDatePreset = (presetId) => {
  datePreset.value = presetId;
  const now = new Date();
  if (presetId === 'all') {
    filters.date_from = '';
    filters.date_to = '';
  } else if (presetId === 'today') {
    filters.date_from = toIsoDate(now);
    filters.date_to = toIsoDate(now);
  } else if (presetId === '7d') {
    const start = new Date(now);
    start.setDate(start.getDate() - 6);
    filters.date_from = toIsoDate(start);
    filters.date_to = toIsoDate(now);
  } else if (presetId === '30d') {
    const start = new Date(now);
    start.setDate(start.getDate() - 29);
    filters.date_from = toIsoDate(start);
    filters.date_to = toIsoDate(now);
  }
  applyFilters();
};

const resetFilters = () => {
  filters.search = '';
  filters.event_type = '';
  filters.severity = '';
  filters.date_from = '';
  filters.date_to = '';
  datePreset.value = 'all';
  applyFilters();
};

const changePage = (page) => {
  if (page < 1 || page > totalPages.value || page === currentPage.value) return;
  pagination.offset = (page - 1) * PAGE_SIZE;
  fetchSystemLogs();
};

const openDetail = (log) => {
  selectedLog.value = log;
};

const closeDetail = () => {
  selectedLog.value = null;
};

const getActorName = (log) => {
  if (!log) return 'System';
  const joined = [log.actor_first_name, log.actor_last_name].filter(Boolean).join(' ').trim();
  return joined || log.actor_name || 'System / Admin';
};

const formatLogEventName = (eventType) => {
  switch (eventType) {
    case 'SYSTEM_BACKUP_CREATED':
      return 'Snapshot Created';
    case 'SYSTEM_RESTORE_EXECUTED':
      return 'System Restored';
    case 'SYSTEM_BACKUP_SYNCED':
      return 'Drive Synced';
    case 'SYSTEM_BACKUP_DELETED':
      return 'Snapshot Deleted';
    case 'SYSTEM_BACKUP_SCHEDULE_UPDATED':
      return 'Schedule Updated';
    case 'SYSTEM_BACKUP_PURGED_RETENTION':
      return 'Retention Purged';
    case 'MAINTENANCE_MODE_ACTIVATED':
      return 'Maintenance Enabled';
    case 'MAINTENANCE_MODE_DEACTIVATED':
      return 'Maintenance Disabled';
    default:
      return String(eventType || 'System Event').replace(/_/g, ' ');
  }
};

const getLogBadgeClass = (eventType) => {
  switch (eventType) {
    case 'SYSTEM_BACKUP_CREATED':
      return 'bg-emerald-50 text-emerald-700 border-emerald-200';
    case 'SYSTEM_RESTORE_EXECUTED':
      return 'bg-amber-50 text-amber-800 border-amber-200';
    case 'SYSTEM_BACKUP_SYNCED':
      return 'bg-blue-50 text-blue-700 border-blue-200';
    case 'SYSTEM_BACKUP_DELETED':
      return 'bg-rose-50 text-rose-700 border-rose-200';
    case 'SYSTEM_BACKUP_SCHEDULE_UPDATED':
      return 'bg-indigo-50 text-indigo-700 border-indigo-200';
    case 'SYSTEM_BACKUP_PURGED_RETENTION':
      return 'bg-slate-100 text-slate-700 border-slate-200';
    case 'MAINTENANCE_MODE_ACTIVATED':
      return 'bg-rose-50 text-rose-700 border-rose-200';
    case 'MAINTENANCE_MODE_DEACTIVATED':
      return 'bg-emerald-50 text-emerald-700 border-emerald-200';
    default:
      return 'bg-slate-100 text-slate-700 border-slate-200';
  }
};

const getSeverityBadgeClass = (severity) => {
  if (severity === 'critical') return 'bg-rose-50 text-rose-700 border-rose-200';
  if (severity === 'warning') return 'bg-amber-50 text-amber-800 border-amber-200';
  if (severity === 'notice') return 'bg-blue-50 text-blue-700 border-blue-200';
  return 'bg-slate-100 text-slate-600 border-slate-200';
};

const handleExportCsv = async () => {
  if (isExporting.value || pagination.total === 0) return;
  isExporting.value = true;
  try {
    const dateTag = new Date().toISOString().slice(0, 10);
    const res = await fetchAccountActivityLogs(buildParams({ limit: 5000, offset: 0, export: '1' }));
    const allRows = res.data?.data?.logs || [];
    downloadCsvFile(
      `gso_system_recovery_audit_${dateTag}.csv`,
      ['ID', 'Timestamp', 'Severity', 'Event Code', 'Event Title', 'Initiated By', 'IP Address', 'Details'],
      allRows.map((r) => [
        r.id,
        r.created_at,
        r.severity || '',
        r.event_type,
        formatLogEventName(r.event_type),
        getActorName(r),
        r.ip_address || '',
        r.details || '',
      ])
    );
    logAuditAccess({ action: 'export_csv', scope: 'system', record_count: allRows.length, masked: false }).catch(() => {});
    toast.success(`Exported ${allRows.length} system & recovery audit rows.`);
  } catch (err) {
    toast.error(err.response?.data?.message || 'Failed to export CSV.');
  } finally {
    isExporting.value = false;
  }
};

watch(
  () => props.refreshKey,
  () => {
    fetchSystemLogs();
  }
);

onMounted(() => {
  fetchSystemLogs();
});

onBeforeUnmount(() => {
  clearTimeout(searchTimeout);
});
</script>
