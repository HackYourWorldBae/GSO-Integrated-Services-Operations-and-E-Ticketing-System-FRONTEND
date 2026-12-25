<template>
  <MainLayout>
    <template #header-title>
      <h2 class="text-sm sm:text-xl font-bold text-slate-900 tracking-tight truncate">
        Identity Verification
      </h2>
    </template>

    <template #main-content>
      <div class="space-y-6 animate-fade-in relative pb-12">
        <!-- Control Header & Filters -->
        <!-- Control Header & Filters -->
        <div class="bg-white rounded-3xl border border-slate-200 p-4 sm:p-6 shadow-sm flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 sm:gap-4">
          <!-- Search input -->
          <div class="relative flex-1">
            <div class="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
              <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </div>
            <input
              v-model="searchQuery"
              data-tour="verify-search-input"
              type="text"
              placeholder="Search by name, email, or institutional ID..."
              class="w-full pl-10 pr-10 py-2.5 sm:py-3 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 text-xs sm:text-sm font-semibold placeholder:text-slate-400 placeholder:font-normal focus:outline-none focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500 focus:bg-white transition-all min-h-[44px]"
            />
            <button
              v-if="searchQuery"
              @click="searchQuery = ''"
              class="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-slate-600"
            >
              <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          <!-- Role Filter & Refresh -->
          <div class="flex items-center gap-2 w-full sm:w-auto justify-between sm:justify-end shrink-0">
            <select
              v-model="selectedRole"
              data-tour="verify-filter-role"
              class="flex-1 sm:flex-initial px-3 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-700 text-xs font-bold focus:outline-none focus:border-purple-500 focus:bg-white transition-colors cursor-pointer min-h-[44px] touch-manipulation"
            >
              <option value="">All Roles</option>
              <option value="student">Students</option>
              <option value="employee">Employees</option>
              <option value="worker">Workers</option>
            </select>

            <button
              @click="handleManualRefresh"
              :disabled="loading"
              class="px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 active:scale-95 text-slate-700 text-xs font-bold transition-all flex items-center justify-center gap-2 disabled:opacity-50 min-h-[44px] touch-manipulation cursor-pointer shrink-0"
              title="Refresh Queue"
            >
              <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" :class="{ 'animate-spin text-purple-600': loading }" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
              </svg>
              <span class="hidden xs:inline sm:inline">{{ loading ? 'Refreshing...' : 'Refresh' }}</span>
            </button>
          </div>
        </div>

        <!-- Loading State -->
        <div v-if="loading" class="bg-white rounded-3xl border border-slate-200 p-12 text-center shadow-sm">
          <div class="inline-flex items-center gap-3 px-4 py-2 rounded-full bg-slate-50 border border-slate-200 text-slate-600 text-xs font-bold">
            <svg class="animate-spin h-4 w-4 text-purple-600" fill="none" viewBox="0 0 24 24">
              <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
              <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
            </svg>
            Loading pending verification queue...
          </div>
        </div>

        <!-- Pending Cards Grid -->
        <div v-else-if="filteredPendingUsers.length > 0" class="space-y-4">
        <div data-tour="verify-cards-grid" class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          <div 
            v-for="user in paginatedPendingUsers" 
            :key="'queue-' + user.id"
            class="bg-white rounded-3xl border border-slate-200 p-4 sm:p-5 shadow-sm hover:shadow-md hover:border-purple-200 transition-all flex flex-col justify-between"
          >
            <div class="space-y-3">
              <div class="flex items-center justify-between">
                <div class="flex items-center gap-1.5 flex-wrap">
                  <span class="px-2.5 py-1 rounded-md text-[10px] font-black uppercase tracking-wider border" :class="getRoleBadgeClass(user.role)">
                    {{ user.role }}
                  </span>
                  <span v-if="user.role === 'student' && getStudentTypeLabel(user.student_type)" class="px-2 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider bg-purple-50 text-purple-700 border border-purple-200">
                    {{ getStudentTypeLabel(user.student_type) }}
                  </span>
                </div>
                <span class="px-2.5 py-1 rounded-md text-[10px] font-black uppercase tracking-wider bg-amber-50 text-amber-700 border border-amber-200">
                  Awaiting Verification
                </span>
              </div>

              <div class="flex items-start gap-3 pt-1">
                <div class="w-12 h-12 rounded-2xl bg-purple-100 text-purple-700 font-bold flex items-center justify-center shrink-0 border border-purple-200 text-base">
                  {{ user.first_name ? user.first_name.charAt(0).toUpperCase() : 'U' }}
                </div>
                <div class="min-w-0 flex-1">
                  <h4 class="text-sm font-black text-slate-900 truncate">{{ user.first_name }} {{ user.last_name }}</h4>
                  <p class="text-xs font-bold text-emerald-700 mt-0.5">
                    ID: {{ user.student_id_number || 'Not Stated' }}
                  </p>
                  <p v-if="user.organization_name" class="text-[11px] font-semibold text-purple-700 truncate mt-0.5">
                    🏛️ {{ user.organization_name }}
                  </p>
                  <p v-if="user.college" class="text-[11px] font-medium text-slate-600 truncate mt-0.5">
                    🎓 {{ user.college }}
                  </p>
                  <p class="text-[11px] text-slate-500 truncate">
                    {{ user.email || 'No email provided' }}
                  </p>
                  <p class="text-[11px] text-slate-500">
                    📞 {{ user.contact_number || 'No contact' }}
                  </p>
                </div>
              </div>

              <!-- Thumbnail Preview of ID Card -->
              <div 
                @click="openInspectModal(user)"
                class="rounded-xl overflow-hidden border border-slate-200 bg-slate-100 aspect-video relative group cursor-pointer"
              >
                <AuthImage
                  :src="getIdCardUrl(user.id)"
                  alt="Institutional ID Snapshot"
                  :fallback-src="idPlaceholderSvg"
                  class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                />
                <div class="absolute inset-0 bg-slate-900/55 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-white font-bold text-xs gap-1.5">
                  <svg class="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                  </svg>
                  Click to Inspect
                </div>
              </div>
            </div>

            <!-- Card Actions -->
            <div class="pt-4 border-t border-slate-100 mt-4 flex items-center gap-2">
              <button
                type="button"
                data-tour="verify-btn-inspect"
                @click="openInspectModal(user)"
                class="flex-1 py-2.5 px-3 rounded-xl bg-purple-600 hover:bg-purple-700 active:scale-95 text-white text-xs font-bold transition-all shadow-xs flex items-center justify-center gap-1.5 min-h-[44px] touch-manipulation cursor-pointer"
              >
                Inspect & Verify
              </button>
              <button
                type="button"
                :disabled="isActionLoading"
                @click="openApproveModal(user)"
                class="w-11 h-11 min-w-[44px] min-h-[44px] rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-700 transition-colors border border-emerald-200 disabled:opacity-50 flex items-center justify-center cursor-pointer touch-manipulation"
                title="Quick Approve"
              >
                <svg class="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M5 13l4 4L19 7" />
                </svg>
              </button>
              <button
                type="button"
                :disabled="isActionLoading"
                @click="openRejectModal(user)"
                class="w-11 h-11 min-w-[44px] min-h-[44px] rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 transition-colors border border-rose-200 disabled:opacity-50 flex items-center justify-center cursor-pointer touch-manipulation"
                title="Quick Reject"
              >
                <svg class="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
          </div>
        </div>
        <div v-if="totalQueuePages > 1" class="flex items-center justify-between pt-2 px-1">
          <span class="text-xs font-bold text-slate-500">
            Page {{ queuePage }} of {{ totalQueuePages }} ({{ filteredPendingUsers.length }} pending)
          </span>
          <div class="flex items-center gap-2">
            <button type="button" :disabled="queuePage <= 1" @click="queuePage--" class="px-3 py-1.5 rounded-xl bg-white border border-slate-300 text-xs font-bold text-slate-700 hover:bg-slate-50 disabled:opacity-40 cursor-pointer">Prev</button>
            <button type="button" :disabled="queuePage >= totalQueuePages" @click="queuePage++" class="px-3 py-1.5 rounded-xl bg-white border border-slate-300 text-xs font-bold text-slate-700 hover:bg-slate-50 disabled:opacity-40 cursor-pointer">Next</button>
          </div>
        </div>
        </div>

        <!-- Empty State -->
        <div v-else data-tour="verify-empty-state" class="bg-white rounded-3xl border border-slate-200 p-12 text-center shadow-sm">
          <div class="w-16 h-16 bg-emerald-50 text-emerald-600 rounded-2xl flex items-center justify-center mx-auto mb-4 border border-emerald-100">
            <svg class="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M5 13l4 4L19 7" />
            </svg>
          </div>
          <h4 class="text-base font-black text-slate-900 mb-1">Queue Clear!</h4>
          <p class="text-xs text-slate-500 max-w-md mx-auto">
            There are no user accounts currently pending institutional identity verification. All accounts are up to date.
          </p>
        </div>
      </div>
    </template>

    <template #modal-overlay>
      <Teleport to="body">
        <!-- Inspect ID Card & Verification Modal -->
        <div 
          v-if="isInspectModalOpen && inspectingUser" 
          class="fixed inset-0 z-[9990] bg-slate-950/75 flex items-center justify-center p-3 sm:p-6 pointer-events-auto overflow-y-auto"
          @click.self="closeInspectModal"
        >
          <div 
            class="bg-white rounded-2xl sm:rounded-3xl max-w-2xl w-full p-5 sm:p-8 shadow-2xl space-y-5 border border-slate-200 animate-scale-up max-h-[calc(100dvh-2rem)] sm:max-h-[88vh] overflow-y-auto custom-scrollbar pointer-events-auto my-auto"
            @click.stop
          >
            <div class="flex items-center justify-between pb-3 border-b border-slate-100">
              <div>
                <div class="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-purple-50 text-purple-700 text-[10px] font-black uppercase tracking-wider mb-1">
                  Institutional ID Inspection
                </div>
                <h3 class="text-lg font-black text-slate-900 tracking-tight">Verify Account Identity</h3>
              </div>
              <button 
                type="button"
                @click="closeInspectModal" 
                class="w-10 h-10 min-w-[40px] min-h-[40px] rounded-full text-slate-400 hover:text-slate-600 bg-slate-100 hover:bg-slate-200 transition-colors flex items-center justify-center cursor-pointer touch-manipulation"
              >
                <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            <!-- User Details Summary Grid -->
            <div class="grid grid-cols-2 sm:grid-cols-4 gap-3 p-4 rounded-2xl bg-slate-50 border border-slate-200/70 text-xs">
              <div>
                <p class="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Full Name</p>
                <p class="font-bold text-slate-900 mt-0.5 truncate">{{ inspectingUser.first_name }} {{ inspectingUser.last_name }}</p>
              </div>
              <div>
                <p class="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Role</p>
                <p class="font-bold text-slate-900 mt-0.5 capitalize">{{ inspectingUser.role }}</p>
              </div>
              <div>
                <p class="text-[10px] font-bold text-slate-400 uppercase tracking-wider">ID Number</p>
                <p class="font-bold text-emerald-700 mt-0.5">{{ inspectingUser.student_id_number || 'N/A' }}</p>
              </div>
              <div>
                <p class="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Contact</p>
                <a
                  v-if="inspectingUser.contact_number && inspectingUser.contact_number !== 'N/A'"
                  :href="`tel:${inspectingUser.contact_number}`"
                  class="inline-flex items-center gap-1.5 mt-1 px-2.5 py-1 rounded-lg bg-emerald-50 border border-emerald-200 hover:bg-emerald-100 transition-colors group w-fit"
                >
                  <svg class="w-3.5 h-3.5 text-emerald-600 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z"/>
                  </svg>
                  <span class="text-sm font-black font-mono tracking-wide text-emerald-800 group-hover:text-emerald-900">{{ inspectingUser.contact_number }}</span>
                </a>
                <p v-else class="text-xs font-semibold text-slate-400 mt-1 flex items-center gap-1">
                  <svg class="w-3.5 h-3.5 text-slate-300 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z"/>
                  </svg>
                  <span>N/A</span>
                </p>
              </div>
              <div class="col-span-2">
                <p class="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Email Address</p>
                <p class="font-bold text-slate-900 mt-0.5 truncate">{{ inspectingUser.email || 'N/A' }}</p>
              </div>
              <div class="col-span-2">
                <p class="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Registered At</p>
                <p class="font-bold text-slate-700 mt-0.5">{{ inspectingUser.created_at ? new Date(inspectingUser.created_at).toLocaleString() : 'N/A' }}</p>
              </div>

              <!-- Student Organization Details -->
              <div v-if="inspectingUser.role === 'student'" class="col-span-2 sm:col-span-4 p-3.5 rounded-xl bg-purple-50/80 border border-purple-200 grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <p class="text-[10px] font-bold text-purple-700 uppercase tracking-wider">Student Affiliation</p>
                  <p class="font-bold text-slate-900 mt-0.5 text-xs sm:text-sm">{{ getStudentAffiliationFullLabel(inspectingUser.student_type) }}</p>
                </div>
                <div v-if="inspectingUser.organization_name">
                  <p class="text-[10px] font-bold text-purple-700 uppercase tracking-wider">{{ (inspectingUser.student_type || '').toLowerCase().trim() === 'ssg' ? 'Officer Position' : 'Organization / Club' }}</p>
                  <p class="font-bold text-purple-900 mt-0.5 text-xs sm:text-sm">{{ inspectingUser.organization_name }}</p>
                </div>
                <div v-if="inspectingUser.college">
                  <p class="text-[10px] font-bold text-purple-700 uppercase tracking-wider">College / Academic Unit</p>
                  <p class="font-bold text-purple-900 mt-0.5 text-xs sm:text-sm">{{ inspectingUser.college }}</p>
                </div>
              </div>

              <!-- Faculty / Staff Details -->
              <div v-if="inspectingUser.role === 'employee'" class="col-span-2 sm:col-span-4 p-3.5 rounded-xl bg-teal-50/80 border border-teal-200 grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <p class="text-[10px] font-bold text-teal-700 uppercase tracking-wider">Faculty / Staff Classification</p>
                  <p class="font-bold text-slate-900 mt-0.5 text-xs sm:text-sm">{{ inspectingUser.employee_type || 'BSU Employee' }}</p>
                </div>
                <div v-if="inspectingUser.college">
                  <p class="text-[10px] font-bold text-teal-700 uppercase tracking-wider">{{ inspectingUser.employee_type === 'Support / Administrative Staff' ? 'Assigned College / Facility' : 'College / Academic Unit' }}</p>
                  <p class="font-bold text-teal-900 mt-0.5 text-xs sm:text-sm">{{ inspectingUser.college }}</p>
                </div>
              </div>
            </div>

            <!-- Uploaded Document View -->
            <div>
              <div class="flex flex-col xs:flex-row items-start xs:items-center justify-between gap-2 mb-2">
                <!-- Dual Document Tabs -->
                <div class="flex items-center gap-1.5 p-1 bg-slate-100 rounded-xl">
                  <button
                    type="button"
                    @click="activeInspectTab = 'front'"
                    class="px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer"
                    :class="activeInspectTab === 'front' ? 'bg-white text-purple-700 shadow-xs' : 'text-slate-600 hover:text-slate-900'"
                  >
                    <span>1. Front ID Card</span>
                  </button>
                  <button
                    type="button"
                    @click="activeInspectTab = 'selfie'"
                    class="px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer"
                    :class="activeInspectTab === 'selfie' ? 'bg-white text-purple-700 shadow-xs' : 'text-slate-600 hover:text-slate-900'"
                  >
                    <span>2. Selfie with ID</span>
                  </button>
                </div>

                <button
                  type="button"
                  @click="openIdCardFullSize(inspectingUser.id, activeInspectTab)"
                  class="text-xs font-bold text-purple-600 hover:text-purple-700 flex items-center gap-1 cursor-pointer"
                >
                  <span>Open Full Size</span>
                  <svg class="h-3.5 w-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                  </svg>
                </button>
              </div>

              <!-- Document Preview Container -->
              <div class="rounded-2xl border-2 border-dashed border-slate-200 bg-slate-900/5 p-2 flex items-center justify-center min-h-[220px] max-h-[380px] overflow-hidden">
                <AuthImage
                  :key="inspectingUser.id + '-' + activeInspectTab"
                  :src="getIdCardUrl(inspectingUser.id, activeInspectTab)"
                  :alt="activeInspectTab === 'selfie' ? 'Selfie Holding ID' : 'Front Institutional ID'"
                  :fallback-src="idPlaceholderSvg"
                  class="max-h-[360px] w-auto max-w-full rounded-xl object-contain shadow-sm"
                />
              </div>
            </div>

            <!-- Modal Actions -->
            <div class="pt-4 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-end gap-3">
              <button 
                type="button"
                @click="closeInspectModal" 
                class="w-full sm:w-auto px-5 py-2.5 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50 text-xs font-bold transition-colors min-h-[44px] touch-manipulation cursor-pointer flex items-center justify-center"
              >
                Cancel
              </button>
              <button 
                type="button"
                :disabled="isActionLoading || inspectingUser.status === 'Rejected'"
                @click="openRejectModal(inspectingUser)" 
                class="w-full sm:w-auto px-5 py-2.5 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 text-xs font-black uppercase tracking-wider transition-colors disabled:opacity-50 flex items-center justify-center gap-1.5 cursor-pointer min-h-[44px] touch-manipulation"
              >
                <span>{{ inspectingUser.status === 'Rejected' ? 'Already Rejected' : 'Reject / Invalidate' }}</span>
              </button>
              <button 
                type="button"
                :disabled="isActionLoading || isUserVerified(inspectingUser)"
                @click="openApproveModal(inspectingUser)" 
                class="w-full sm:w-auto px-6 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-black uppercase tracking-wider shadow-sm transition-all disabled:opacity-50 flex items-center justify-center gap-2 cursor-pointer min-h-[44px] touch-manipulation"
              >
                <svg v-if="!isActionLoading" class="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M5 13l4 4L19 7" />
                </svg>
                <span>{{ isUserVerified(inspectingUser) ? 'Already Verified' : 'Approve & Verify Identity' }}</span>
              </button>
            </div>
          </div>
        </div>

        <!-- Confirmation Modal for Approve and Reject -->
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
          <div v-if="confirmModal.actionType === 'reject'" class="space-y-1.5 mt-2">
            <label class="block text-[10px] font-bold text-slate-500 uppercase tracking-wider">
              Rejection Reason (Optional)
            </label>
            <textarea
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
import { fetchUsers, verifyUser, rejectVerification } from '@/api/superadmin';

