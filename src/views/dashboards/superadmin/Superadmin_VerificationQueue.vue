<template>
  <MainLayout>
    <template #header-title>
      <h2 class="text-sm sm:text-xl font-bold text-slate-900 tracking-tight truncate">
        Verification Queue
      </h2>
    </template>

    <template #main-content>
      <div class="space-y-3 animate-fade-in relative">
        <!-- Unified Verification Queue Container -->
        <div class="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-visible">
          <!-- Row 1: Search + Role Filter + Refresh -->
          <div class="px-4 sm:px-5 pt-3.5 pb-3 border-b border-slate-100 flex flex-col md:flex-row items-stretch md:items-center gap-2.5">
            <!-- Search -->
            <div class="relative flex-1">
              <div class="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
              </div>
              <input
                v-model="searchQuery"
                data-tour="verify-search-input"
                type="text"
                placeholder="Search by name, email, or institutional ID..."
                class="w-full pl-10 pr-10 py-2 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 text-xs sm:text-sm font-semibold placeholder:text-slate-400 placeholder:font-normal focus:outline-none focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500 focus:bg-white transition-colors min-h-[38px]"
              />
              <button
                v-if="searchQuery"
                type="button"
                @click="searchQuery = ''"
                class="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-slate-600 cursor-pointer"
                aria-label="Clear search"
              >
                <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            <!-- Role Filter & Refresh -->
            <div class="flex items-center gap-2 shrink-0">
              <select
                v-model="selectedRole"
                data-tour="verify-filter-role"
                @change="queuePage = 1; fetchQueueUsers()"
                class="flex-1 sm:flex-initial px-3 py-2 rounded-xl bg-white border border-slate-200 text-slate-700 text-xs font-bold focus:outline-none focus:border-purple-500 transition-colors cursor-pointer min-h-[38px]"
                aria-label="Filter by applicant role"
              >
                <option value="requestors">All Requestors</option>
                <option value="student">Students</option>
                <option value="employee">Employees</option>
              </select>

              <button
                type="button"
                @click="handleManualRefresh"
                :disabled="loading"
                class="px-3.5 py-2 rounded-xl bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-bold transition-colors flex items-center justify-center gap-2 disabled:opacity-50 min-h-[38px] cursor-pointer shrink-0"
                title="Refresh Queue"
              >
                <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" :class="{ 'animate-spin text-purple-600': loading }" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                </svg>
                <span class="hidden sm:inline">{{ loading ? 'Refreshing...' : 'Refresh' }}</span>
              </button>
            </div>
          </div>

          <!-- Row 2: Queue Tabs & Sort Info Strip -->
          <div class="px-4 sm:px-5 py-2 bg-slate-50/70 border-b border-slate-100 flex flex-wrap items-center justify-between gap-2">
            <!-- Pending vs Rejected tabs -->
            <div class="inline-flex items-center gap-1.5" role="tablist">
              <button
                type="button"
                role="tab"
                :aria-selected="activeQueueTab === 'pending'"
                @click="switchQueueTab('pending')"
                class="px-3 py-1.5 rounded-lg text-xs font-bold transition-colors flex items-center gap-1.5 cursor-pointer min-h-[32px]"
                :class="activeQueueTab === 'pending' ? 'bg-slate-900 text-white shadow-xs' : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-100'"
              >
                <span>Pending Review</span>
                <span
                  v-if="pendingCount > 0"
                  class="px-1.5 py-0.5 rounded-full text-[10px] font-black leading-none"
                  :class="activeQueueTab === 'pending' ? 'bg-amber-400 text-amber-950' : 'bg-amber-100 text-amber-800 border border-amber-200'"
                >
                  {{ pendingCount }}
                </span>
              </button>
              <button
                type="button"
                role="tab"
                :aria-selected="activeQueueTab === 'rejected'"
                @click="switchQueueTab('rejected')"
                class="px-3 py-1.5 rounded-lg text-xs font-bold transition-colors flex items-center gap-1.5 cursor-pointer min-h-[32px]"
                :class="activeQueueTab === 'rejected' ? 'bg-slate-900 text-white shadow-xs' : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-100'"
              >
                <span>Rejected</span>
                <span
                  v-if="rejectedCount > 0"
                  class="px-1.5 py-0.5 rounded-full text-[10px] font-black leading-none"
                  :class="activeQueueTab === 'rejected' ? 'bg-rose-400 text-rose-950' : 'bg-rose-100 text-rose-800 border border-rose-200'"
                >
                  {{ rejectedCount }}
                </span>
              </button>
            </div>

            <span class="text-[11px] font-semibold text-slate-500">
              {{ activeQueueTab === 'pending' ? 'Sorted oldest first (FIFO)' : 'Sorted newest first' }}
            </span>
          </div>

          <!-- Row 3: Stable-Height Table Body Region -->
          <div class="relative md:min-h-[516px] flex flex-col">
            <!-- Non-shifting top progress bar during page/filter changes -->
            <div
              v-if="loading && users.length > 0"
              class="absolute inset-x-0 top-0 h-0.5 bg-purple-500 animate-pulse z-10 pointer-events-none"
            ></div>

            <!-- Initial Loading State -->
            <div v-if="loading && users.length === 0" class="flex-1 py-16 flex flex-col items-center justify-center gap-3 text-slate-400">
              <svg class="animate-spin h-7 w-7 text-purple-600" fill="none" viewBox="0 0 24 24">
                <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              <span class="text-xs font-bold">Loading verification queue...</span>
            </div>

            <!-- Tabular Queue List -->
            <div v-else-if="users.length > 0" data-tour="verify-cards-grid">
              <!-- Desktop Table (6 Scannable Columns) -->
              <div class="hidden md:block overflow-x-auto">
                <table class="w-full text-left">
                  <thead>
                    <tr class="bg-slate-50/40 border-b border-slate-100 text-[10px] font-black text-slate-400 uppercase tracking-widest">
                      <th class="py-2.5 px-4">Applicant</th>
                      <th class="py-2.5 px-4">ID Number</th>
                      <th class="py-2.5 px-4">Role &amp; Affiliation</th>
                      <th class="py-2.5 px-4">ID Preview</th>
                      <th class="py-2.5 px-4">{{ activeQueueTab === 'pending' ? 'Wait Time' : 'Status' }}</th>
                      <th class="py-2.5 px-4 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody
                    class="divide-y divide-slate-100 text-xs transition-opacity duration-150"
                    :class="{ 'opacity-50 pointer-events-none': loading }"
                  >
                    <tr
                      v-for="user in users"
                      :key="'queue-' + user.id"
                      class="h-12 hover:bg-slate-50/70 transition-colors"
                    >
                    <!-- 1. Applicant -->
                    <td class="py-1.5 px-4">
                      <div class="flex items-center gap-2.5 min-w-0">
                        <div class="w-8 h-8 rounded-lg bg-purple-50 text-purple-700 font-bold flex items-center justify-center shrink-0 border border-purple-100 text-xs">
                          {{ user.first_name ? user.first_name.charAt(0).toUpperCase() : 'U' }}
                        </div>
                        <div class="flex flex-col min-w-0 leading-tight">
                          <span class="font-bold text-slate-900 truncate">{{ user.first_name }} {{ user.last_name }}</span>
                          <span class="text-[11px] text-slate-500 truncate">{{ user.email || 'No email provided' }}</span>
                        </div>
                      </div>
                    </td>

                    <!-- 2. ID Number & Contact -->
                    <td class="py-1.5 px-4 whitespace-nowrap">
                      <div class="flex flex-col leading-tight">
                        <span class="font-bold font-mono text-emerald-700">
                          {{ user.student_id_number || 'Not Stated' }}
                        </span>
                        <span class="text-[11px] font-mono text-slate-400">
                          {{ user.contact_number || 'No contact' }}
                        </span>
                      </div>
                    </td>

                    <!-- 3. Role & Affiliation -->
                    <td class="py-1.5 px-4">
                      <div class="flex flex-col gap-0.5 items-start leading-tight max-w-[220px]">
                        <div class="flex items-center gap-1.5">
                          <span class="px-2 py-0.5 rounded-md text-[10px] font-black uppercase tracking-wider border" :class="getRoleBadgeClass(user.role)">
                            {{ user.role }}
                          </span>
                          <span
                            v-if="user.role === 'student' && getStudentTypeLabel(user.student_type)"
                            class="px-2 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider bg-purple-50 text-purple-700 border border-purple-200"
                          >
                            {{ getStudentTypeLabel(user.student_type) }}
                          </span>
                        </div>
                        <span
                          class="text-[11px] text-slate-500 truncate max-w-full"
                          :title="user.organization_name || user.college || ''"
                        >
                          {{ user.organization_name || user.college || '—' }}
                        </span>
                      </div>
                    </td>

                    <!-- 4. Clickable ID Thumbnail -->
                    <td class="py-1.5 px-4 whitespace-nowrap">
                      <button
                        type="button"
                        @click="openInspectModal(user)"
                        class="w-14 h-9 rounded-lg overflow-hidden border border-slate-200 bg-slate-100 hover:border-purple-400 transition-colors cursor-pointer block focus:outline-none focus-visible:ring-2 focus-visible:ring-purple-500"
                        title="Open side-by-side ID inspection"
                      >
                        <AuthImage
                          :src="getIdCardUrl(user.id)"
                          alt="Institutional ID Preview"
                          :fallback-src="idPlaceholderSvg"
                          class="w-full h-full object-contain"
                        />
                      </button>
                    </td>

                    <!-- 5. Status / Wait Time -->
                    <td class="py-1.5 px-4 whitespace-nowrap">
                      <div class="flex flex-col items-start gap-0.5 leading-tight">
                        <span
                          v-if="activeQueueTab === 'pending'"
                          class="px-2 py-0.5 rounded-md text-[10px] font-black uppercase tracking-wider border"
                          :class="isWaitingLong(user.created_at) ? 'bg-rose-50 text-rose-700 border-rose-200' : 'bg-amber-50 text-amber-800 border-amber-200'"
                        >
                          Waiting {{ formatWaitAge(user.created_at) }}
                        </span>
                        <span
                          v-else
                          class="px-2 py-0.5 rounded-md text-[10px] font-black uppercase tracking-wider bg-rose-50 text-rose-700 border border-rose-200"
                        >
                          Rejected
                        </span>
                        <span class="text-[11px] text-slate-400 font-medium">
                          {{ user.created_at ? new Date(user.created_at).toLocaleDateString() : '—' }}
                        </span>
                      </div>
                    </td>

                    <!-- 6. Action -->
                    <td class="py-1.5 px-4 text-right whitespace-nowrap">
                      <button
                        type="button"
                        data-tour="verify-btn-inspect"
                        @click="openInspectModal(user)"
                        class="px-3 py-1.5 rounded-lg bg-purple-600 hover:bg-purple-700 active:scale-95 text-white text-xs font-bold transition-all shadow-xs inline-flex items-center justify-center min-h-[32px] cursor-pointer"
                      >
                        {{ activeQueueTab === 'pending' ? 'Inspect & Verify' : 'Review' }}
                      </button>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>

            <!-- Mobile Compact List -->
            <div
              class="md:hidden p-3 sm:p-4 space-y-2.5 transition-opacity duration-150"
              :class="{ 'opacity-50 pointer-events-none': loading }"
            >
              <div
                v-for="user in users"
                :key="'queue-mob-' + user.id"
                class="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 space-y-2.5 shadow-2xs"
              >
                <div class="flex items-center justify-between gap-2 flex-wrap">
                  <div class="flex items-center gap-1.5 flex-wrap">
                    <span class="px-2 py-0.5 rounded-md text-[10px] font-black uppercase tracking-wider border" :class="getRoleBadgeClass(user.role)">
                      {{ user.role }}
                    </span>
                    <span
                      v-if="user.role === 'student' && getStudentTypeLabel(user.student_type)"
                      class="px-2 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider bg-purple-50 text-purple-700 border border-purple-200"
                    >
                      {{ getStudentTypeLabel(user.student_type) }}
                    </span>
                  </div>

                  <span
                    v-if="activeQueueTab === 'pending'"
                    class="px-2 py-0.5 rounded-md text-[10px] font-black uppercase tracking-wider border"
                    :class="isWaitingLong(user.created_at) ? 'bg-rose-50 text-rose-700 border-rose-200' : 'bg-amber-50 text-amber-800 border-amber-200'"
                  >
                    Waiting {{ formatWaitAge(user.created_at) }}
                  </span>
                  <span
                    v-else
                    class="px-2 py-0.5 rounded-md text-[10px] font-black uppercase tracking-wider bg-rose-50 text-rose-700 border border-rose-200"
                  >
                    Rejected
                  </span>
                </div>

                <div class="flex items-center gap-3">
                  <div class="w-9 h-9 rounded-xl bg-purple-50 text-purple-700 font-bold flex items-center justify-center shrink-0 border border-purple-100 text-xs">
                    {{ user.first_name ? user.first_name.charAt(0).toUpperCase() : 'U' }}
                  </div>
                  <div class="min-w-0 flex-1 leading-tight">
                    <h4 class="text-sm font-bold text-slate-900 truncate">{{ user.first_name }} {{ user.last_name }}</h4>
                    <p class="text-[11px] font-bold font-mono text-emerald-700 truncate">
                      {{ user.student_id_number || 'Not Stated' }}
                    </p>
                    <p class="text-[11px] text-slate-500 truncate">
                      {{ user.organization_name || user.college || user.email || '—' }}
                    </p>
                  </div>
                  <button
                    type="button"
                    @click="openInspectModal(user)"
                    class="w-14 h-9 rounded-lg overflow-hidden border border-slate-200 bg-white shrink-0 cursor-pointer"
                    title="Inspect ID"
                  >
                    <AuthImage
                      :src="getIdCardUrl(user.id)"
                      alt="Institutional ID Preview"
                      :fallback-src="idPlaceholderSvg"
                      class="w-full h-full object-contain"
                    />
                  </button>
                </div>

                <div class="pt-2 border-t border-slate-200/80 flex items-center justify-between gap-2">
                  <span class="text-[11px] text-slate-400 font-medium">
                    {{ user.created_at ? new Date(user.created_at).toLocaleDateString() : '—' }}
                  </span>
                  <button
                    type="button"
                    @click="openInspectModal(user)"
                    class="px-3.5 py-2 rounded-xl bg-purple-600 hover:bg-purple-700 text-white text-xs font-bold min-h-[38px] cursor-pointer"
                  >
                    {{ activeQueueTab === 'pending' ? 'Inspect & Verify' : 'Review' }}
                  </button>
                </div>
              </div>
            </div>
            </div>

            <!-- Empty State -->
            <div v-else data-tour="verify-empty-state" class="flex-1 py-14 px-6 flex flex-col items-center justify-center text-center">
              <div class="w-14 h-14 bg-emerald-50 text-emerald-600 rounded-2xl flex items-center justify-center mx-auto mb-3 border border-emerald-100">
                <svg class="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M5 13l4 4L19 7" />
                </svg>
              </div>
              <h4 class="text-base font-black text-slate-900 mb-1">
                {{ activeQueueTab === 'pending' ? 'Queue Clear!' : 'No Rejected Accounts' }}
              </h4>
              <p class="text-xs text-slate-500 max-w-md mx-auto">
                {{ activeQueueTab === 'pending'
                  ? 'There are no applicant accounts currently waiting for institutional identity verification.'
                  : 'No rejected registration records match your current search or filter.' }}
              </p>
            </div>
          </div>

          <!-- Row 4: Unified 10-Per-Page Pagination Footer -->
          <div v-if="users.length > 0" class="px-4 sm:px-5 py-2.5 bg-slate-50/70 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-2.5 rounded-b-3xl">
            <span class="text-xs text-slate-500 font-medium">
              Showing <strong class="text-slate-800">{{ paginationRange.start }}</strong> to
              <strong class="text-slate-800">{{ paginationRange.end }}</strong> of
              <strong class="text-slate-800">{{ totalMatching }}</strong> applicants
            </span>

            <div class="flex items-center gap-1 flex-wrap justify-center">
              <button
                type="button"
                @click="changePage(1)"
                :disabled="queuePage <= 1 || loading"
                class="px-2 py-1 rounded-lg border border-slate-200 bg-white text-slate-600 hover:bg-slate-100 disabled:opacity-40 disabled:cursor-not-allowed transition-all text-xs font-bold cursor-pointer"
                title="First page"
              >
                «
              </button>
              <button
                type="button"
                @click="changePage(queuePage - 1)"
                :disabled="queuePage <= 1 || loading"
                class="px-2.5 py-1 rounded-lg border border-slate-200 bg-white text-slate-600 hover:bg-slate-100 disabled:opacity-40 disabled:cursor-not-allowed transition-all text-xs font-bold flex items-center gap-1 cursor-pointer"
              >
                ‹ Prev
              </button>

              <template v-for="(p, idx) in displayedPages" :key="'qpage-' + idx">
                <span v-if="p === '...'" class="px-1.5 text-slate-400 font-bold text-xs">...</span>
                <button
                  v-else
                  type="button"
                  @click="changePage(p)"
                  :disabled="loading"
                  :class="[
                    'w-7 h-7 rounded-lg text-xs font-black transition-all cursor-pointer',
                    queuePage === p
                      ? 'bg-purple-600 text-white shadow-xs'
                      : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-100'
                  ]"
                >
                  {{ p }}
                </button>
              </template>

              <button
                type="button"
                @click="changePage(queuePage + 1)"
                :disabled="queuePage >= totalPages || loading"
                class="px-2.5 py-1 rounded-lg border border-slate-200 bg-white text-slate-600 hover:bg-slate-100 disabled:opacity-40 disabled:cursor-not-allowed transition-all text-xs font-bold flex items-center gap-1 cursor-pointer"
              >
                Next ›
              </button>
              <button
                type="button"
                @click="changePage(totalPages)"
                :disabled="queuePage >= totalPages || loading"
                class="px-2 py-1 rounded-lg border border-slate-200 bg-white text-slate-600 hover:bg-slate-100 disabled:opacity-40 disabled:cursor-not-allowed transition-all text-xs font-bold cursor-pointer"
                title="Last page"
              >
                »
              </button>
            </div>
          </div>
        </div>
      </div>
    </template>

    <template #modal-overlay>
      <Teleport to="body">
        <!-- Side-by-Side Split Verification Workspace Modal -->
        <div
          v-if="isInspectModalOpen && inspectingUser"
          class="fixed inset-0 z-[9990] bg-slate-950/80 flex items-center justify-center p-3 sm:p-6 pointer-events-auto overflow-y-auto"
          @click.self="closeInspectModal"
        >
          <div
            class="bg-white rounded-3xl max-w-5xl w-full p-5 sm:p-6 shadow-2xl space-y-5 border border-slate-200 max-h-[calc(100dvh-2rem)] overflow-y-auto custom-scrollbar pointer-events-auto my-auto"
            @click.stop
          >
            <!-- Header -->
            <div class="flex items-start justify-between gap-3 pb-3 border-b border-slate-100">
              <div>
                <div class="flex items-center gap-2 mb-1 flex-wrap">
                  <span class="px-2 py-0.5 rounded-full bg-purple-50 text-purple-700 text-[10px] font-black uppercase tracking-wider border border-purple-200">
                    Side-by-Side ID Verification
                  </span>
                  <span
                    v-if="activeQueueTab === 'pending' && users.length > 1"
                    class="px-2 py-0.5 rounded-full bg-amber-50 text-amber-800 text-[10px] font-bold border border-amber-200"
                  >
                    {{ users.length }} in this page
                  </span>
                </div>
                <h3 class="text-lg font-black text-slate-900 tracking-tight">Verify Applicant Identity</h3>
              </div>
              <button
                type="button"
                @click="closeInspectModal"
                class="w-10 h-10 rounded-full text-slate-400 hover:text-slate-700 bg-slate-100 hover:bg-slate-200 transition-colors flex items-center justify-center cursor-pointer shrink-0"
                aria-label="Close modal"
              >
                <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            <!-- Pinned Comparison Strip -->
            <div class="grid grid-cols-2 md:grid-cols-5 gap-3 p-4 rounded-2xl bg-slate-50 border border-slate-200 text-xs">
              <div>
                <p class="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Full Name</p>
                <p class="font-black text-slate-900 mt-0.5">{{ inspectingUser.first_name }} {{ inspectingUser.last_name }}</p>
              </div>
              <div>
                <p class="text-[10px] font-bold text-slate-400 uppercase tracking-wider">ID Number</p>
                <p class="font-black font-mono text-emerald-700 mt-0.5">{{ inspectingUser.student_id_number || 'N/A' }}</p>
              </div>
              <div>
                <p class="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Role / Type</p>
                <p class="font-bold text-slate-900 mt-0.5 capitalize">
                  {{ inspectingUser.role }}
                  <span v-if="getStudentTypeLabel(inspectingUser.student_type)" class="text-purple-700">({{ getStudentTypeLabel(inspectingUser.student_type) }})</span>
                </p>
              </div>
              <div>
                <p class="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Affiliation / College</p>
                <p class="font-bold text-slate-800 mt-0.5 truncate" :title="inspectingUser.organization_name || inspectingUser.college">
                  {{ inspectingUser.organization_name || inspectingUser.college || inspectingUser.employee_type || '—' }}
                </p>
              </div>
              <div>
                <p class="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Contact</p>
                <p class="font-mono font-bold text-slate-800 mt-0.5 truncate">{{ inspectingUser.contact_number || 'N/A' }}</p>
              </div>
            </div>

            <!-- Dual-Pane Side-by-Side Document Viewer -->
            <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
              <!-- Pane 1: Front Institutional ID -->
              <div class="space-y-2">
                <div class="flex items-center justify-between gap-2">
                  <span class="text-xs font-black text-slate-800 uppercase tracking-wider">1. Front Institutional ID</span>
                  <div class="flex items-center gap-1">
                    <button
                      type="button"
                      @click="frontRotate = (frontRotate + 90) % 360"
                      class="px-2 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-[11px] font-bold cursor-pointer"
                      title="Rotate 90 degrees"
                    >
                      Rotate
                    </button>
                    <button
                      type="button"
                      @click="frontZoom = !frontZoom"
                      class="px-2 py-1 rounded-lg text-[11px] font-bold cursor-pointer"
                      :class="frontZoom ? 'bg-purple-600 text-white' : 'bg-slate-100 hover:bg-slate-200 text-slate-700'"
                    >
                      {{ frontZoom ? 'Reset Zoom' : 'Zoom' }}
                    </button>
                    <button
                      type="button"
                      @click="openIdCardFullSize(inspectingUser.id, 'front')"
                      class="px-2 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-purple-700 text-[11px] font-bold cursor-pointer"
                    >
                      Open
                    </button>
                  </div>
                </div>
                <div class="rounded-2xl border border-slate-300 bg-slate-950 h-[280px] sm:h-[340px] flex items-center justify-center overflow-auto p-2">
                  <AuthImage
                    :key="inspectingUser.id + '-front'"
                    :src="getIdCardUrl(inspectingUser.id, 'front')"
                    alt="Front Institutional ID"
                    :fallback-src="idPlaceholderSvg"
                    class="max-h-full max-w-full object-contain rounded-lg transition-transform duration-200"
                    :style="{ transform: `rotate(${frontRotate}deg) scale(${frontZoom ? 1.75 : 1})` }"
                  />
                </div>
              </div>

              <!-- Pane 2: Selfie Holding ID -->
              <div class="space-y-2">
                <div class="flex items-center justify-between gap-2">
                  <span class="text-xs font-black text-slate-800 uppercase tracking-wider">2. Selfie with ID</span>
                  <div class="flex items-center gap-1">
                    <button
                      type="button"
                      @click="selfieRotate = (selfieRotate + 90) % 360"
                      class="px-2 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-[11px] font-bold cursor-pointer"
                      title="Rotate 90 degrees"
                    >
                      Rotate
                    </button>
                    <button
                      type="button"
                      @click="selfieZoom = !selfieZoom"
                      class="px-2 py-1 rounded-lg text-[11px] font-bold cursor-pointer"
                      :class="selfieZoom ? 'bg-purple-600 text-white' : 'bg-slate-100 hover:bg-slate-200 text-slate-700'"
                    >
                      {{ selfieZoom ? 'Reset Zoom' : 'Zoom' }}
                    </button>
                    <button
                      type="button"
                      @click="openIdCardFullSize(inspectingUser.id, 'selfie')"
                      class="px-2 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-purple-700 text-[11px] font-bold cursor-pointer"
                    >
                      Open
                    </button>
                  </div>
                </div>
                <div class="rounded-2xl border border-slate-300 bg-slate-950 h-[280px] sm:h-[340px] flex items-center justify-center overflow-auto p-2">
                  <AuthImage
                    :key="inspectingUser.id + '-selfie'"
                    :src="getIdCardUrl(inspectingUser.id, 'selfie')"
                    alt="Selfie Holding ID"
                    :fallback-src="idPlaceholderSvg"
                    class="max-h-full max-w-full object-contain rounded-lg transition-transform duration-200"
                    :style="{ transform: `rotate(${selfieRotate}deg) scale(${selfieZoom ? 1.75 : 1})` }"
                  />
                </div>
              </div>
            </div>

            <!-- Footer Actions -->
            <div class="pt-4 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-3">
              <label v-if="activeQueueTab === 'pending'" class="inline-flex items-center gap-2 text-xs font-semibold text-slate-700 cursor-pointer select-none">
                <input v-model="autoAdvanceNext" type="checkbox" class="h-4 w-4 rounded border-slate-300 text-purple-600 focus:ring-purple-500" />
                <span>Auto-advance to next pending applicant</span>
              </label>
              <span v-else class="text-xs text-slate-500 font-medium">Registered {{ inspectingUser.created_at ? new Date(inspectingUser.created_at).toLocaleString() : 'N/A' }}</span>

              <div class="flex items-center justify-end gap-2.5 w-full sm:w-auto flex-wrap sm:flex-nowrap">
                <button
                  type="button"
                  @click="closeInspectModal"
                  class="px-4 py-2.5 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50 text-xs font-bold min-h-[44px] cursor-pointer"
                >
                  Close
                </button>
                <button
                  type="button"
                  :disabled="isActionLoading || inspectingUser.status === 'Rejected'"
                  @click="openRejectModal(inspectingUser)"
                  class="px-4 py-2.5 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 text-xs font-black uppercase tracking-wider disabled:opacity-50 min-h-[44px] cursor-pointer"
                >
                  {{ inspectingUser.status === 'Rejected' ? 'Rejected' : 'Reject' }}
                </button>
                <button
                  type="button"
                  :disabled="isActionLoading || isUserVerified(inspectingUser)"
                  @click="openApproveModal(inspectingUser)"
                  class="px-6 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-black uppercase tracking-wider shadow-sm disabled:opacity-50 flex items-center justify-center gap-2 min-h-[44px] cursor-pointer"
                >
                  <svg class="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M5 13l4 4L19 7" />
                  </svg>
                  <span>{{ isUserVerified(inspectingUser) ? 'Verified' : 'Approve & Verify' }}</span>
                </button>
              </div>
            </div>
          </div>
        </div>

        <!-- Confirm Modal with Rejection Reason Preset Chips -->
        <ConfirmModal
          :is-open="confirmModal.isOpen"
          :title="confirmModal.title"
          :message="confirmModal.message"
          :confirm-text="confirmModal.confirmText"
          :cancel-text="confirmModal.cancelText"
          :type="confirmModal.type"
          :is-loading="confirmModal.isLoading"
          z-index-class="z-[10000]"
          @confirm="handleConfirmAction"
          @cancel="closeConfirmModal"
        >
          <div v-if="confirmModal.actionType === 'reject'" class="space-y-2.5 mt-3 text-left">
            <p class="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Quick Reason Presets</p>
            <div class="flex flex-wrap gap-1.5">
              <button
                v-for="preset in REJECTION_PRESETS"
                :key="preset"
                type="button"
                @click="confirmModal.reason = preset"
                class="px-2.5 py-1 rounded-lg text-[11px] font-semibold border transition-colors cursor-pointer"
                :class="confirmModal.reason === preset
                  ? 'bg-rose-600 text-white border-rose-600'
                  : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'"
              >
                {{ preset }}
              </button>
            </div>
            <label for="reject-reason-textarea" class="block text-[10px] font-bold text-slate-500 uppercase tracking-wider">
              Rejection Reason
            </label>
            <textarea
              id="reject-reason-textarea"
              v-model="confirmModal.reason"
              rows="2"
              placeholder="Explain why verification was rejected..."
              class="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs font-medium text-slate-800 focus:outline-none focus:border-rose-500 focus:bg-white transition-colors"
            ></textarea>
          </div>
        </ConfirmModal>
      </Teleport>
    </template>
  </MainLayout>
