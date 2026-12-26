<template>
  <MainLayout>
    <template #header-title>
      <h2 class="text-sm sm:text-xl font-bold text-slate-900 tracking-tight truncate">
        Audit Center
      </h2>
    </template>

    <template #main-content>
      <div class="space-y-3 animate-fade-in relative">
        <!-- 7-Day Security Triage KPI Strip (Hidden by default, toggled via toolbar) -->
        <div
          v-if="activeTab === 'security' && showAnalytics"
          id="audit-analytics-strip"
          class="grid grid-cols-2 lg:grid-cols-4 gap-3 animate-fade-in"
        >
          <button
            type="button"
            @click="toggleTriageFilter('critical')"
            class="text-left rounded-2xl border p-3.5 shadow-xs transition-colors cursor-pointer"
            :class="filters.severity === 'critical' ? 'bg-rose-50 border-rose-400 ring-2 ring-rose-200' : 'bg-white border-slate-200 hover:border-rose-300'"
          >
            <p class="text-[10px] font-black uppercase tracking-wider text-rose-700">Critical Events (7d)</p>
            <p class="text-2xl font-black text-slate-900 mt-1 tabular-nums">{{ triageSummary.critical }}</p>
            <p class="text-[11px] font-medium text-slate-500 mt-0.5">Lockouts &amp; deletions</p>
          </button>

          <button
            type="button"
            @click="toggleTriageFilter('lockouts')"
            class="text-left rounded-2xl border p-3.5 shadow-xs transition-colors cursor-pointer"
            :class="filters.event_type === 'AUTH_LOCKOUT' ? 'bg-amber-50 border-amber-400 ring-2 ring-amber-200' : 'bg-white border-slate-200 hover:border-amber-300'"
          >
            <p class="text-[10px] font-black uppercase tracking-wider text-amber-800">Account Lockouts (7d)</p>
            <p class="text-2xl font-black text-slate-900 mt-1 tabular-nums">{{ triageSummary.lockouts }}</p>
            <p class="text-[11px] font-medium text-slate-500 mt-0.5">Brute-force triggers</p>
          </button>

          <button
            type="button"
            @click="toggleTriageFilter('failed')"
            class="text-left rounded-2xl border p-3.5 shadow-xs transition-colors cursor-pointer"
            :class="filters.event_type === 'AUTH_LOGIN_FAILED' ? 'bg-orange-50 border-orange-400 ring-2 ring-orange-200' : 'bg-white border-slate-200 hover:border-orange-300'"
          >
            <p class="text-[10px] font-black uppercase tracking-wider text-orange-700">Failed Sign-Ins (7d)</p>
            <p class="text-2xl font-black text-slate-900 mt-1 tabular-nums">{{ triageSummary.failed_logins }}</p>
            <p class="text-[11px] font-medium text-slate-500 mt-0.5">Invalid credentials</p>
          </button>

          <button
            type="button"
            @click="toggleTriageFilter('changes')"
            class="text-left rounded-2xl border p-3.5 shadow-xs transition-colors cursor-pointer"
            :class="filters.category === 'security' && !filters.event_type ? 'bg-purple-50 border-purple-400 ring-2 ring-purple-200' : 'bg-white border-slate-200 hover:border-purple-300'"
          >
            <p class="text-[10px] font-black uppercase tracking-wider text-purple-700">Account Changes (7d)</p>
            <p class="text-2xl font-black text-slate-900 mt-1 tabular-nums">{{ triageSummary.account_changes }}</p>
            <p class="text-[11px] font-medium text-slate-500 mt-0.5">Roles, status &amp; deletes</p>
          </button>
        </div>

        <!-- Unified Audit Center Container: Search + Actions + Tabs + Filters + Table + Pagination -->
        <div class="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
          <!-- Row 1: Search + Action Controls -->
          <div class="px-4 sm:px-5 pt-3.5 pb-3 border-b border-slate-100 flex flex-col lg:flex-row items-stretch lg:items-center gap-2.5">
            <!-- Search -->
            <div class="relative flex-1">
              <div class="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                <svg class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
              </div>
              <input
                v-model="filters.search"
                @input="handleSearchInput"
                :data-tour="activeTab === 'operations' ? 'audit-search-input' : 'account-logs-search'"
                type="text"
                :placeholder="activeTab === 'operations' ? 'Search ticket ID, actor, action, or details...' : 'Search event, user, email, IP, or device...'"
                class="w-full pl-10 pr-9 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs sm:text-sm font-semibold text-slate-900 placeholder:text-slate-400 placeholder:font-normal focus:outline-none focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500 focus:bg-white min-h-[38px]"
              />
              <button
                v-if="filters.search"
                type="button"
                @click="filters.search = ''; applyFilters()"
                class="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-slate-600 cursor-pointer"
                aria-label="Clear search"
              >
                <svg class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" /></svg>
              </button>
            </div>

            <!-- Action Controls -->
            <div class="flex items-center gap-2 flex-wrap shrink-0">
              <!-- Analytics Toggle (Security & Access tab) -->
              <button
                v-if="activeTab === 'security'"
                type="button"
                @click="showAnalytics = !showAnalytics"
                :aria-expanded="showAnalytics"
                aria-controls="audit-analytics-strip"
                class="px-3 py-2 rounded-xl border text-xs font-bold transition-colors flex items-center justify-center gap-1.5 min-h-[38px] cursor-pointer"
                :class="showAnalytics
                  ? 'bg-purple-50 hover:bg-purple-100 text-purple-700 border-purple-200'
                  : 'bg-white hover:bg-slate-50 text-slate-700 border-slate-200'"
              >
                <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                </svg>
                <span>{{ showAnalytics ? 'Hide Analytics' : 'Show Analytics' }}</span>
                <span
                  v-if="!showAnalytics && (triageSummary.critical > 0 || triageSummary.lockouts > 0)"
                  class="w-2 h-2 rounded-full bg-amber-500 shrink-0"
                  title="Critical events or lockouts recorded in the last 7 days"
                ></span>
              </button>

              <!-- Privacy Mask / Unmask Toggle (Security tab) -->
              <button
                v-if="activeTab !== 'operations'"
                type="button"
                data-tour="account-logs-btn-privacy"
                @click="handlePrivacyButtonClick"
                class="px-3 py-2 rounded-xl text-xs font-bold transition-colors flex items-center gap-1.5 border cursor-pointer min-h-[38px]"
                :class="privacyMasked ? 'bg-emerald-50 text-emerald-800 border-emerald-200 hover:bg-emerald-100' : 'bg-amber-50 text-amber-900 border-amber-300 hover:bg-amber-100'"
              >
                <svg v-if="privacyMasked" class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l18 18" />
                </svg>
                <svg v-else class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                </svg>
                <span v-if="privacyMasked">PII Masked</span>
                <span v-else>Unmasked ({{ formatCountdown(unmaskRemainingSec) }})</span>
              </button>

              <!-- Refresh -->
              <button
                type="button"
                @click="fetchCurrentTabLogs"
                :disabled="loading"
                class="w-9 h-[38px] rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-600 flex items-center justify-center cursor-pointer disabled:opacity-50"
                title="Refresh logs"
                aria-label="Refresh logs"
              >
                <svg class="h-4 w-4" :class="{ 'animate-spin text-purple-600': loading }" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                </svg>
              </button>

              <!-- Full-Dataset Safe CSV Export -->
              <button
                type="button"
                :data-tour="activeTab === 'operations' ? 'audit-btn-export' : 'account-logs-btn-export'"
                @click="handleExportCsv"
                :disabled="isExporting || pagination.total === 0"
                class="px-3.5 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-800 text-xs font-bold flex items-center gap-1.5 min-h-[38px] cursor-pointer disabled:opacity-50"
              >
                <svg class="h-4 w-4 text-slate-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
                <span>{{ isExporting ? 'Exporting...' : `Export CSV (${Math.min(pagination.total, 5000)})` }}</span>
              </button>

              <!-- Compact Policy Info Button -->
              <button
                type="button"
                @click="showPolicyModal = true"
                class="w-9 h-[38px] rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-500 hover:text-purple-700 flex items-center justify-center cursor-pointer"
                title="Audit Trail Policy & RA 10173 Info"
                aria-label="Audit trail policy info"
              >
                <svg class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </button>
            </div>
          </div>

          <!-- Row 2: Integrated Tabs & Faceted Filters Strip -->
          <div class="px-4 sm:px-5 py-2.5 bg-slate-50/70 border-b border-slate-100 flex flex-wrap items-center justify-between gap-2">
            <!-- Audit Category Tabs -->
            <div class="inline-flex items-center gap-1.5 overflow-x-auto custom-scrollbar" role="tablist" aria-label="Audit trail categories">
              <button
                v-for="tab in tabs"
                :key="tab.id"
                type="button"
                role="tab"
                :aria-selected="activeTab === tab.id"
                @click="switchTab(tab.id)"
                class="px-3 py-1.5 rounded-lg text-xs font-bold transition-colors whitespace-nowrap min-h-[32px] cursor-pointer shrink-0 flex items-center gap-1.5"
                :class="activeTab === tab.id ? 'bg-slate-900 text-white shadow-xs' : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-100 hover:text-slate-900'"
              >
                <span>{{ tab.label }}</span>
              </button>
            </div>

            <!-- Faceted Filters & Date Range -->
            <div class="flex flex-wrap items-center gap-1.5">
              <!-- Security Filters -->
              <template v-if="activeTab !== 'operations'">
                <select
                  v-model="filters.severity"
                  data-tour="account-logs-filter-severity"
                  @change="applyFilters"
                  class="px-2.5 py-1.5 rounded-lg bg-white border border-slate-200 text-xs font-semibold text-slate-700 cursor-pointer min-h-[32px]"
                  aria-label="Filter by severity"
                >
                  <option value="">All Severities</option>
                  <option value="critical">Critical</option>
                  <option value="warning">Warning</option>
                  <option value="notice">Notice</option>
                  <option value="info">Info</option>
                </select>

                <select
                  v-if="activeTab === 'security'"
                  v-model="filters.category"
                  data-tour="account-logs-filter-category"
                  @change="filters.event_type = ''; applyFilters()"
                  class="px-2.5 py-1.5 rounded-lg bg-white border border-slate-200 text-xs font-semibold text-slate-700 cursor-pointer min-h-[32px]"
                  aria-label="Filter by category"
                >
                  <option value="">All Categories</option>
                  <option value="auth">Authentication</option>
                  <option value="account">Account Lifecycle</option>
                  <option value="security">Security &amp; Audit Access</option>
                </select>
              </template>

              <!-- Operations Filters -->
              <template v-else>
                <select
                  v-model="filters.unit_id"
                  @change="applyFilters"
                  class="px-2.5 py-1.5 rounded-lg bg-white border border-slate-200 text-xs font-semibold text-slate-700 cursor-pointer min-h-[32px]"
                  aria-label="Filter by unit"
                >
                  <option value="all">All Units</option>
                  <option value="1">FGMU</option>
                  <option value="2">LEAU</option>
                  <option value="3">SSU</option>
                </select>

                <select
                  v-model="filters.action"
                  @change="applyFilters"
                  class="px-2.5 py-1.5 rounded-lg bg-white border border-slate-200 text-xs font-semibold text-slate-700 cursor-pointer min-h-[32px]"
                  aria-label="Filter by action"
                >
                  <option value="all">All Actions</option>
                  <option value="create">Created / Submitted</option>
                  <option value="approve">Approved</option>
                  <option value="dispatch">Dispatched / Assigned</option>
                  <option value="complete">Completed / Resolved</option>
                  <option value="decline">Declined</option>
                  <option value="cancel">Cancelled</option>
                </select>
              </template>

              <!-- Date Range Presets -->
              <div class="inline-flex items-center p-0.5 rounded-lg bg-slate-200/70 gap-0.5">
                <button
                  v-for="preset in DATE_PRESETS"
                  :key="preset.id"
                  type="button"
                  @click="applyDatePreset(preset.id)"
                  class="px-2 py-1 rounded-md text-[11px] font-bold transition-colors cursor-pointer"
                  :class="datePreset === preset.id ? 'bg-white text-slate-900 shadow-2xs' : 'text-slate-600 hover:text-slate-900'"
                >
                  {{ preset.label }}
                </button>
              </div>

              <!-- Custom Date Inputs -->
              <div class="flex items-center gap-1 text-xs">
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
                class="px-2.5 py-1.5 rounded-lg bg-slate-200/80 hover:bg-slate-300/70 text-slate-700 text-xs font-bold cursor-pointer min-h-[32px]"
              >
                Reset
              </button>
            </div>
          </div>

          <!-- Row 3: Embedded Table & Pagination -->
          <div :data-tour="activeTab === 'operations' ? 'audit-logs-table' : 'account-logs-table'">
            <!-- Stable-Height Table Body Region -->
            <div class="relative md:min-h-[516px] flex flex-col">
              <!-- Non-shifting top progress bar during page/filter changes -->
              <div
                v-if="loading && logs.length > 0"
                class="absolute inset-x-0 top-0 h-0.5 bg-purple-500 animate-pulse z-10 pointer-events-none"
              ></div>

              <!-- Loading -->
              <div v-if="loading && logs.length === 0" class="flex-1 py-16 flex flex-col items-center justify-center text-center text-xs font-bold text-slate-500">
                Loading audit records...
              </div>

              <!-- Empty -->
              <div v-else-if="logs.length === 0" class="flex-1 py-14 flex flex-col items-center justify-center text-center px-4">
                <p class="text-sm font-bold text-slate-700">No audit events found</p>
                <p class="text-xs text-slate-400 mt-1">Try adjusting your search query or date range.</p>
              </div>

              <!-- Desktop Table: Security & Access -->
              <div v-else-if="activeTab !== 'operations'" class="hidden md:block overflow-x-auto">
                <table class="w-full text-left border-collapse">
                  <thead>
                    <tr class="bg-slate-50/40 border-b border-slate-100 text-[10px] font-black uppercase tracking-widest text-slate-400">
                      <th class="px-4 py-2.5">Timestamp (PHT)</th>
                      <th class="px-4 py-2.5">Event</th>
                      <th class="px-4 py-2.5">Actor</th>
                      <th class="px-4 py-2.5">Target</th>
                      <th class="px-4 py-2.5">Client / IP</th>
                      <th class="px-4 py-2.5 text-right">Inspect</th>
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
                      class="h-12 hover:bg-slate-50/80 transition-colors cursor-pointer"
                    >
                    <td class="px-4 py-1.5 whitespace-nowrap leading-tight">
                      <div class="font-bold text-slate-900">{{ formatDate(log.created_at) }}</div>
                      <div class="text-[11px] text-slate-500">{{ formatTime(log.created_at) }}</div>
                    </td>
                    <td class="px-4 py-1.5 max-w-xs leading-tight">
                      <div class="flex items-center gap-1.5 flex-wrap">
                        <span class="font-bold text-slate-900">{{ formatEventTitle(log.event_type) }}</span>
                        <span class="px-1.5 py-0.5 rounded text-[9px] font-black uppercase tracking-wider border" :class="getSeverityBadgeClass(log.severity)">
                          {{ log.severity }}
                        </span>
                      </div>
                      <div class="font-mono text-[10px] text-slate-400">{{ log.event_type }}</div>
                    </td>
                    <td class="px-4 py-1.5 whitespace-nowrap leading-tight">
                      <template v-if="log.actor_first_name || log.actor_last_name">
                        <div class="font-bold text-slate-800">{{ log.actor_first_name }} {{ log.actor_last_name }}</div>
                        <div class="font-mono text-[11px] text-slate-500">{{ formatEmail(log.actor_email) }}</div>
                      </template>
                      <span v-else class="italic text-slate-400">System / Public</span>
                    </td>
                    <td class="px-4 py-1.5 whitespace-nowrap leading-tight">
                      <template v-if="log.target_first_name || log.target_last_name">
                        <div class="font-bold text-slate-800">{{ log.target_first_name }} {{ log.target_last_name }}</div>
                        <div class="font-mono text-[11px] text-slate-500">{{ formatEmail(log.target_email) }}</div>
                      </template>
                      <span v-else class="text-slate-400">—</span>
                    </td>
                    <td class="px-4 py-1.5 whitespace-nowrap leading-tight">
                      <div class="font-semibold text-slate-700">{{ log.device_summary || 'Unknown' }}</div>
                      <div class="font-mono text-[11px] text-slate-500">{{ formatIp(log.ip_address) }}</div>
                    </td>
                    <td class="px-4 py-1.5 text-right whitespace-nowrap">
                      <button
                        type="button"
                        @click.stop="openDetail(log)"
                        class="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-purple-50 text-slate-700 hover:text-purple-700 text-xs font-bold cursor-pointer min-h-[30px]"
                      >
                        Details
                      </button>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>

            <!-- Desktop Table: Operations & Tickets -->
            <div v-else class="hidden md:block overflow-x-auto">
              <table class="w-full text-left border-collapse">
                <thead>
                  <tr class="bg-slate-50/40 border-b border-slate-100 text-[10px] font-black uppercase tracking-widest text-slate-400">
                    <th class="px-4 py-2.5">Timestamp (PHT)</th>
                    <th class="px-4 py-2.5">Actor</th>
                    <th class="px-4 py-2.5">Ticket &amp; Unit</th>
                    <th class="px-4 py-2.5">Action</th>
                    <th class="px-4 py-2.5">Details</th>
                    <th class="px-4 py-2.5 text-right">Inspect</th>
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
                    class="h-12 hover:bg-slate-50/80 transition-colors cursor-pointer"
                  >
                    <td class="px-4 py-1.5 whitespace-nowrap leading-tight">
                      <div class="font-bold text-slate-900">{{ formatDate(log.created_at) }}</div>
                      <div class="text-[11px] text-slate-500">{{ formatTime(log.created_at) }}</div>
                    </td>
                    <td class="px-4 py-1.5 whitespace-nowrap leading-tight">
                      <template v-if="log.first_name || log.last_name">
                        <div class="font-bold text-slate-800">{{ log.first_name }} {{ log.last_name }}</div>
                        <div class="text-[11px] text-slate-500 capitalize">{{ log.user_role || '' }}</div>
                      </template>
                      <span v-else class="italic text-slate-400">System Automation</span>
                    </td>
                    <td class="px-4 py-1.5 whitespace-nowrap">
                      <div class="flex items-center gap-1.5">
                        <span v-if="log.ticket_id" class="font-mono font-black text-slate-900 bg-slate-100 px-2 py-0.5 rounded border border-slate-200">
                          #{{ log.ticket_id }}
                        </span>
                        <span v-else class="text-slate-400">—</span>
                        <span v-if="log.unit_code" class="px-1.5 py-0.5 rounded text-[10px] font-black uppercase bg-indigo-50 text-indigo-700 border border-indigo-200">
                          {{ log.unit_code }}
                        </span>
                      </div>
                    </td>
                    <td class="px-4 py-1.5 whitespace-nowrap">
                      <span class="px-2 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider border" :class="getActionBadgeClass(log.action)">
                        {{ formatActionName(log.action) }}
                      </span>
                    </td>
                    <td class="px-4 py-1.5">
                      <p class="text-slate-600 line-clamp-1 max-w-md">{{ log.details || 'No details logged' }}</p>
                    </td>
                    <td class="px-4 py-1.5 text-right whitespace-nowrap">
                      <button
                        type="button"
                        @click.stop="openDetail(log)"
                        class="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-purple-50 text-slate-700 hover:text-purple-700 text-xs font-bold cursor-pointer min-h-[30px]"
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
              v-if="logs.length > 0"
              class="block md:hidden divide-y divide-slate-100 transition-opacity duration-150"
              :class="{ 'opacity-50 pointer-events-none': loading }"
            >
              <div
                v-for="log in logs"
                :key="'mob-' + log.id"
                @click="openDetail(log)"
                class="p-3.5 space-y-1.5 hover:bg-slate-50 cursor-pointer"
              >
                <div class="flex items-center justify-between gap-2 flex-wrap">
                  <span
                    v-if="activeTab !== 'operations'"
                    class="px-2 py-0.5 rounded text-[10px] font-black uppercase border"
                    :class="getSeverityBadgeClass(log.severity)"
                  >
                    {{ log.severity }}
                  </span>
                  <span
                    v-else
                    class="px-2 py-0.5 rounded text-[10px] font-black uppercase border"
                    :class="getActionBadgeClass(log.action)"
                  >
                    {{ formatActionName(log.action) }}
                  </span>
                  <span class="text-[11px] text-slate-500 font-medium">
                    {{ formatDate(log.created_at) }} · {{ formatTime(log.created_at) }}
                  </span>
                </div>
                <p class="text-xs font-black text-slate-900">
                  {{ activeTab !== 'operations' ? formatEventTitle(log.event_type) : (log.ticket_id ? `Ticket #${log.ticket_id}` : 'Ticket Event') }}
                </p>
                <p class="text-xs text-slate-600 line-clamp-2">{{ log.details }}</p>
              </div>
            </div>
            </div>

            <!-- Row 4: Strict 10-Per-Page Pagination Footer -->
            <div class="px-4 sm:px-5 py-2.5 bg-slate-50/70 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-2.5">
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

                <template v-for="(p, idx) in displayedPages" :key="'apage-' + idx">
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
          </div>
        </div>
      </div>

      <!-- Structured Event Inspector Modal -->
      <Teleport to="body">
        <div
          v-if="selectedLog"
          class="fixed inset-0 z-[150] bg-slate-950/75 flex items-center justify-center p-4 overflow-y-auto"
          @click.self="selectedLog = null"
        >
          <div class="bg-white rounded-3xl border border-slate-200 shadow-2xl max-w-lg w-full p-6 space-y-5 max-h-[calc(100dvh-2rem)] overflow-y-auto custom-scrollbar my-auto" @click.stop>
            <div class="flex items-start justify-between gap-3 pb-3 border-b border-slate-100">
              <div>
                <h3 class="text-lg font-black text-slate-900">
                  {{ activeTab !== 'operations' ? formatEventTitle(selectedLog.event_type) : formatActionName(selectedLog.action) }}
                </h3>
                <p class="text-xs text-slate-500 font-mono mt-0.5">
                  Entry #{{ selectedLog.id }} · {{ activeTab !== 'operations' ? selectedLog.event_type : (selectedLog.ticket_id ? `Ticket #${selectedLog.ticket_id}` : 'Operations') }}
                </p>
              </div>
              <button
                type="button"
                @click="selectedLog = null"
                class="w-9 h-9 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-500 flex items-center justify-center cursor-pointer"
                aria-label="Close"
              >
                <svg class="h-4.5 w-4.5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" /></svg>
              </button>
            </div>

            <div class="grid grid-cols-2 gap-3 p-4 rounded-2xl bg-slate-50 border border-slate-200 text-xs">
              <div>
                <p class="text-[10px] font-black uppercase tracking-wider text-slate-400">Timestamp (PHT)</p>
                <p class="font-bold text-slate-800 mt-0.5">{{ formatDate(selectedLog.created_at) }} {{ formatTime(selectedLog.created_at) }}</p>
              </div>
              <div>
                <p class="text-[10px] font-black uppercase tracking-wider text-slate-400">Actor</p>
                <p class="font-bold text-slate-800 mt-0.5 truncate">
                  {{ activeTab !== 'operations'
                    ? (selectedLog.actor_first_name ? `${selectedLog.actor_first_name} ${selectedLog.actor_last_name}` : 'System / Public')
                    : (selectedLog.first_name ? `${selectedLog.first_name} ${selectedLog.last_name}` : 'System') }}
                </p>
              </div>
              <template v-if="activeTab !== 'operations'">
                <div>
                  <p class="text-[10px] font-black uppercase tracking-wider text-slate-400">Client Device</p>
                  <p class="font-bold text-slate-800 mt-0.5 truncate">{{ selectedLog.device_summary || 'Unknown' }}</p>
                </div>
                <div>
                  <p class="text-[10px] font-black uppercase tracking-wider text-slate-400">Network IP</p>
                  <p class="font-mono font-bold text-slate-800 mt-0.5">{{ formatIp(selectedLog.ip_address) }}</p>
                </div>
              </template>
              <template v-else>
                <div>
                  <p class="text-[10px] font-black uppercase tracking-wider text-slate-400">Unit</p>
                  <p class="font-bold text-slate-800 mt-0.5">{{ selectedLog.unit_code || '—' }}</p>
                </div>
                <div>
                  <p class="text-[10px] font-black uppercase tracking-wider text-slate-400">Location</p>
                  <p class="font-bold text-slate-800 mt-0.5 truncate">{{ selectedLog.college_building || '—' }}</p>
                </div>
              </template>
            </div>

            <!-- Narrative -->
            <div class="space-y-1">
              <p class="text-[10px] font-black uppercase tracking-wider text-slate-400">Summary</p>
              <p class="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 text-xs text-slate-800 leading-relaxed font-medium">
                {{ selectedLog.details || 'No additional details recorded.' }}
              </p>
            </div>

            <!-- Structured Before -> After Diff & Key-Value Metadata -->
            <div v-if="parsedMetadata" class="space-y-3">
              <div v-if="metadataDiff" class="p-3.5 rounded-2xl bg-purple-50 border border-purple-200 flex items-center justify-between gap-2 text-xs">
                <span class="font-black uppercase tracking-wider text-[10px] text-purple-800">{{ metadataDiff.label }}</span>
                <div class="flex items-center gap-2 font-bold">
                  <span class="px-2 py-0.5 rounded bg-white border border-purple-200 text-slate-700">{{ metadataDiff.before }}</span>
                  <span class="text-purple-600">→</span>
                  <span class="px-2 py-0.5 rounded bg-purple-600 text-white">{{ metadataDiff.after }}</span>
                </div>
              </div>

              <div v-if="metadataEntries.length > 0" class="flex flex-wrap gap-2">
                <div
                  v-for="item in metadataEntries"
                  :key="item.key"
                  class="px-2.5 py-1.5 rounded-xl bg-slate-100 border border-slate-200 text-[11px]"
                >
                  <span class="font-bold text-slate-500 capitalize">{{ item.key }}:</span>
                  <span class="font-mono font-bold text-slate-800 ml-1">{{ item.value }}</span>
                </div>
              </div>

              <div>
                <button
                  type="button"
                  @click="showRawMetadata = !showRawMetadata"
                  class="text-[11px] font-bold text-purple-700 hover:underline cursor-pointer"
                >
                  {{ showRawMetadata ? 'Hide Raw JSON' : 'Show Raw Metadata JSON' }}
                </button>
                <pre
                  v-if="showRawMetadata"
                  class="mt-2 p-3 rounded-xl bg-slate-900 text-slate-200 font-mono text-xs overflow-auto max-h-40"
                >{{ JSON.stringify(parsedMetadata, null, 2) }}</pre>
              </div>
            </div>

            <div class="pt-2 flex justify-end">
              <button
                type="button"
                @click="selectedLog = null"
                class="px-5 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold cursor-pointer min-h-[40px]"
              >
                Close
              </button>
            </div>
          </div>
        </div>

        <!-- RA 10173 PII Unmask Reason Modal -->
        <div
          v-if="showUnmaskModal"
          class="fixed inset-0 z-[160] bg-slate-950/75 flex items-center justify-center p-4"
          @click.self="showUnmaskModal = false"
        >
          <div class="bg-white rounded-3xl border border-slate-200 shadow-2xl max-w-md w-full p-6 space-y-4">
            <div>
              <h3 class="text-base font-black text-slate-900">Reveal Masked PII</h3>
              <p class="text-xs text-slate-500 mt-1">
                Unmasking emails and IP addresses is logged under your System Admin account (RA 10173). Identifiers automatically re-mask after 5 minutes.
              </p>
            </div>
            <div class="flex flex-wrap gap-1.5">
              <button
                v-for="r in UNMASK_REASONS"
                :key="r"
                type="button"
                @click="unmaskReason = r"
                class="px-2.5 py-1 rounded-lg text-[11px] font-semibold border cursor-pointer"
                :class="unmaskReason === r ? 'bg-amber-600 text-white border-amber-600' : 'bg-slate-50 text-slate-700 border-slate-200'"
              >
                {{ r }}
              </button>
            </div>
            <input
              v-model="unmaskReason"
              type="text"
              placeholder="Brief investigation reason..."
              class="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs font-semibold text-slate-800"
            />
            <div class="flex justify-end gap-2 pt-2">
              <button type="button" @click="showUnmaskModal = false" class="px-4 py-2 rounded-xl border border-slate-200 text-xs font-bold text-slate-700 cursor-pointer">Cancel</button>
              <button type="button" @click="confirmUnmaskPii" class="px-4 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold cursor-pointer">Reveal for 5 min</button>
            </div>
          </div>
        </div>

        <!-- Compact Audit Policy Info Modal -->
        <div
          v-if="showPolicyModal"
          class="fixed inset-0 z-[160] bg-slate-950/75 flex items-center justify-center p-4"
          @click.self="showPolicyModal = false"
        >
          <div class="bg-white rounded-3xl border border-slate-200 shadow-2xl max-w-lg w-full p-6 space-y-4">
            <div class="flex items-center justify-between">
              <h3 class="text-base font-black text-slate-900">Audit Trail Governance &amp; Privacy</h3>
              <button type="button" @click="showPolicyModal = false" class="w-8 h-8 rounded-full bg-slate-100 text-slate-500 flex items-center justify-center cursor-pointer" aria-label="Close">×</button>
            </div>
            <ul class="space-y-2.5 text-xs text-slate-700 leading-relaxed">
              <li><strong class="text-slate-900">Append-Only Integrity:</strong> Audit records have no update or delete endpoints and record actor, target, and PHT timestamp.</li>
              <li><strong class="text-slate-900">Zero Credential Logging:</strong> Passwords, JWTs, MFA OTPs, and session secrets are strictly excluded.</li>
              <li><strong class="text-slate-900">RA 10173 PII Masking:</strong> Emails and IP addresses are masked by default; temporary unmasking and CSV exports are themselves audited.</li>
              <li><strong class="text-slate-900">Safe CSV Export:</strong> Exports up to 5,000 filtered rows across all pages with spreadsheet formula-injection protection.</li>
            </ul>
            <div class="flex justify-end">
              <button type="button" @click="showPolicyModal = false" class="px-4 py-2 rounded-xl bg-slate-900 text-white text-xs font-bold cursor-pointer">Got it</button>
            </div>
          </div>
        </div>
      </Teleport>
    </template>
  </MainLayout>