const route = useRoute();

const loading = ref(false);
const isActionLoading = ref(false);
const users = ref([]);
const searchQuery = ref('');
const debouncedSearchQuery = ref('');
const selectedRole = ref('');

const updateDebouncedSearch = debounce((val) => {
  debouncedSearchQuery.value = val;
}, 200);

watch(searchQuery, (val) => {
  queuePage.value = 1;
  updateDebouncedSearch(val);
});
watch(selectedRole, () => {
  queuePage.value = 1;
});

const queuePage = ref(1);
const queuePerPage = 25;
const totalQueuePages = computed(() => Math.max(1, Math.ceil(filteredPendingUsers.value.length / queuePerPage)));
const paginatedPendingUsers = computed(() => {
  const start = (queuePage.value - 1) * queuePerPage;
  return filteredPendingUsers.value.slice(start, start + queuePerPage);
});

const inspectingUser = ref(null);
const isInspectModalOpen = ref(false);

const activeInspectTab = ref('front'); // 'front' | 'selfie'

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

const isUserVerified = (u) => {
  if (!u) return false;
  return Number(u.is_verified) === 1;
};

const fetchPendingUsers = async () => {
  const start = Date.now();
  loading.value = true;
  try {
    const res = await fetchUsers({ per_page: 100 });
    const payload = res.data?.data || res.data;
    users.value = payload?.users || [];
  } catch (err) {
    console.error('Failed to fetch pending users queue:', err);
    toast.error('Failed to load verification queue.');
  } finally {
    const elapsed = Date.now() - start;
    if (elapsed < 600) {
      await new Promise(r => setTimeout(r, 600 - elapsed));
    }
    loading.value = false;
  }
};