</template>

<script setup>
import { ref, reactive, computed, onMounted, onBeforeUnmount, watch } from 'vue';
import { useRoute } from 'vue-router';
import { toast } from 'vue3-toastify';
import MainLayout from '@/layouts/DashboardPageShell.vue';
import ConfirmModal from '@/components/ConfirmModal.vue';
import AuthImage from '@/components/common/AuthImage.vue';
import { openAuthMediaInNewTab } from '@/utils/authMediaHelper';
import { debounce } from '@/utils/debounce';
import { fetchUsers, fetchSuperadminStats, verifyUser, rejectVerification } from '@/api/superadmin';

const REJECTION_PRESETS = [
  'Blurry or unreadable ID card',
  'ID number does not match uploaded ID',
  'Selfie does not clearly show face and ID',
  'Expired or non-BSU institutional ID',
];

const route = useRoute();

const loading = ref(false);
const isActionLoading = ref(false);
const activeQueueTab = ref('pending'); // 'pending' | 'rejected'
const users = ref([]);
const totalMatching = ref(0);
const pendingCount = ref(0);
const rejectedCount = ref(0);
const searchQuery = ref('');
const selectedRole = ref('requestors');
const queuePage = ref(1);
const queuePerPage = 10;
const autoAdvanceNext = ref(true);

