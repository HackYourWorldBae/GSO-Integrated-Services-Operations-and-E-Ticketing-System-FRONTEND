<template>
        <!-- User Accounts Table / Responsive Card Stack -->
        <div data-tour="superadmin-users-table" class="rounded-3xl bg-white border border-slate-200 shadow-sm overflow-hidden p-4 sm:p-6">
          <!-- Loading State -->
          <div v-if="isLoading" class="py-16 flex flex-col items-center justify-center gap-3 text-slate-400">
            <svg class="animate-spin h-8 w-8 text-purple-500" fill="none" viewBox="0 0 24 24">
              <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
              <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
            </svg>
            <span class="text-sm font-bold">Loading user accounts...</span>
          </div>

          <!-- Error State -->
          <div v-else-if="fetchError" class="py-16 flex flex-col items-center justify-center gap-3 text-rose-500">
            <svg class="h-8 w-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <p class="text-sm font-bold">Failed to load users</p>
            <p class="text-xs text-slate-500">{{ fetchError }}</p>
            <button @click="fetchUsers" class="mt-2 px-4 py-2 rounded-xl bg-purple-600 text-white text-xs font-bold hover:bg-purple-700 transition-colors">Retry</button>
          </div>

          <!-- Desktop Table -->
          <div v-else class="hidden md:block overflow-x-auto">
            <table class="w-full text-left">
              <thead>
                <tr class="border-b border-slate-100 text-[10px] font-black text-slate-400 uppercase tracking-widest">
                  <th class="pb-3 px-3">User / Identity</th>
                  <th class="pb-3 px-3">Role</th>
                  <th class="pb-3 px-3">Unit</th>
                  <th class="pb-3 px-3">Verification</th>
                  <th class="pb-3 px-3">Status</th>
                  <th class="pb-3 px-3">Session</th>
                  <th class="pb-3 px-3 text-center">Requests</th>
                  <th class="pb-3 px-3">Joined</th>
                  <th class="pb-3 px-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-slate-50 text-xs">
                <tr v-for="user in users" :key="user.id" class="hover:bg-slate-50/70 transition-colors">
                  <!-- Name & Email -->
                  <td class="py-3 px-3">
                    <div class="flex items-center gap-3">
                      <AuthImage
                        v-if="user.avatar_path"
                        :src="getAvatarUrl(user.id)"
                        alt="Avatar"
                        class="w-8 h-8 rounded-xl object-cover border border-purple-200 shrink-0"
                      />
                      <div v-else class="w-8 h-8 rounded-xl bg-purple-50 text-purple-700 font-bold flex items-center justify-center shrink-0 border border-purple-100 text-xs">
                        {{ user.first_name ? user.first_name.charAt(0).toUpperCase() : 'U' }}
                      </div>
                      <div class="flex flex-col min-w-0">
                        <span class="font-bold text-slate-900 truncate">{{ user.first_name }} {{ user.last_name }}</span>
                        <span class="text-[11px] text-slate-500 truncate">{{ user.role === 'worker' ? (user.username || user.email ? '@' + (user.username || user.email) : 'No username') : (user.email || 'No email provided') }}</span>
                      </div>
                    </div>
                  </td>

                  <!-- Role -->
                  <td class="py-3 px-3 whitespace-nowrap">
                    <div class="flex items-center gap-1.5 flex-wrap">
                      <span class="px-2.5 py-0.5 rounded-md text-[10px] font-black uppercase tracking-wider border" :class="getRoleBadgeClass(user.role)">
                        {{ formatRole(user.role) }}
                      </span>
                      <span v-if="user.specialty" class="text-[10px] font-bold text-slate-500">
                        ({{ user.specialty }})
                      </span>
                    </div>
                  </td>

                  <!-- Unit -->
                  <td class="py-3 px-3 whitespace-nowrap">
                    <span v-if="user.unit_code" class="px-2.5 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider bg-slate-100 text-slate-700 border border-slate-200">
                      {{ user.unit_code }}
                    </span>
                    <span v-else class="text-xs text-slate-400">Global</span>
                  </td>

                  <!-- Verification Column -->
                  <td class="py-3 px-3 whitespace-nowrap">
                    <span 
                      v-if="user.status === 'Rejected'" 
                      class="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md text-[10px] font-black uppercase tracking-wider bg-rose-50 text-rose-700 border border-rose-200"
                    >
                      <svg class="h-3 w-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M6 18L18 6M6 6l12 12" />
                      </svg>
                      Rejected
                    </span>
                    <span 
                      v-else-if="isUserVerified(user)" 
                      class="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md text-[10px] font-black uppercase tracking-wider bg-emerald-50 text-emerald-700 border border-emerald-200"
                    >
                      <svg class="h-3 w-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M5 13l4 4L19 7" />
                      </svg>
                      Verified
                    </span>
                    <button
                      v-else-if="canViewId(user)"
                      @click="openInspectModal(user, 'documents')"
                      class="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md text-[10px] font-black uppercase tracking-wider bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-300 transition-colors cursor-pointer"
                      title="Inspect ID & verify credentials"
                    >
                      <span class="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse"></span>
                      Pending ID
                    </button>
                    <span
                      v-else
                      class="text-slate-400 text-xs px-2"
                    >
                      —
                    </span>
                  </td>

                  <!-- Status -->
                  <td class="py-3 px-3 whitespace-nowrap">
                    <div class="flex items-center gap-1.5">
                      <span class="px-2.5 py-0.5 rounded-md text-[10px] font-black uppercase tracking-wider border" :class="getStatusBadgeClass(user.status)">
                        {{ user.status || 'Active' }}
                      </span>
                      <span
                        v-if="user.is_inactive_candidate"
                        class="px-1.5 py-0.5 rounded text-[9px] font-bold uppercase bg-amber-100 text-amber-800 border border-amber-300"
                        title="Inactive: No service requests or login activity recorded for 6+ months"
                      >
                        Inactive
                      </span>
                      <span
                        v-if="isUserLocked(user)"
                        class="px-1.5 py-0.5 rounded text-[9px] font-bold uppercase bg-rose-100 text-rose-800 border border-rose-300 flex items-center gap-0.5"
                        title="Account temporarily locked due to failed login attempts"
                      >
                        <svg class="w-2.5 h-2.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                        </svg>
                        Locked
                      </span>
                    </div>
                  </td>

                  <!-- Live Session Tracking Column -->
                  <td class="py-3 px-3 whitespace-nowrap">
                    <!-- Active Now / Online -->
                    <span 
                      v-if="user.session_status === 'online'" 
                      class="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-emerald-50 text-emerald-700 border border-emerald-200"
                      title="User is currently authenticated and active in the system"
                    >
                      <span class="relative flex h-2 w-2">
                        <span class=" absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                        <span class="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
                      </span>
                      <span>Active</span>
                    </span>

                    <!-- Idle -->
                    <span 
                      v-else-if="user.session_status === 'idle'" 
                      class="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-bold tracking-wider bg-amber-50 text-amber-700 border border-amber-200"
                      :title="`Session idle: ${user.session_label}`"
                    >
                      <span class="w-1.5 h-1.5 rounded-full bg-amber-400"></span>
                      <span>Idle</span>
                    </span>

                    <!-- Recent Session -->
                    <span 
                      v-else-if="user.session_status === 'recent'" 
                      class="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-bold tracking-wider bg-slate-100 text-slate-600 border border-slate-200"
                      :title="`Recent session: ${user.session_label}`"
                    >
                      <span class="w-1.5 h-1.5 rounded-full bg-slate-400"></span>
                      <span>Recent</span>
                    </span>

                    <!-- Offline -->
                    <span 
                      v-else 
                      class="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-slate-50 text-slate-400 border border-slate-200/60"
                      :title="user.resolved_last_login_at ? `Last login: ${new Date(user.resolved_last_login_at).toLocaleString()}` : 'Never logged in'"
                    >
                      <span class="w-1.5 h-1.5 rounded-full bg-slate-300"></span>
                      <span>Offline</span>
                    </span>
                  </td>

                  <!-- Request Tracking Count -->
                  <td class="py-3 px-3 text-center">
                    <span 
                      class="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg text-xs font-bold transition-all"
                      :class="(user.request_count || 0) > 0 ? 'bg-purple-50 text-purple-700 border border-purple-200/60' : 'bg-slate-50 text-slate-400 border border-slate-200/40'"
                      :title="`${user.first_name || 'User'} has filed ${user.request_count || 0} service requests`"
                    >
                      {{ user.request_count || 0 }}
                    </span>
                  </td>

                  <!-- Joined Date -->
                  <td class="py-3 px-3 text-slate-500 whitespace-nowrap">
                    {{ user.created_at ? new Date(user.created_at).toLocaleDateString() : '—' }}
                  </td>

                  <!-- Action Buttons -->
                  <td class="py-3 px-3 text-right whitespace-nowrap">
                    <div class="flex items-center justify-end gap-1.5">
                      <!-- Unlock Button if Account is Locked -->
                      <button
                        v-if="isUserLocked(user) && !isCurrentUser(user)"
                        @click="openUnlockModal(user)"
                        class="px-2 py-1.5 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-700 font-bold text-xs transition-colors cursor-pointer border border-emerald-300 flex items-center gap-1 shadow-2xs"
                        title="Unlock User Account"
                      >
                        <svg class="h-3.5 w-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 11V7a4 4 0 118 0m-4 8v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2z" />
                        </svg>
                        <span>Unlock</span>
                      </button>

                      <!-- Full Info Button (changed from ID, available for all accounts) -->
                      <button
                        @click="openInspectModal(user, 'overview')"
                        class="px-2.5 py-1.5 rounded-lg bg-purple-50 hover:bg-purple-100 text-purple-700 font-bold text-xs transition-colors flex items-center gap-1.5 cursor-pointer border border-purple-200/60 shadow-2xs"
                        title="View complete user profile, institutional credentials, and activity"
                      >
                        <svg xmlns="http://www.w3.org/2000/svg" class="h-3.5 w-3.5 text-purple-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                        </svg>
                        <span>Full Info</span>
                      </button>

                      <!-- Edit Button (for non-student/employee editable accounts) -->
                      <button
                        v-if="!isRegisteredUser(user)"
                        @click="openEditModal(user)"
                        class="px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs transition-colors cursor-pointer border border-slate-200"
                        title="Edit Administrative Privileges"
                      >
                        Edit
                      </button>

                      <!-- Quick Account Status Toggle (Active <-> Suspended / Reactivate Archived) -->
                      <template v-if="!isCurrentUser(user)">
                        <button
                          v-if="user.status === 'Active'"
                          @click="openStatusModal(user, 'Suspended')"
                          class="px-2 py-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 font-bold text-xs transition-colors cursor-pointer border border-rose-200/60"
                          title="Suspend Account"
                        >
                          Suspend
                        </button>
                        <button
                          v-else-if="user.status === 'Suspended' || user.status === 'Archived'"
                          @click="openStatusModal(user, 'Active')"
                          class="px-2 py-1.5 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-800 font-bold text-xs transition-colors cursor-pointer border border-emerald-200/60"
                          title="Reactivate Account"
                        >
                          Reactivate
                        </button>
                        <button
                          v-else
                          @click="openStatusModal(user, 'Suspended')"
                          class="px-2 py-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 font-bold text-xs transition-colors cursor-pointer border border-rose-200/60"
                          title="Suspend Account"
                        >
                          Suspend
                        </button>

                        <!-- Strict Multistep Delete (Hidden by default, shown when option is enabled) -->
                        <button
                          v-if="showDeleteActions"
                          @click="openStrictDeleteModal(user)"
                          class="px-2 py-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 font-bold text-xs transition-colors cursor-pointer border border-rose-200"
                          title="Strict Multistep Permanent Deletion"
                        >
                          Delete
                        </button>
                      </template>
                      <span v-else class="px-2 py-1 text-[11px] font-bold text-slate-400 italic">
                        Current User
                      </span>
                    </div>
                  </td>
                </tr>

                <tr v-if="users.length === 0">
                  <td colspan="9" class="py-12 text-center text-slate-400 font-bold">
                    No user accounts found matching your filters.
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          <!-- Mobile Cards View -->
          <div v-if="!isLoading && !fetchError" class="md:hidden space-y-3">
            <div v-for="user in users" :key="'mob-' + user.id" class="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-3 shadow-2xs">
              <!-- Top Row: Role and Status Badges -->
              <div class="flex items-center justify-between gap-2 flex-wrap">
                <div class="flex items-center gap-1.5 flex-wrap">
                  <span class="px-2.5 py-0.5 rounded-md text-[10px] font-black uppercase tracking-wider border" :class="getRoleBadgeClass(user.role)">
                    {{ formatRole(user.role) }}
                  </span>
                  <span v-if="user.specialty" class="text-[10px] font-bold text-slate-500">
                    ({{ user.specialty }})
                  </span>
                </div>
                <div class="flex items-center gap-1.5 flex-wrap">
                  <span
                    v-if="user.session_status === 'online'"
                    class="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[9px] font-black uppercase tracking-wider bg-emerald-50 text-emerald-700 border border-emerald-200"
                  >
                    <span class="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
                    <span>Online</span>
                  </span>
                  <span
                    v-if="user.is_inactive_candidate"
                    class="px-1.5 py-0.5 rounded text-[9px] font-bold uppercase bg-amber-100 text-amber-800 border border-amber-300"
                  >
                    Inactive
                  </span>
                  <span
                    v-if="isUserLocked(user)"
                    class="px-1.5 py-0.5 rounded text-[9px] font-bold uppercase bg-rose-100 text-rose-800 border border-rose-300"
                  >
                    Locked
                  </span>
                  <span class="px-2.5 py-0.5 rounded-md text-[10px] font-black uppercase tracking-wider border" :class="getStatusBadgeClass(user.status)">
                    {{ user.status || 'Active' }}
                  </span>
                </div>
              </div>

              <!-- Middle: User Avatar & Info -->
              <div class="flex items-center gap-3">
                <AuthImage
                  v-if="user.avatar_path"
                  :src="getAvatarUrl(user.id)"
                  alt="Avatar"
                  class="w-10 h-10 rounded-xl object-cover border border-purple-200 shrink-0"
                />
                <div v-else class="w-10 h-10 rounded-xl bg-purple-50 text-purple-700 font-bold flex items-center justify-center shrink-0 border border-purple-100 text-xs">
                  {{ user.first_name ? user.first_name.charAt(0).toUpperCase() : 'U' }}
                </div>
                <div class="min-w-0 flex-1">
                  <h4 class="text-sm font-bold text-slate-900 leading-snug truncate">{{ user.first_name }} {{ user.last_name }}</h4>
                  <p class="text-xs text-slate-500 truncate mt-0.5">{{ user.role === 'worker' ? (user.username || user.email ? '@' + (user.username || user.email) : 'No username') : (user.email || 'No email provided') }}</p>
                  <p class="text-[11px] text-slate-400 mt-0.5">
                    Unit: <span class="font-semibold text-slate-700">{{ user.unit_code || 'Global' }}</span> • {{ user.request_count || 0 }} reqs
                  </p>
                </div>
              </div>

              <!-- Mobile Actions Area -->
              <div class="pt-2 border-t border-slate-200/80 flex items-center gap-2 flex-wrap">
                <!-- Full Info Button -->
                <button
                  type="button"
                  @click="openInspectModal(user, 'overview')"
                  class="flex-1 py-2 px-3 rounded-xl bg-purple-50 hover:bg-purple-100 text-purple-700 border border-purple-200 text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer min-h-[38px] touch-manipulation"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" class="h-3.5 w-3.5 text-purple-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                  </svg>
                  <span>Full Info</span>
                </button>

                <button
                  v-if="!isRegisteredUser(user)"
                  type="button"
                  @click="openEditModal(user)"
                  class="py-2 px-3 rounded-xl bg-white hover:bg-slate-100 text-slate-700 border border-slate-200 text-xs font-bold transition-colors cursor-pointer min-h-[38px] touch-manipulation"
                >
                  Edit
                </button>

                <button
                  v-if="isUserLocked(user) && !isCurrentUser(user)"
                  type="button"
                  @click="openUnlockModal(user)"
                  class="py-2 px-3 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-300 text-xs font-bold transition-colors flex items-center gap-1 cursor-pointer min-h-[38px] touch-manipulation"
                >
                  Unlock
                </button>

                <template v-if="!isCurrentUser(user)">
                  <button
                    v-if="user.status === 'Active'"
                    type="button"
                    @click="openStatusModal(user, 'Suspended')"
                    class="py-2 px-3 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 text-xs font-bold transition-colors min-h-[38px] touch-manipulation cursor-pointer"
                  >
                    Suspend
                  </button>
                  <button
                    v-else-if="user.status === 'Suspended' || user.status === 'Archived'"
                    type="button"
                    @click="openStatusModal(user, 'Active')"
                    class="py-2 px-3 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 text-xs font-bold transition-colors min-h-[38px] touch-manipulation cursor-pointer"
                  >
                    Reactivate
                  </button>

                  <button
                    v-if="showDeleteActions"
                    type="button"
                    @click="openStrictDeleteModal(user)"
                    class="py-2 px-3 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-black text-xs transition-colors ml-auto min-h-[38px] touch-manipulation cursor-pointer"
                  >
                    Delete
                  </button>
                </template>
                <span v-else class="text-[11px] font-bold text-slate-400 italic ml-auto py-2">
                  Current User
                </span>
              </div>
            </div>

            <div v-if="users.length === 0" class="py-8 text-center text-slate-400 font-bold text-xs bg-slate-50 rounded-2xl border border-dashed border-slate-200">
              No user accounts found matching your filters.
            </div>
          </div>

          <!-- Full Pagination Controls -->
          <div class="px-5 py-4 bg-slate-50/70 border-t border-slate-200 flex flex-col md:flex-row items-center justify-between gap-4 mt-4 -mx-4 -mb-4 sm:-mx-6 sm:-mb-6 rounded-b-3xl">
            <div class="flex flex-wrap items-center gap-3">
              <span class="text-xs text-slate-500 font-medium">
                Showing <strong class="text-slate-800">{{ paginationRange.start }}</strong> to
                <strong class="text-slate-800">{{ paginationRange.end }}</strong> of
                <strong class="text-slate-800">{{ pagination.total }}</strong> accounts
              </span>
              <div class="flex items-center gap-1.5 text-xs text-slate-500">
                <span class="font-medium">Per page:</span>
                <select
                  :value="pagination.per_page"
                  @change="$emit('update:per-page', Number($event.target.value))"
                  class="px-2.5 py-1 rounded-lg bg-white border border-slate-200 text-slate-700 text-xs font-semibold focus:outline-none focus:border-purple-500 cursor-pointer shadow-xs"
                >
                  <option :value="10">10</option>
                  <option :value="15">15</option>
                  <option :value="25">25</option>
                  <option :value="50">50</option>
                  <option :value="100">100</option>
                </select>
              </div>
            </div>

            <!-- Page Navigation Buttons -->
            <div class="flex items-center gap-1 flex-wrap justify-center">
              <button
                @click="changePage(1)"
                :disabled="pagination.page <= 1 || isLoading"
                class="p-2 rounded-xl border border-slate-200 bg-white text-slate-600 hover:bg-slate-100 disabled:opacity-40 disabled:cursor-not-allowed transition-all text-xs font-bold cursor-pointer"
                title="First page"
              >
                «
              </button>
              <button
                @click="changePage(pagination.page - 1)"
                :disabled="pagination.page <= 1 || isLoading"
                class="px-3 py-1.5 rounded-xl border border-slate-200 bg-white text-slate-600 hover:bg-slate-100 disabled:opacity-40 disabled:cursor-not-allowed transition-all text-xs font-bold flex items-center gap-1 cursor-pointer"
              >
                ‹ Prev
              </button>

              <template v-for="(p, idx) in displayedPages" :key="'page-' + idx">
                <span v-if="p === '...'" class="px-2 text-slate-400 font-bold text-xs">...</span>
                <button
                  v-else
                  @click="changePage(p)"
                  :disabled="isLoading"
                  :class="[
                    'w-8 h-8 rounded-xl text-xs font-black transition-all cursor-pointer',
                    pagination.page === p
                      ? 'bg-purple-600 text-white shadow-xs'
                      : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-100'
                  ]"
                >
                  {{ p }}
                </button>
              </template>

              <button
                @click="changePage(pagination.page + 1)"
                :disabled="pagination.page >= pagination.total_pages || isLoading"
                class="px-3 py-1.5 rounded-xl border border-slate-200 bg-white text-slate-600 hover:bg-slate-100 disabled:opacity-40 disabled:cursor-not-allowed transition-all text-xs font-bold flex items-center gap-1 cursor-pointer"
              >
                Next ›
              </button>
              <button
                @click="changePage(pagination.total_pages)"
                :disabled="pagination.page >= pagination.total_pages || isLoading"
                class="p-2 rounded-xl border border-slate-200 bg-white text-slate-600 hover:bg-slate-100 disabled:opacity-40 disabled:cursor-not-allowed transition-all text-xs font-bold cursor-pointer"
                title="Last page"
              >
                »
              </button>
            </div>
          </div>
        </div>
</template>

<script setup>
defineProps({
  users: { type: Array, default: () => [] },
  isLoading: Boolean,
  fetchError: { type: String, default: '' },
  pagination: { type: Object, required: true },
  paginationRange: { type: Object, required: true },
  displayedPages: { type: Array, default: () => [] },
  showDeleteActions: Boolean,
  canViewId: { type: Function, required: true },
  changePage: { type: Function, required: true },
  fetchUsers: { type: Function, required: true },
  formatRole: { type: Function, required: true },
  getAvatarUrl: { type: Function, required: true },
  getRoleBadgeClass: { type: Function, required: true },
  getStatusBadgeClass: { type: Function, required: true },
  handlePerPageChange: { type: Function, required: true },
  isCurrentUser: { type: Function, required: true },
  isRegisteredUser: { type: Function, required: true },
  isUserLocked: { type: Function, required: true },
  isUserVerified: { type: Function, required: true },
  openEditModal: { type: Function, required: true },
  openInspectModal: { type: Function, required: true },
  openStatusModal: { type: Function, required: true },
  openStrictDeleteModal: { type: Function, required: true },
  openUnlockModal: { type: Function, required: true },
});

defineEmits(['update:per-page']);
</script>