const handleManualRefresh = async () => {
  await fetchPendingUsers();
  toast.success('Page refreshed');
};

const pendingUsers = computed(() => {
  return users.value.filter(u => u.status !== 'Rejected' && !isUserVerified(u));
});

const filteredPendingUsers = computed(() => {
  return pendingUsers.value.filter(u => {
    if (selectedRole.value && u.role !== selectedRole.value) {
      return false;
    }
    const q = debouncedSearchQuery.value.trim().toLowerCase();
    if (q) {
      const name = `${u.first_name || ''} ${u.last_name || ''}`.toLowerCase();
      const email = (u.email || '').toLowerCase();
      const idNum = (u.student_id_number || '').toLowerCase();
      return name.includes(q) || email.includes(q) || idNum.includes(q);
    }
    return true;
  });
});

const openInspectModal = (user) => {
  inspectingUser.value = user;
  isInspectModalOpen.value = true;
  document.body.style.overflow = 'hidden';
};

const closeInspectModal = () => {
  isInspectModalOpen.value = false;
  inspectingUser.value = null;
  document.body.style.overflow = '';
};

// Confirmation modal state
const confirmModal = reactive({
  isOpen: false,
  title: '',
  message: '',
  confirmText: 'Confirm',
  cancelText: 'Cancel',
  type: 'danger',
  isLoading: false,
  actionType: '', // 'approve', 'reject'
  targetUser: null,
  reason: 'Identity document could not be verified.'
});