const totalPages = computed(() => Math.max(1, Math.ceil(totalMatching.value / queuePerPage)));

const paginationRange = computed(() => {
  if (totalMatching.value === 0) return { start: 0, end: 0 };
  const start = (queuePage.value - 1) * queuePerPage + 1;
  const end = Math.min(queuePage.value * queuePerPage, totalMatching.value);
  return { start, end };
});

const displayedPages = computed(() => {
  const current = queuePage.value;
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

const changePage = (newPage) => {
  if (newPage < 1 || newPage > totalPages.value || newPage === queuePage.value) return;
  queuePage.value = newPage;
  fetchQueueUsers();
};

const inspectingUser = ref(null);
const isInspectModalOpen = ref(false);
const frontRotate = ref(0);
const selfieRotate = ref(0);
const frontZoom = ref(false);
const selfieZoom = ref(false);

const idPlaceholderSvg = 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="300" height="200" viewBox="0 0 300 200" fill="%23f1f5f9"><rect width="300" height="200" fill="%23f1f5f9"/><text x="50%" y="50%" dominant-baseline="middle" text-anchor="middle" font-family="sans-serif" font-size="14" fill="%2394a3b8">No Document Attached</text></svg>';

const getIdCardUrl = (userId, type = 'front') => {
  if (!userId) return '';
  return `/auth/id-card/${userId}${type === 'selfie' ? '?type=selfie' : ''}`;
};

const openIdCardFullSize = async (userId, type = 'front') => {
  const path = getIdCardUrl(userId, type);
  if (!path) return;
  try {
    await openAuthMediaInNewTab(path);
  } catch {
    toast.error('Failed to open identity document.');
  }
};

const isUserVerified = (u) => Boolean(u && Number(u.is_verified) === 1);

const notifyStatsChanged = () => {
  fetchTabCounts();
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('gso:superadmin-stats-changed'));
  }
};