</template>

<script setup>
import { ref, shallowRef, reactive, computed, watch, onMounted, onBeforeUnmount } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { toast } from '@/utils/toast';
import MainLayout from '@/layouts/DashboardPageShell.vue';
import { fetchAuditLogs, fetchAccountActivityLogs, logAuditAccess } from '@/api/superadmin';
import { downloadCsvFile } from '@/utils/csvExport';

const props = defineProps({
  initialTab: {
    type: String,
    default: 'security', // 'security' | 'operations'
  },
});

const DATE_PRESETS = [
  { id: 'all', label: 'All' },
  { id: 'today', label: 'Today' },
  { id: '7d', label: '7d' },
  { id: '30d', label: '30d' },
];

const UNMASK_REASONS = [
  'Security incident investigation',
  'Account lockout review',
  'Compliance audit check',
];

const EVENT_LABELS = {
  AUTH_LOGIN_SUCCESS: 'Successful Sign-In',
  AUTH_LOGIN_FAILED: 'Failed Sign-In Attempt',
  AUTH_LOGOUT: 'Signed Out',
  AUTH_LOCKOUT: 'Account Locked (Brute-Force)',
  AUTH_UNLOCK: 'Account Manually Unlocked',
  AUTH_2FA_ENABLED: 'Two-Factor Auth Enabled',
  AUTH_2FA_DISABLED: 'Two-Factor Auth Disabled',
  ACCOUNT_CREATED: 'Account Provisioned',
  ACCOUNT_VERIFIED: 'Identity Verified',
  ACCOUNT_VERIFICATION_REJECTED: 'Verification Rejected',
  ACCOUNT_STATUS_CHANGED: 'Account Status Changed',
  ACCOUNT_UPDATED: 'Account Details Updated',
  ACCOUNT_PROFILE_UPDATED: 'User Updated Own Profile',
  ACCOUNT_PASSWORD_CHANGED: 'Password Changed',
  ACCOUNT_DELETED: 'Account Permanently Deleted',
  RBAC_UPDATED: 'Permissions Updated',
  AUDIT_PII_UNMASKED: 'Audit PII Revealed',
  AUDIT_LOG_EXPORTED: 'Audit Log Exported',
  MAINTENANCE_MODE_ACTIVATED: 'Maintenance Mode Enabled',
  MAINTENANCE_MODE_DEACTIVATED: 'Maintenance Mode Disabled',
  SYSTEM_BACKUP_CREATED: 'Backup Snapshot Created',
  SYSTEM_RESTORE_EXECUTED: 'Database Restored',
  SYSTEM_BACKUP_SYNCED: 'Backup Synced to Drive',
  SYSTEM_BACKUP_DELETED: 'Backup Deleted',
  SYSTEM_BACKUP_SCHEDULE_UPDATED: 'Backup Schedule Updated',
  SYSTEM_BACKUP_PURGED_RETENTION: 'Old Backup Purged (Retention)',
};