const openApproveModal = (user) => {
  if (!user) return;
  confirmModal.title = 'Approve User Sign-Up';
  confirmModal.message = `Are you sure you want to approve and verify identity for ${user.first_name} ${user.last_name} (${user.email})?\nThis will grant them active requester privileges.`;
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
  confirmModal.title = 'Reject User Sign-Up';
  confirmModal.message = `Are you sure you want to reject identity verification for ${user.first_name} ${user.last_name} (${user.email})?\nThe account will be marked as Rejected.`;
  confirmModal.confirmText = 'Reject Verification';
  confirmModal.cancelText = 'Cancel';
  confirmModal.type = 'danger';
  confirmModal.isLoading = false;
  confirmModal.actionType = 'reject';
  confirmModal.targetUser = user;
  confirmModal.reason = 'Identity document could not be verified.';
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
  try {
    if (confirmModal.actionType === 'approve') {
      const res = await verifyUser(user.id);
      toast.success(res.data?.message || 'User identity verified and approved!');
      closeInspectModal();
      closeConfirmModal(true);
      await fetchPendingUsers();
    } else if (confirmModal.actionType === 'reject') {
      const res = await rejectVerification(
        user.id,
        confirmModal.reason || 'Identity document could not be verified.'
      );
      toast.info(res.data?.message || 'User verification has been rejected.');
      closeInspectModal();
      closeConfirmModal(true);
      await fetchPendingUsers();
    }
  } catch (err) {
    toast.error(err.response?.data?.message || 'Failed to complete action.');
  } finally {
    confirmModal.isLoading = false;
  }
};