const fetchTabCounts = async () => {
  try {
    const res = await fetchSuperadminStats();
    const u = res.data?.data?.users || {};
    pendingCount.value = Number(u.unverified_users ?? u.pending_users ?? 0);
    rejectedCount.value = Number(u.rejected_users ?? 0);
  } catch {
    // Non-blocking count refresh
  }
};

const fetchQueueUsers = async () => {
  loading.value = true;
  try {
    const isPendingTab = activeQueueTab.value === 'pending';
    const params = {
      page: queuePage.value,
      per_page: queuePerPage,
      role: selectedRole.value || 'requestors',
      search: searchQuery.value.trim() || undefined,
      status: isPendingTab ? 'Pending' : 'Rejected',
      verification: isPendingTab ? 'unverified' : undefined,
      sort_by: 'created_at',
      sort_dir: isPendingTab ? 'asc' : 'desc',
    };
    const res = await fetchUsers(params);
    const payload = res.data?.data || res.data || {};
    users.value = payload.users || [];
    totalMatching.value = Number(payload.pagination?.total ?? users.value.length);
  } catch (err) {
    console.error('Failed to fetch verification queue:', err);
    toast.error('Failed to load verification queue.');
  } finally {
    loading.value = false;
  }
};

const debouncedFetch = debounce(() => {
  queuePage.value = 1;
  fetchQueueUsers();
}, 250);

