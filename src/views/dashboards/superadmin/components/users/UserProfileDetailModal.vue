<template>
      <!-- User Profile & Full Info Modal -->
      <div 
        v-if="isInspectModalOpen && inspectingUser" 
        class="fixed inset-0 z-[160] bg-slate-950/75 flex items-center justify-center p-4 pointer-events-auto overflow-y-auto"
        @click.self="$emit('close')"
      >
        <div 
          class="bg-white rounded-3xl max-w-2xl w-full p-6 sm:p-7 shadow-2xl space-y-4 border border-slate-200 animate-scale-up max-h-[calc(100dvh-2rem)] sm:max-h-[90vh] overflow-y-auto custom-scrollbar pointer-events-auto my-auto"
          @click.stop
        >
          <!-- Modal Header: User Identity & Close -->
          <div class="flex items-start justify-between gap-3 pb-3 border-b border-slate-100">
            <div class="flex items-center gap-3 min-w-0">
              <div class="relative shrink-0">
                <AuthImage
                  v-if="inspectingUser.avatar_path"
                  :src="getAvatarUrl(inspectingUser.id)"
                  alt="Avatar"
                  class="w-12 h-12 rounded-2xl object-cover border border-purple-200 shadow-2xs"
                />
                <div v-else class="w-12 h-12 rounded-2xl bg-purple-50 text-purple-700 font-extrabold flex items-center justify-center border border-purple-100 text-lg shadow-2xs">
                  {{ inspectingUser.first_name ? inspectingUser.first_name.charAt(0).toUpperCase() : 'U' }}
                </div>
                <span 
                  class="absolute -bottom-0.5 -right-0.5 w-3.5 h-3.5 rounded-full border-2 border-white"
                  :class="inspectingUser.session_status === 'online' ? 'bg-emerald-500' : 'bg-slate-300'"
                  :title="inspectingUser.session_status === 'online' ? 'Online' : 'Offline'"
                ></span>
              </div>
              <div class="min-w-0 flex-1">
                <div class="flex items-center gap-2 flex-wrap">
                  <h3 class="text-base sm:text-lg font-black text-slate-900 tracking-tight truncate">
                    {{ [inspectingUser.first_name, inspectingUser.middle_name, inspectingUser.last_name, inspectingUser.name_extension].filter(Boolean).join(' ') || (inspectingUser.first_name + ' ' + inspectingUser.last_name) }}
                  </h3>
                  <span class="px-2 py-0.5 rounded-md text-[10px] font-black uppercase tracking-wider border" :class="getRoleBadgeClass(inspectingUser.role)">
                    {{ formatRole(inspectingUser.role) }}
                  </span>
                  <span class="px-2 py-0.5 rounded-md text-[10px] font-black uppercase tracking-wider border" :class="getStatusBadgeClass(inspectingUser.status)">
                    {{ inspectingUser.status || 'Active' }}
                  </span>
                  <span 
                    v-if="isUserLocked(inspectingUser)"
                    class="px-2 py-0.5 rounded-md text-[10px] font-black uppercase tracking-wider bg-rose-100 text-rose-800 border border-rose-300"
                  >
                    Locked
                  </span>
                </div>
                <p class="text-xs text-slate-500 truncate mt-0.5 font-medium">
                  {{ inspectingUser.email || (inspectingUser.username ? '@' + inspectingUser.username : 'No email provided') }}
                </p>
              </div>
            </div>
            <button 
              type="button"
              @click="$emit('close')" 
              class="p-2 rounded-xl text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors cursor-pointer shrink-0"
              title="Close modal"
            >
              <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          <!-- Segmented Navigation Tabs -->
          <div class="flex items-center gap-2 border-b border-slate-100 pb-3 overflow-x-auto custom-scrollbar">
            <button
              type="button"
              @click="$emit('update:activeInspectMainTab', 'overview')"
              class="flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer shrink-0"
              :class="activeInspectMainTab === 'overview' ? 'bg-purple-600 text-white shadow-xs' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'"
            >
              <svg xmlns="http://www.w3.org/2000/svg" class="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
              </svg>
              <span>Profile &amp; Account</span>
            </button>

            <button
              v-if="canViewId(inspectingUser)"
              type="button"
              @click="$emit('update:activeInspectMainTab', 'documents')"
              class="flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer relative shrink-0"
              :class="activeInspectMainTab === 'documents' ? 'bg-purple-600 text-white shadow-xs' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'"
            >
              <svg xmlns="http://www.w3.org/2000/svg" class="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
              <span>ID Documents</span>
              <span 
                v-if="!isUserVerified(inspectingUser) && inspectingUser.status !== 'Rejected'"
                class="px-1.5 py-0.2 rounded-full text-[9px] font-black uppercase tracking-wider"
                :class="activeInspectMainTab === 'documents' ? 'bg-amber-300 text-amber-950' : 'bg-amber-100 text-amber-800'"
              >
                Pending
              </span>
            </button>

            <button
              type="button"
              @click="$emit('update:activeInspectMainTab', 'activity')"
              class="flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer shrink-0"
              :class="activeInspectMainTab === 'activity' ? 'bg-purple-600 text-white shadow-xs' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'"
            >
              <svg xmlns="http://www.w3.org/2000/svg" class="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <span>Recent Activity</span>
            </button>
          </div>

          <!-- TAB 1: Profile & Account Overview -->
          <div v-if="activeInspectMainTab === 'overview'" class="space-y-3.5">
            <!-- Account Locked Banner (with direct unlock action) -->
            <div v-if="isUserLocked(inspectingUser)" class="p-3.5 rounded-2xl bg-rose-50 border border-rose-200 flex items-center justify-between gap-3 text-xs">
              <div class="flex items-center gap-2.5 text-rose-800">
                <span class="text-base">🔒</span>
                <div>
                  <p class="font-bold">Account Temporarily Locked</p>
                  <p class="text-[11px] text-rose-600">Locked due to 5 consecutive failed login attempts.</p>
                </div>
              </div>
              <button
                type="button"
                @click="openUnlockModal(inspectingUser)"
                class="px-3 py-1.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs shadow-xs transition-colors cursor-pointer shrink-0"
              >
                Unlock Now
              </button>
            </div>

            <!-- Pending Verification Alert Banner (prompting to review documents) -->
            <div 
              v-if="canViewId(inspectingUser) && !isUserVerified(inspectingUser) && inspectingUser.status !== 'Rejected'" 
              class="p-3 rounded-2xl bg-amber-50 border border-amber-200 flex items-center justify-between gap-3 text-xs"
            >
              <div class="flex items-center gap-2 text-amber-800 min-w-0">
                <span class="w-2 h-2 rounded-full bg-amber-500 animate-pulse shrink-0"></span>
                <span class="font-bold">Verification Pending:</span>
                <span class="text-amber-700 truncate">Identity credentials await approval.</span>
              </div>
              <button
                type="button"
                @click="$emit('update:activeInspectMainTab', 'documents')"
                class="text-xs font-bold text-amber-900 underline hover:no-underline shrink-0 cursor-pointer"
              >
                Review Documents →
              </button>
            </div>

            <!-- Card 1: Institutional & Academic Identity -->
            <div class="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-3">
              <div class="flex items-center justify-between">
                <div class="flex items-center gap-1.5 text-slate-800 font-bold text-xs uppercase tracking-wider">
                  <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4 text-purple-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                  </svg>
                  <span>Institutional Affiliation</span>
                </div>
                <span v-if="!canViewId(inspectingUser)" class="text-[10px] font-bold text-purple-700 bg-purple-50 px-2 py-0.5 rounded-md border border-purple-200">
                  Provisioned Account
                </span>
              </div>

              <div class="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs">
                <div>
                  <span class="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">ID / Student No.</span>
                  <span class="font-bold font-mono text-emerald-700 mt-0.5 block truncate">
                    {{ inspectingUser.student_id_number || 'N/A' }}
                  </span>
                </div>
                <div>
                  <span class="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Classification</span>
                  <span class="font-bold text-slate-800 mt-0.5 block truncate">
                    {{ getStudentTypeLabel(inspectingUser.student_type) || inspectingUser.employee_type || 'General Account' }}
                  </span>
                </div>
                <div>
                  <span class="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">College / Department</span>
                  <span class="font-bold text-slate-800 mt-0.5 block truncate" :title="inspectingUser.college || inspectingUser.department || inspectingUser.organization_name">
                    {{ inspectingUser.college || inspectingUser.department || inspectingUser.organization_name || 'N/A' }}
                  </span>
                </div>
                <div>
                  <span class="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Assigned Unit</span>
                  <span class="font-bold text-slate-800 mt-0.5 block truncate">
                    {{ inspectingUser.unit_name || inspectingUser.unit_code || 'Global (Campus-Wide)' }}
                  </span>
                </div>
                <div v-if="inspectingUser.specialty">
                  <span class="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Trade / Specialty</span>
                  <span class="font-bold text-amber-700 mt-0.5 block truncate">
                    {{ inspectingUser.specialty }}
                  </span>
                </div>
                <div>
                  <span class="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Verification</span>
                  <span 
                    class="font-bold mt-0.5 block" 
                    :class="inspectingUser.status === 'Rejected' ? 'text-rose-600' : (isUserVerified(inspectingUser) ? 'text-emerald-700' : 'text-amber-600')"
                  >
                    {{ inspectingUser.status === 'Rejected' ? 'Rejected' : (isUserVerified(inspectingUser) ? 'Verified' : 'Pending ID') }}
                  </span>
                </div>
              </div>
            </div>

            <!-- Card 2: Contact, Activity & Account Health -->
            <div class="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-3">
              <div class="flex items-center gap-1.5 text-slate-800 font-bold text-xs uppercase tracking-wider">
                <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4 text-purple-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <span>Contact & Account Health</span>
              </div>

              <div class="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs">
                <div class="col-span-2 sm:col-span-1">
                  <span class="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Email Address</span>
                  <a 
                    v-if="inspectingUser.email"
                    :href="`mailto:${inspectingUser.email}`"
                    class="font-medium text-purple-700 hover:text-purple-900 hover:underline mt-0.5 block truncate"
                    :title="inspectingUser.email"
                  >
                    {{ inspectingUser.email }}
                  </a>
                  <span v-else class="text-slate-400 mt-0.5 block">None</span>
                </div>
                <div>
                  <span class="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Contact Phone</span>
                  <a
                    v-if="inspectingUser.contact_number && inspectingUser.contact_number !== 'N/A'"
                    :href="`tel:${inspectingUser.contact_number}`"
                    class="inline-flex items-center gap-1 mt-0.5 font-bold font-mono text-emerald-700 hover:text-emerald-800 hover:underline"
                  >
                    <span>📞</span>
                    <span>{{ inspectingUser.contact_number }}</span>
                  </a>
                  <span v-else class="text-slate-400 mt-0.5 block">N/A</span>
                </div>
                <div>
                  <span class="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Service Requests</span>
                  <span class="font-bold text-indigo-700 mt-0.5 block">
                    {{ inspectingUser.request_count || 0 }} filed
                  </span>
                </div>
                <div>
                  <span class="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Member Since</span>
                  <span class="font-medium text-slate-700 mt-0.5 block">
                    {{ inspectingUser.created_at ? new Date(inspectingUser.created_at).toLocaleDateString() : '—' }}
                  </span>
                </div>
                <div class="col-span-2">
                  <span class="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Session Activity</span>
                  <span class="font-medium text-slate-700 mt-0.5 block">
                    {{ inspectingUser.session_status === 'online' ? 'Active Now (Online)' : (inspectingUser.resolved_last_login_at ? formatRelativeDate(inspectingUser.resolved_last_login_at) : 'Never logged in') }}
                  </span>
                </div>
              </div>
            </div>

            <!-- Card 3 (for provisioned accounts): System Status Notice -->
            <div v-if="!canViewId(inspectingUser)" class="p-3.5 rounded-2xl bg-purple-50/70 border border-purple-200/80 flex items-center gap-3 text-xs text-purple-950">
              <div class="w-8 h-8 rounded-xl bg-purple-100 text-purple-700 flex items-center justify-center shrink-0">
                <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                </svg>
              </div>
              <p class="text-[11px] text-purple-900/90 leading-relaxed">
                Directly provisioned internal account. Institutional ID verification is exempt.
              </p>
            </div>
          </div>

          <!-- TAB 2: Identity Documents & Verification Inspection -->
          <div v-else-if="activeInspectMainTab === 'documents' && canViewId(inspectingUser)" class="space-y-3.5">
            <!-- Document Switcher Bar -->
            <div class="flex flex-col xs:flex-row items-start xs:items-center justify-between gap-2 p-2 bg-slate-50 rounded-2xl border border-slate-200/80">
              <div class="flex items-center gap-1.5 p-1 bg-white rounded-xl border border-slate-200">
                <button
                  type="button"
                  @click="$emit('update:activeInspectDocTab', 'front')"
                  class="px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer"
                  :class="activeInspectDocTab === 'front' ? 'bg-purple-600 text-white shadow-xs' : 'text-slate-600 hover:text-slate-900'"
                >
                  <span>1. Front ID Card</span>
                </button>
                <button
                  type="button"
                  @click="$emit('update:activeInspectDocTab', 'selfie')"
                  class="px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer"
                  :class="activeInspectDocTab === 'selfie' ? 'bg-purple-600 text-white shadow-xs' : 'text-slate-600 hover:text-slate-900'"
                >
                  <span>2. Selfie with ID</span>
                </button>
              </div>

              <button
                type="button"
                @click="openIdCardFullSize(inspectingUser.id, activeInspectDocTab)"
                class="text-xs font-bold text-purple-700 hover:text-purple-900 hover:underline inline-flex items-center gap-1 px-2 py-1 cursor-pointer"
              >
                <span>Open Full Resolution</span>
                <svg class="h-3.5 w-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                </svg>
              </button>
            </div>

            <!-- Document Image Box -->
            <div class="rounded-2xl border border-slate-800 bg-slate-950 overflow-hidden flex items-center justify-center p-2 min-h-[200px] max-h-[300px]">
              <AuthImage
                :key="inspectingUser.id + '-' + activeInspectDocTab"
                :src="getIdCardUrl(inspectingUser.id, activeInspectDocTab)"
                :alt="activeInspectDocTab === 'selfie' ? 'Selfie Holding ID' : 'Institutional ID Card'"
                class="max-h-[285px] w-full object-contain rounded-xl"
                @error="($event && $event.target) ? ($event.target.style.display='none', $event.target.nextElementSibling && ($event.target.nextElementSibling.style.display='block')) : null"
              />
              <div style="display:none" class="text-slate-400 text-xs text-center py-8">
                <svg class="h-8 w-8 text-slate-500 mx-auto mb-1.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
                Document image not found or failed to load.
              </div>
            </div>

            <!-- Checklist & Details Match Banner -->
            <div class="p-3 rounded-2xl bg-slate-50 border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
              <div class="flex items-center gap-2 text-slate-700 flex-wrap">
                <span class="font-bold text-slate-900">Registered ID:</span>
                <span class="font-mono font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                  {{ inspectingUser.student_id_number || 'N/A' }}
                </span>
                <span class="text-slate-400">•</span>
                <span class="font-bold text-slate-900">Name:</span>
                <span class="text-slate-700">{{ inspectingUser.first_name }} {{ inspectingUser.last_name }}</span>
              </div>
              <span class="text-[11px] text-slate-500 italic">
                Confirm ID photo and name match before approval.
              </span>
            </div>
          </div>

          <!-- TAB 3: Recent Security & Lifecycle Activity -->
          <div v-else-if="activeInspectMainTab === 'activity'" class="space-y-3">
            <div v-if="isLoadingActivity" class="py-10 text-center text-xs font-bold text-slate-400">
              Loading recent account activity...
            </div>
            <div v-else-if="activityLogs.length === 0" class="py-10 text-center bg-slate-50 rounded-2xl border border-slate-200">
              <p class="text-xs font-bold text-slate-600">No recent activity recorded for this account.</p>
            </div>
            <ul v-else class="divide-y divide-slate-100 border border-slate-200 rounded-2xl overflow-hidden max-h-[340px] overflow-y-auto custom-scrollbar">
              <li
                v-for="ev in activityLogs"
                :key="ev.id"
                class="p-3.5 bg-white hover:bg-slate-50/70 flex items-start justify-between gap-3 text-xs"
              >
                <div class="min-w-0 space-y-0.5">
                  <div class="flex items-center gap-2 flex-wrap">
                    <span class="font-bold text-slate-900">{{ formatEventTitle(ev.event_type) }}</span>
                    <span
                      class="px-1.5 py-0.5 rounded text-[9px] font-black uppercase tracking-wider border"
                      :class="ev.severity === 'critical' ? 'bg-rose-50 text-rose-700 border-rose-200' : ev.severity === 'warning' ? 'bg-amber-50 text-amber-800 border-amber-200' : 'bg-slate-100 text-slate-600 border-slate-200'"
                    >
                      {{ ev.severity }}
                    </span>
                  </div>
                  <p class="text-[11px] text-slate-600 leading-snug">{{ ev.details }}</p>
                  <p class="text-[10px] text-slate-400 font-medium">
                    {{ ev.device_summary || 'Unknown device' }}
                    <span v-if="ev.ip_address"> · <span class="font-mono">{{ ev.ip_address }}</span></span>
                  </p>
                </div>
                <span class="text-[10px] text-slate-400 font-semibold whitespace-nowrap shrink-0">
                  {{ formatRelativeDate(ev.created_at) }}
                </span>
              </li>
            </ul>
          </div>

          <!-- Modal Footer: Contextual Actions & Verification Controls -->
          <div class="pt-3 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-3">
            <!-- Left Side: Contextual Edit Button -->
            <div class="w-full sm:w-auto flex items-center gap-2">
              <button
                v-if="!isRegisteredUser(inspectingUser)"
                type="button"
                @click="$emit('close'); openEditModal(inspectingUser)"
                class="w-full sm:w-auto px-4 py-2 rounded-xl bg-purple-50 hover:bg-purple-100 text-purple-700 border border-purple-200 text-xs font-bold transition-colors cursor-pointer"
              >
                Edit Account
              </button>
            </div>

            <!-- Right Side: Close and Verification Actions -->
            <div class="w-full sm:w-auto flex items-center justify-end gap-2.5">
              <button 
                type="button"
                @click="$emit('close')" 
                class="w-full sm:w-auto px-5 py-2 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50 text-xs font-bold transition-colors cursor-pointer"
              >
                Close
              </button>

              <!-- Quick Link from Overview to ID Documents (if unverified) -->
              <button
                v-if="canViewId(inspectingUser) && activeInspectMainTab === 'overview' && !isUserVerified(inspectingUser) && inspectingUser.status !== 'Rejected'"
                type="button"
                @click="$emit('update:activeInspectMainTab', 'documents')"
                class="w-full sm:w-auto px-4 py-2 rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-300 text-xs font-bold transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <span>Review ID Documents ›</span>
              </button>

              <!-- Verification Approval / Rejection Controls (when viewing documents) -->
              <template v-if="canViewId(inspectingUser) && activeInspectMainTab === 'documents'">
                <button 
                  type="button"
                  :disabled="isActionLoading || inspectingUser.status === 'Rejected'"
                  @click="openRejectModal(inspectingUser)" 
                  class="w-full sm:w-auto px-4 py-2 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 text-xs font-bold transition-colors disabled:opacity-50 flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <span>{{ inspectingUser.status === 'Rejected' ? 'Already Rejected' : 'Reject Sign-Up' }}</span>
                </button>
                <button 
                  type="button"
                  :disabled="isActionLoading || isUserVerified(inspectingUser)"
                  @click="openApproveModal(inspectingUser)" 
                  class="w-full sm:w-auto px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-xs transition-all disabled:opacity-50 flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <svg v-if="!isActionLoading" class="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M5 13l4 4L19 7" />
                  </svg>
                  <span>{{ isUserVerified(inspectingUser) ? 'Verified' : 'Approve & Verify' }}</span>
                </button>
              </template>
            </div>
          </div>
        </div>
      </div>