const getRoleBadgeClass = (role) => {
  switch (role) {
    case 'superadmin':
      return 'bg-purple-100 text-purple-800 border-purple-300';
    case 'director':
      return 'bg-indigo-100 text-indigo-800 border-indigo-300';
    case 'admin':
      return 'bg-blue-100 text-blue-800 border-blue-300';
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

const getStudentAffiliationFullLabel = (studentType) => {
  const clean = (studentType || '').toLowerCase().trim();
  if (clean === 'rso') return 'Recognized Student Organization (RSO)';
  if (clean === 'ssg') return 'Supreme Student Government (SSG)';
  return 'Student Representative';
};

const syncFromRouteQuery = () => {
  const q = String(route.query.search || '').trim();
  if (q) {
    searchQuery.value = q;
    debouncedSearchQuery.value = q;

    if (users.value && users.value.length > 0) {
      const qLower = q.toLowerCase();
      const match = users.value.find(u => 
        (u.student_id_number && u.student_id_number.toLowerCase().includes(qLower)) ||
        `${u.first_name || ''} ${u.last_name || ''}`.toLowerCase().includes(qLower) ||
        (u.email && u.email.toLowerCase().includes(qLower))
      );
      if (match) {
        openInspectModal(match);
      }
    }
  }
};

watch(() => route.query.search, () => {
  syncFromRouteQuery();
});

onMounted(async () => {
  if (route.query.search) {
    searchQuery.value = String(route.query.search);
    debouncedSearchQuery.value = String(route.query.search);
  }
  await fetchPendingUsers();
  syncFromRouteQuery();
});

onBeforeUnmount(() => {
  document.body.style.overflow = '';
});
</script>