watch(searchQuery, () => {
  debouncedFetch();
});

const switchQueueTab = (tab) => {
  if (activeQueueTab.value === tab) return;
  activeQueueTab.value = tab;
  queuePage.value = 1;
  fetchQueueUsers();
};

const handleManualRefresh = async () => {
  await Promise.all([fetchQueueUsers(), fetchTabCounts()]);
  toast.success('Queue refreshed');
};

const formatWaitAge = (dateStr) => {
  if (!dateStr) return '—';
  const d = new Date(String(dateStr).replace(' ', 'T'));
  if (Number.isNaN(d.getTime())) return '—';
  const diffMin = Math.max(0, Math.floor((Date.now() - d.getTime()) / 60000));
  if (diffMin < 60) return `${diffMin}m`;
  const hours = Math.floor(diffMin / 60);
  if (hours < 24) return `${hours}h`;
  const days = Math.floor(hours / 24);
  const remH = hours % 24;
  return remH > 0 ? `${days}d ${remH}h` : `${days}d`;
};

const isWaitingLong = (dateStr) => {
  if (!dateStr) return false;
  const d = new Date(String(dateStr).replace(' ', 'T'));
  if (Number.isNaN(d.getTime())) return false;
  return Date.now() - d.getTime() > 48 * 3600 * 1000;
};