const tabs = [
  { id: 'security', label: 'Security & Access' },
  { id: 'operations', label: 'Operations & Tickets' },
];

const route = useRoute();
const router = useRouter();

const resolveInitialTab = () => {
  const q = String(route.query.tab || '').toLowerCase();
  if (['security', 'operations'].includes(q)) return q;
  return props.initialTab || 'security';
};

const activeTab = ref(resolveInitialTab());
const loading = ref(false);
const isExporting = ref(false);
const logs = shallowRef([]);
const selectedLog = ref(null);
const showRawMetadata = ref(false);
const showPolicyModal = ref(false);
const showAnalytics = ref(false);

const triageSummary = reactive({
  critical: 0,
  lockouts: 0,
  failed_logins: 0,
  account_changes: 0,
});

const filters = reactive({
  search: '',
  severity: '',
  category: '',
  event_type: '',
  unit_id: 'all',
  action: 'all',
  date_from: '',
  date_to: '',
});

const datePreset = ref('all');

const PAGE_SIZE = 10;

const pagination = reactive({
  total: 0,
  limit: PAGE_SIZE,
  offset: 0,
});

const privacyMasked = ref(true);
const showUnmaskModal = ref(false);
const unmaskReason = ref(UNMASK_REASONS[0]);
const unmaskRemainingSec = ref(0);
let unmaskTimer = null;
let searchTimeout = null;