</template>

<script setup>
import { ref, watch } from 'vue';
import AuthImage from '@/components/common/AuthImage.vue';
import { fetchAccountActivityLogs } from '@/api/superadmin';

const props = defineProps({
  isInspectModalOpen: Boolean,
  inspectingUser: { type: Object, default: null },
  activeInspectMainTab: { type: String, default: 'overview' },
  activeInspectDocTab: { type: String, default: 'front' },
  isActionLoading: Boolean,
  canViewId: { type: Function, required: true },
  formatRelativeDate: { type: Function, required: true },
  formatRole: { type: Function, required: true },
  getAvatarUrl: { type: Function, required: true },
  getIdCardUrl: { type: Function, required: true },
  getRoleBadgeClass: { type: Function, required: true },
  getStatusBadgeClass: { type: Function, required: true },
  getStudentTypeLabel: { type: Function, required: true },
  isRegisteredUser: { type: Function, required: true },
  isUserLocked: { type: Function, required: true },
  isUserVerified: { type: Function, required: true },
  openApproveModal: { type: Function, required: true },
  openEditModal: { type: Function, required: true },
  openIdCardFullSize: { type: Function, required: true },
  openRejectModal: { type: Function, required: true },
  openUnlockModal: { type: Function, required: true },
});

defineEmits(['close', 'update:activeInspectMainTab', 'update:activeInspectDocTab']);