const openInspectModal = (user) => {
  inspectingUser.value = user;
  frontRotate.value = 0;
  selfieRotate.value = 0;
  frontZoom.value = false;
  selfieZoom.value = false;
  isInspectModalOpen.value = true;
  document.body.style.overflow = 'hidden';
};

const closeInspectModal = () => {
  isInspectModalOpen.value = false;
  inspectingUser.value = null;
  document.body.style.overflow = '';
};

const confirmModal = reactive({
  isOpen: false,
  title: '',
  message: '',
  confirmText: 'Confirm',
  cancelText: 'Cancel',
  type: 'danger',
  isLoading: false,
  actionType: '',
  targetUser: null,
  reason: REJECTION_PRESETS[0],
});

const openApproveModal = (user) => {
  if (!user) return;
  confirmModal.title = 'Approve User Identity';
  confirmModal.message = `Confirm that the front ID and selfie match for ${user.first_name} ${user.last_name} (${user.student_id_number || user.email}). This grants full requestor access.`;
  confirmModal.confirmText = 'Approve & Verify';
  confirmModal.cancelText = 'Cancel';
  confirmModal.type = 'success';
  confirmModal.isLoading = false;
  confirmModal.actionType = 'approve';
  confirmModal.targetUser = user;
  confirmModal.isOpen = true;
};

