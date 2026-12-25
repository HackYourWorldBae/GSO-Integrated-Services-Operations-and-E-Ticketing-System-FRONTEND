<template>
  <MainLayout>
    <template #header-title>
      <h2 class="text-sm sm:text-xl font-bold text-slate-900 tracking-tight truncate">
        Verification Queue
      </h2>
    </template>

    <template #main-content>
      <div class="space-y-6 animate-fade-in relative pb-12">
        <!-- Queue Tabs & Controls -->
        <div class="bg-white rounded-3xl border border-slate-200 p-4 sm:p-5 shadow-sm space-y-4">
          <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <!-- Pending vs Rejected tabs -->
            <div class="inline-flex items-center p-1 bg-slate-100 rounded-xl gap-1 self-start" role="tablist">
              <button
                type="button"
                role="tab"
                :aria-selected="activeQueueTab === 'pending'"
                @click="switchQueueTab('pending')"
                class="px-4 py-2 rounded-lg text-xs font-bold transition-colors flex items-center gap-2 cursor-pointer min-h-[38px]"
                :class="activeQueueTab === 'pending' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'"
              >
                <span>Pending Review</span>
                <span
                  v-if="pendingCount > 0"
                  class="px-1.5 py-0.5 rounded-full text-[10px] font-black bg-amber-100 text-amber-800 border border-amber-200"
                >
                  {{ pendingCount }}
                </span>
              </button>
              <button
                type="button"
                role="tab"
                :aria-selected="activeQueueTab === 'rejected'"
                @click="switchQueueTab('rejected')"
                class="px-4 py-2 rounded-lg text-xs font-bold transition-colors flex items-center gap-2 cursor-pointer min-h-[38px]"
                :class="activeQueueTab === 'rejected' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'"
              >
                <span>Rejected</span>
                <span
                  v-if="rejectedCount > 0"
                  class="px-1.5 py-0.5 rounded-full text-[10px] font-black bg-rose-100 text-rose-800 border border-rose-200"
                >
                  {{ rejectedCount }}
                </span>
              </button>
            </div>

            <span class="text-xs font-semibold text-slate-500">
              {{ activeQueueTab === 'pending' ? 'Sorted oldest first (FIFO)' : 'Sorted newest first' }}
            </span>
          </div>

          <div class="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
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
                class="w-full pl-10 pr-10 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 text-xs sm:text-sm font-semibold placeholder:text-slate-400 placeholder:font-normal focus:outline-none focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500 focus:bg-white transition-colors min-h-[44px]"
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
                class="flex-1 sm:flex-initial px-3 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-700 text-xs font-bold focus:outline-none focus:border-purple-500 focus:bg-white transition-colors cursor-pointer min-h-[44px]"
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
                class="px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition-colors flex items-center justify-center gap-2 disabled:opacity-50 min-h-[44px] cursor-pointer shrink-0"
                title="Refresh Queue"
              >
                <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" :class="{ 'animate-spin text-purple-600': loading }" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                </svg>
                <span class="hidden sm:inline">{{ loading ? 'Refreshing...' : 'Refresh' }}</span>
              </button>
            </div>
          </div>
        </div>

        <!-- Loading State -->
        <div v-if="loading" class="bg-white rounded-3xl border border-slate-200 p-12 text-center shadow-sm">
          <div class="inline-flex items-center gap-3 px-4 py-2 rounded-full bg-slate-50 border border-slate-200 text-slate-600 text-xs font-bold">
            <svg class="animate-spin h-4 w-4 text-purple-600" fill="none" viewBox="0 0 24 24">
              <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
              <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
            </svg>
            Loading verification queue...
          </div>
        </div>

        <!-- Cards Grid -->
        <div v-else-if="users.length > 0" class="space-y-4">
          <div data-tour="verify-cards-grid" class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            <div
              v-for="user in users"
              :key="'queue-' + user.id"
              class="bg-white rounded-3xl border border-slate-200 p-5 shadow-sm hover:shadow-md hover:border-purple-200 transition-all flex flex-col justify-between"
            >
              <div class="space-y-3">
                <div class="flex items-center justify-between gap-2 flex-wrap">
                  <div class="flex items-center gap-1.5 flex-wrap">
                    <span class="px-2.5 py-0.5 rounded-md text-[10px] font-black uppercase tracking-wider border" :class="getRoleBadgeClass(user.role)">
                      {{ user.role }}
                    </span>
                    <span v-if="user.role === 'student' && getStudentTypeLabel(user.student_type)" class="px-2 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider bg-purple-50 text-purple-700 border border-purple-200">
                      {{ getStudentTypeLabel(user.student_type) }}
                    </span>
                  </div>

                  <span
                    v-if="activeQueueTab === 'pending'"
                    class="px-2.5 py-0.5 rounded-md text-[10px] font-black uppercase tracking-wider border"
                    :class="isWaitingLong(user.created_at) ? 'bg-rose-50 text-rose-700 border-rose-200' : 'bg-amber-50 text-amber-800 border-amber-200'"
                  >
                    Waiting {{ formatWaitAge(user.created_at) }}
                  </span>
                  <span
                    v-else
                    class="px-2.5 py-0.5 rounded-md text-[10px] font-black uppercase tracking-wider bg-rose-50 text-rose-700 border border-rose-200"
                  >
                    Rejected
                  </span>
                </div>

                <div class="flex items-start gap-3 pt-1">
                  <div class="w-11 h-11 rounded-2xl bg-purple-100 text-purple-700 font-bold flex items-center justify-center shrink-0 border border-purple-200 text-base">
                    {{ user.first_name ? user.first_name.charAt(0).toUpperCase() : 'U' }}
                  </div>
                  <div class="min-w-0 flex-1 space-y-0.5">
                    <h4 class="text-sm font-black text-slate-900 truncate">{{ user.first_name }} {{ user.last_name }}</h4>
                    <p class="text-xs font-bold font-mono text-emerald-700">
                      ID: {{ user.student_id_number || 'Not Stated' }}
                    </p>
                    <p v-if="user.organization_name" class="text-[11px] font-semibold text-purple-700 truncate flex items-center gap-1">
                      <svg class="w-3.5 h-3.5 shrink-0 text-purple-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" /></svg>
                      <span class="truncate">{{ user.organization_name }}</span>
                    </p>
                    <p v-if="user.college" class="text-[11px] font-medium text-slate-600 truncate flex items-center gap-1">
                      <svg class="w-3.5 h-3.5 shrink-0 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 14l9-5-9-5-9 5 9 5zm0 0l6.16-3.422a12.083 12.083 0 01.665 6.479A11.952 11.952 0 0012 20.055a11.952 11.952 0 00-6.824-2.998 12.078 12.078 0 01.665-6.479L12 14z" /></svg>
                      <span class="truncate">{{ user.college }}</span>
                    </p>
                    <p class="text-[11px] text-slate-500 truncate">{{ user.email || 'No email provided' }}</p>
                    <p class="text-[11px] text-slate-500 flex items-center gap-1">
                      <svg class="w-3.5 h-3.5 shrink-0 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" /></svg>
                      <span class="font-mono">{{ user.contact_number || 'No contact' }}</span>
                    </p>
                  </div>
                </div>

                <!-- Non-cropped Thumbnail Preview -->
                <button
                  type="button"
                  @click="openInspectModal(user)"
                  class="w-full rounded-xl overflow-hidden border border-slate-200 bg-slate-900/5 aspect-video relative group cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-purple-500"
                >
                  <AuthImage
                    :src="getIdCardUrl(user.id)"
                    alt="Institutional ID Preview"
                    :fallback-src="idPlaceholderSvg"
                    class="w-full h-full object-contain bg-slate-100"
                  />
                  <span class="absolute inset-0 bg-slate-950/55 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-white font-bold text-xs gap-1.5">
                    <svg class="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                    </svg>
                    Side-by-Side Inspection
                  </span>
                </button>
              </div>

              <!-- Single Clear Card CTA (prevents blind quick-approves) -->
              <div class="pt-4 border-t border-slate-100 mt-4">
                <button
                  type="button"
                  data-tour="verify-btn-inspect"
                  @click="openInspectModal(user)"
                  class="w-full py-2.5 px-4 rounded-xl bg-purple-600 hover:bg-purple-700 active:scale-95 text-white text-xs font-black uppercase tracking-wider transition-all shadow-xs flex items-center justify-center gap-2 min-h-[44px] cursor-pointer"
                >
                  <span>{{ activeQueueTab === 'pending' ? 'Inspect & Verify' : 'Review Decision' }}</span>
                </button>
              </div>
            </div>
          </div>

          <!-- Server-Side Pagination -->
          <div v-if="totalPages > 1" class="flex items-center justify-between pt-2 px-1">
            <span class="text-xs font-bold text-slate-500">
              Page {{ queuePage }} of {{ totalPages }} ({{ totalMatching }} {{ activeQueueTab }})
            </span>
            <div class="flex items-center gap-2">
              <button
                type="button"
                :disabled="queuePage <= 1"
                @click="queuePage--; fetchQueueUsers()"
                class="px-3.5 py-2 rounded-xl bg-white border border-slate-300 text-xs font-bold text-slate-700 hover:bg-slate-50 disabled:opacity-40 cursor-pointer min-h-[38px]"
              >
                Prev
              </button>
              <button
                type="button"
                :disabled="queuePage >= totalPages"
                @click="queuePage++; fetchQueueUsers()"
                class="px-3.5 py-2 rounded-xl bg-white border border-slate-300 text-xs font-bold text-slate-700 hover:bg-slate-50 disabled:opacity-40 cursor-pointer min-h-[38px]"
              >
                Next
              </button>
            </div>
          </div>
        </div>

        <!-- Empty State -->
        <div v-else data-tour="verify-empty-state" class="bg-white rounded-3xl border border-slate-200 p-12 text-center shadow-sm">
          <div class="w-16 h-16 bg-emerald-50 text-emerald-600 rounded-2xl flex items-center justify-center mx-auto mb-4 border border-emerald-100">
            <svg class="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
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
const queuePerPage = 12;
const autoAdvanceNext = ref(true);

const totalPages = computed(() => Math.max(1, Math.ceil(totalMatching.value / queuePerPage)));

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