const activityLogs = ref([]);
const isLoadingActivity = ref(false);
let loadedForUserId = null;

const loadUserActivity = async () => {
  const uid = props.inspectingUser?.id;
  if (!uid || loadedForUserId === uid) return;
  isLoadingActivity.value = true;
  try {
    const res = await fetchAccountActivityLogs({ target_user_id: uid, limit: 15 });
    const payload = res.data?.data || res.data || {};
    activityLogs.value = payload.logs || [];
    loadedForUserId = uid;
  } catch {
    activityLogs.value = [];
  } finally {
    isLoadingActivity.value = false;
  }
};

watch(
  () => [props.isInspectModalOpen, props.activeInspectMainTab, props.inspectingUser?.id],
  ([open, tab, uid]) => {
    if (!open) {
      loadedForUserId = null;
      activityLogs.value = [];
      return;
    }
    if (uid !== loadedForUserId) {
      loadedForUserId = null;
      activityLogs.value = [];
    }
    if (tab === 'activity') {
      loadUserActivity();
    }
  }
);

const formatEventTitle = (eventType) => {
  const map = {
    AUTH_LOGIN_SUCCESS: 'Successful Sign-In',
    AUTH_LOGIN_FAILED: 'Failed Sign-In',
    AUTH_LOCKOUT: 'Account Locked',
    AUTH_UNLOCK: 'Account Unlocked',
    ACCOUNT_VERIFIED: 'Identity Verified',
    ACCOUNT_VERIFICATION_REJECTED: 'Verification Rejected',
    ACCOUNT_STATUS_CHANGED: 'Status Changed',
    ACCOUNT_UPDATED: 'Account Updated',
    ACCOUNT_PROFILE_UPDATED: 'Profile Updated',
    ACCOUNT_PASSWORD_CHANGED: 'Password Changed',
  };
  return map[eventType] || String(eventType || 'Event').replace(/_/g, ' ');
};
</script>