const openRejectModal = (user) => {
  if (!user) return;
  confirmModal.title = 'Reject Identity Verification';
  confirmModal.message = `Reject verification for ${user.first_name} ${user.last_name}? Select or enter a clear reason so the applicant knows what to fix.`;
  confirmModal.confirmText = 'Reject Verification';
  confirmModal.cancelText = 'Cancel';
  confirmModal.type = 'danger';
  confirmModal.isLoading = false;
  confirmModal.actionType = 'reject';
  confirmModal.targetUser = user;
  confirmModal.reason = REJECTION_PRESETS[0];
  confirmModal.isOpen = true;
};

const closeConfirmModal = (force = false) => {
  if (!force && confirmModal.isLoading) return;
  confirmModal.isOpen = false;
  confirmModal.isLoading = false;
  confirmModal.targetUser = null;
  confirmModal.actionType = '';
};

const handleConfirmAction = async () => {
  if (!confirmModal.targetUser) return;
  confirmModal.isLoading = true;
  const user = confirmModal.targetUser;
  const processedId = user.id;
  try {
    if (confirmModal.actionType === 'approve') {
      const res = await verifyUser(processedId);
      toast.success(res.data?.message || 'User identity verified and approved!');
    } else if (confirmModal.actionType === 'reject') {
      const res = await rejectVerification(processedId, confirmModal.reason || REJECTION_PRESETS[0]);
      toast.info(res.data?.message || 'User verification has been rejected.');
    }

    closeConfirmModal(true);
    notifyStatsChanged();
    await fetchQueueUsers();

    if (activeQueueTab.value === 'pending' && autoAdvanceNext.value && users.value.length > 0) {
      openInspectModal(users.value[0]);
    } else {
      closeInspectModal();
    }
  } catch (err) {
    toast.error(err.response?.data?.message || 'Failed to complete action.');
  } finally {
    confirmModal.isLoading = false;
  }
};