const currentPage = computed(() => Math.floor(pagination.offset / pagination.limit) + 1);
const totalPages = computed(() => Math.max(1, Math.ceil(pagination.total / pagination.limit)));

const paginationRange = computed(() => {
  if (pagination.total === 0) return { start: 0, end: 0 };
  const start = pagination.offset + 1;
  const end = Math.min(pagination.offset + pagination.limit, pagination.total);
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
  Boolean(
    filters.search ||
      filters.severity ||
      filters.category ||
      filters.event_type ||
      filters.unit_id !== 'all' ||
      filters.action !== 'all' ||
      filters.date_from ||
      filters.date_to
  )
);

const parsedMetadata = computed(() => {
  const raw = selectedLog.value?.metadata;
  if (!raw) return null;
  if (typeof raw === 'object') return raw;
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
});

const metadataDiff = computed(() => {
  const m = parsedMetadata.value;
  if (!m || typeof m !== 'object' || Array.isArray(m)) return null;
  if (m.previous_status !== undefined && m.new_status !== undefined) {
    return { label: 'Status Change', before: m.previous_status || '—', after: m.new_status || '—' };
  }
  if (m.previous_role !== undefined && m.new_role !== undefined) {
    return { label: 'Role Change', before: m.previous_role || '—', after: m.new_role || '—' };
  }
  return null;
});

const metadataEntries = computed(() => {
  const m = parsedMetadata.value;
  if (!m || typeof m !== 'object') return [];
  if (Array.isArray(m)) {
    return m.length > 0 ? [{ key: 'Updated fields', value: m.join(', ') }] : [];
  }
  return Object.entries(m)
    .filter(([k]) => !['previous_status', 'new_status', 'previous_role', 'new_role'].includes(k))
    .map(([k, v]) => ({
      key: k.replace(/_/g, ' '),
      value: typeof v === 'object' ? JSON.stringify(v) : String(v),
    }));
});

const buildSecurityParams = (extra = {}) => {
  const params = {
    limit: pagination.limit,
    offset: pagination.offset,
    ...extra,
  };
  if (filters.search.trim()) params.search = filters.search.trim();
  if (filters.severity) params.severity = filters.severity;
  if (filters.event_type) params.event_type = filters.event_type;
  if (filters.category) params.category = filters.category;
  params.include_summary = '1';
  if (filters.date_from) params.date_from = filters.date_from;
  if (filters.date_to) params.date_to = filters.date_to;
  return params;
};

const buildOperationsParams = (extra = {}) => {
  const params = {
    limit: pagination.limit,
    offset: pagination.offset,
    ...extra,
  };
  if (filters.search.trim()) params.search = filters.search.trim();
  if (filters.unit_id && filters.unit_id !== 'all') params.unit_id = filters.unit_id;
  if (filters.action && filters.action !== 'all') params.action = filters.action;
  if (filters.date_from) params.date_from = filters.date_from;
  if (filters.date_to) params.date_to = filters.date_to;
  return params;
};

const fetchCurrentTabLogs = async () => {
  loading.value = true;
  try {
    if (activeTab.value === 'operations') {
      const res = await fetchAuditLogs(buildOperationsParams());
      const payload = res.data?.data || res.data || {};
      logs.value = payload.logs || [];
      pagination.total = Number(payload.total ?? logs.value.length);
    } else {
      const res = await fetchAccountActivityLogs(buildSecurityParams());
      const payload = res.data?.data || res.data || {};
      logs.value = payload.logs || [];
      pagination.total = Number(payload.total ?? logs.value.length);
      if (payload.summary) {
        triageSummary.critical = Number(payload.summary.critical ?? 0);
        triageSummary.lockouts = Number(payload.summary.lockouts ?? 0);
        triageSummary.failed_logins = Number(payload.summary.failed_logins ?? 0);
        triageSummary.account_changes = Number(payload.summary.account_changes ?? 0);
      }
    }
  } catch (err) {
    console.error('Failed to fetch audit logs:', err);
    toast.error('Failed to load audit records.');
  } finally {
    loading.value = false;
  }
};

const switchTab = (tabId) => {
  if (activeTab.value === tabId) return;
  activeTab.value = tabId;
  pagination.offset = 0;
  filters.severity = '';
  filters.category = '';
  filters.event_type = '';
  filters.unit_id = 'all';
  filters.action = 'all';
  selectedLog.value = null;
  router.replace({ query: { ...route.query, tab: tabId } });
  fetchCurrentTabLogs();
};

const applyFilters = () => {
  pagination.offset = 0;
  fetchCurrentTabLogs();
};

const handleSearchInput = () => {
  clearTimeout(searchTimeout);
  searchTimeout = setTimeout(() => {
    applyFilters();
  }, 300);
};

const toggleTriageFilter = (kind) => {
  const alreadyCritical = kind === 'critical' && filters.severity === 'critical';
  const alreadyLockouts = kind === 'lockouts' && filters.event_type === 'AUTH_LOCKOUT';
  const alreadyFailed = kind === 'failed' && filters.event_type === 'AUTH_LOGIN_FAILED';
  const alreadyChanges = kind === 'changes' && filters.category === 'security' && !filters.event_type;

  filters.severity = '';
  filters.category = '';
  filters.event_type = '';

  if (kind === 'critical' && !alreadyCritical) {
    filters.severity = 'critical';
  } else if (kind === 'lockouts' && !alreadyLockouts) {
    filters.event_type = 'AUTH_LOCKOUT';
  } else if (kind === 'failed' && !alreadyFailed) {
    filters.event_type = 'AUTH_LOGIN_FAILED';
  } else if (kind === 'changes' && !alreadyChanges) {
    filters.category = 'security';
  }
  applyFilters();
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
  filters.severity = '';
  filters.category = '';
  filters.event_type = '';
  filters.unit_id = 'all';
  filters.action = 'all';
  filters.date_from = '';
  filters.date_to = '';
  datePreset.value = 'all';
  applyFilters();
};

const changePage = (page) => {
  if (page < 1 || page > totalPages.value) return;
  pagination.offset = (page - 1) * pagination.limit;
  fetchCurrentTabLogs();
};

const openDetail = (log) => {
  showRawMetadata.value = false;
  selectedLog.value = log;
};

// PII masking + 5-min auto-remask timer
const stopUnmaskTimer = () => {
  if (unmaskTimer) {
    clearInterval(unmaskTimer);
    unmaskTimer = null;
  }
};

const handlePrivacyButtonClick = () => {
  if (privacyMasked.value) {
    unmaskReason.value = UNMASK_REASONS[0];
    showUnmaskModal.value = true;
  } else {
    privacyMasked.value = true;
    unmaskRemainingSec.value = 0;
    stopUnmaskTimer();
    toast.info('PII re-masked.');
  }
};

const confirmUnmaskPii = async () => {
  showUnmaskModal.value = false;
  privacyMasked.value = false;
  unmaskRemainingSec.value = 300;
  stopUnmaskTimer();
  unmaskTimer = setInterval(() => {
    if (unmaskRemainingSec.value > 1) {
      unmaskRemainingSec.value -= 1;
    } else {
      unmaskRemainingSec.value = 0;
      privacyMasked.value = true;
      stopUnmaskTimer();
      toast.info('PII automatically re-masked after 5 minutes.');
    }
  }, 1000);

  try {
    await logAuditAccess({
      action: 'unmask_pii',
      scope: activeTab.value,
      reason: unmaskReason.value || 'Administrative review',
    });
  } catch {
    // Non-blocking audit telemetry
  }
};

const formatCountdown = (sec) => {
  const m = Math.floor(sec / 60);
  const s = String(sec % 60).padStart(2, '0');
  return `${m}:${s}`;
};

const formatEmail = (email) => {
  if (!email) return '—';
  if (!privacyMasked.value) return email;
  const parts = String(email).split('@');
  if (parts.length < 2) return '***';
  const name = parts[0];
  const masked = name.length <= 2 ? name.charAt(0) + '***' : name.charAt(0) + '***' + name.charAt(name.length - 1);
  return `${masked}@${parts[1]}`;
};

const formatIp = (ip) => {
  if (!ip) return '—';
  if (!privacyMasked.value) return ip;
  const s = String(ip);
  if (s.includes('.')) {
    const segs = s.split('.');
    if (segs.length === 4) return `${segs[0]}.${segs[1]}.***.***`;
  }
  return s.substring(0, Math.min(s.length, 6)) + '***';
};

// Safe full-filtered CSV export
const handleExportCsv = async () => {
  if (isExporting.value || pagination.total === 0) return;
  isExporting.value = true;
  try {
    const dateTag = new Date().toISOString().slice(0, 10);
    if (activeTab.value === 'operations') {
      const res = await fetchAuditLogs(buildOperationsParams({ limit: 5000, offset: 0, export: '1' }));
      const allRows = res.data?.data?.logs || [];
      downloadCsvFile(
        `gso_operations_audit_${dateTag}.csv`,
        ['ID', 'Timestamp', 'Actor', 'Role', 'Ticket ID', 'Unit', 'Action', 'Details'],
        allRows.map((r) => [
          r.id,
          r.created_at,
          r.first_name ? `${r.first_name} ${r.last_name}` : 'System',
          r.user_role || '',
          r.ticket_id || '',
          r.unit_code || '',
          r.action || '',
          r.details || '',
        ])
      );
      logAuditAccess({ action: 'export_csv', scope: 'operations', record_count: allRows.length, masked: true }).catch(() => {});
      toast.success(`Exported ${allRows.length} operations audit rows.`);
    } else {
      const res = await fetchAccountActivityLogs(buildSecurityParams({ limit: 5000, offset: 0, export: '1', include_summary: undefined }));
      const allRows = res.data?.data?.logs || [];
      downloadCsvFile(
        `gso_${activeTab.value}_audit_${dateTag}.csv`,
        ['ID', 'Timestamp', 'Severity', 'Event Code', 'Event Title', 'Actor', 'Actor Email', 'Target', 'Target Email', 'Device', 'IP Address', 'Details'],
        allRows.map((r) => [
          r.id,
          r.created_at,
          r.severity,
          r.event_type,
          formatEventTitle(r.event_type),
          r.actor_first_name ? `${r.actor_first_name} ${r.actor_last_name}` : 'System',
          formatEmail(r.actor_email),
          r.target_first_name ? `${r.target_first_name} ${r.target_last_name}` : '',
          formatEmail(r.target_email),
          r.device_summary || '',
          formatIp(r.ip_address),
          r.details || '',
        ])
      );
      logAuditAccess({ action: 'export_csv', scope: activeTab.value, record_count: allRows.length, masked: privacyMasked.value }).catch(() => {});
      toast.success(`Exported ${allRows.length} ${activeTab.value} audit rows.`);
    }
  } catch (err) {
    toast.error(err.response?.data?.message || 'Failed to export CSV.');
  } finally {
    isExporting.value = false;
  }
};

// Formatting helpers
const parseAuditTimestamp = (dateStr) => {
  if (!dateStr) return null;
  const str = String(dateStr).trim();
  if (/[zZ]|[+-]\d{2}:?\d{2}$/.test(str)) {
    const d = new Date(str);
    return Number.isNaN(d.getTime()) ? null : d;
  }
  const m = str.match(/^(\d{4})-(\d{2})-(\d{2})[ T](\d{2}):(\d{2})(?::(\d{2}))?/);
  if (m) {
    const [, y, mo, d, h, mi, s] = m;
    const parsed = new Date(`${y}-${mo}-${d}T${h}:${mi}:${s || '00'}+08:00`);
    if (!Number.isNaN(parsed.getTime())) return parsed;
  }
  const fb = new Date(str);
  return Number.isNaN(fb.getTime()) ? null : fb;
};

const formatDate = (dateStr) => {
  const d = parseAuditTimestamp(dateStr);
  if (!d) return dateStr || 'N/A';
  return d.toLocaleDateString('en-US', { timeZone: 'Asia/Manila', month: 'short', day: 'numeric', year: 'numeric' });
};

const formatTime = (dateStr) => {
  const d = parseAuditTimestamp(dateStr);
  if (!d) return '';
  return d.toLocaleTimeString('en-US', { timeZone: 'Asia/Manila', hour: '2-digit', minute: '2-digit', hour12: true });
};

const formatEventTitle = (code) => EVENT_LABELS[code] || String(code || 'Event').replace(/_/g, ' ');
const formatActionName = (action) => (action ? String(action).replace(/_/g, ' ') : 'Action');

const getSeverityBadgeClass = (severity) => {
  if (severity === 'critical') return 'bg-rose-50 text-rose-700 border-rose-200';
  if (severity === 'warning') return 'bg-amber-50 text-amber-800 border-amber-200';
  if (severity === 'notice') return 'bg-blue-50 text-blue-700 border-blue-200';
  return 'bg-slate-100 text-slate-600 border-slate-200';
};

const getActionBadgeClass = (action) => {
  const act = String(action || '').toLowerCase();
  if (act.includes('create') || act.includes('submit')) return 'bg-emerald-50 text-emerald-700 border-emerald-200';
  if (act.includes('dispatch') || act.includes('assign')) return 'bg-blue-50 text-blue-700 border-blue-200';
  if (act.includes('cancel') || act.includes('reject') || act.includes('decline') || act.includes('delete')) return 'bg-rose-50 text-rose-700 border-rose-200';
  if (act.includes('complete') || act.includes('resolve') || act.includes('finish')) return 'bg-purple-50 text-purple-700 border-purple-200';
  return 'bg-amber-50 text-amber-700 border-amber-200';
};

watch(() => route.query.tab, (t) => {
  const clean = String(t || '').toLowerCase();
  if (['security', 'operations'].includes(clean) && clean !== activeTab.value) {
    activeTab.value = clean;
    pagination.offset = 0;
    fetchCurrentTabLogs();
  }
});

onMounted(() => {
  fetchCurrentTabLogs();
});

onBeforeUnmount(() => {
  stopUnmaskTimer();
  clearTimeout(searchTimeout);
});
</script>