const getRoleBadgeClass = (role) => {
  switch (role) {
    case 'employee':
      return 'bg-teal-100 text-teal-800 border-teal-300';
    case 'student':
    default:
      return 'bg-emerald-100 text-emerald-800 border-emerald-300';
  }
};

const getStudentTypeLabel = (studentType) => {
  const clean = (studentType || '').toLowerCase().trim();
  if (clean === 'rso') return 'RSO';
  if (clean === 'ssg') return 'SSG';
  return '';
};

const syncFromRouteQuery = () => {
  const q = String(route.query.search || '').trim();
  if (q) {
    searchQuery.value = q;
    if (users.value.length > 0) {
      const qLower = q.toLowerCase();
      const match = users.value.find(
        (u) =>
          (u.student_id_number && u.student_id_number.toLowerCase().includes(qLower)) ||
          `${u.first_name || ''} ${u.last_name || ''}`.toLowerCase().includes(qLower) ||
          (u.email && u.email.toLowerCase().includes(qLower))
      );
      if (match) openInspectModal(match);
    }
  }
};

watch(() => route.query.search, () => {
  syncFromRouteQuery();
});

onMounted(async () => {
  if (route.query.search) {
    searchQuery.value = String(route.query.search);
  }
  await Promise.all([fetchQueueUsers(), fetchTabCounts()]);
  syncFromRouteQuery();
});

onBeforeUnmount(() => {
  document.body.style.overflow = '';
});
</script>
