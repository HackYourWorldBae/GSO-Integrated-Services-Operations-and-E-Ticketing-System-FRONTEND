<template>
  <!-- User Accounts Table / Responsive Card Stack (6 scannable columns) -->
  <div data-tour="superadmin-users-table" class="rounded-3xl bg-white border border-slate-200 shadow-sm overflow-visible p-4 sm:p-6">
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
      <button @click="fetchUsers" class="mt-2 px-4 py-2 rounded-xl bg-purple-600 text-white text-xs font-bold hover:bg-purple-700 transition-colors cursor-pointer">Retry</button>
    </div>

    <!-- Desktop Table (6 Scannable Columns) -->
    <div v-else class="hidden md:block overflow-x-auto">
      <table class="w-full text-left">
        <thead>
          <tr class="border-b border-slate-100 text-[10px] font-black text-slate-400 uppercase tracking-widest">
            <th class="pb-3 px-3">User</th>
            <th class="pb-3 px-3">Role &amp; Unit</th>
            <th class="pb-3 px-3">Status</th>
            <th class="pb-3 px-3">Activity</th>
            <th class="pb-3 px-3">Joined</th>
            <th class="pb-3 px-3 text-right">Actions</th>
          </tr>
        </thead>
        <tbody class="divide-y divide-slate-50 text-xs">
          <tr v-for="user in users" :key="user.id" class="hover:bg-slate-50/70 transition-colors">
            <!-- 1. User (Avatar + presence dot + Name + Email/@username) -->
            <td class="py-3.5 px-3">
              <div class="flex items-center gap-3 min-w-0">
                <div class="relative shrink-0">
                  <AuthImage
                    v-if="user.avatar_path"
                    :src="getAvatarUrl(user.id)"
                    alt="Avatar"
                    class="w-9 h-9 rounded-xl object-cover border border-purple-200"
                  />
                  <div v-else class="w-9 h-9 rounded-xl bg-purple-50 text-purple-700 font-bold flex items-center justify-center border border-purple-100 text-xs">
                    {{ user.first_name ? user.first_name.charAt(0).toUpperCase() : 'U' }}
                  </div>
                  <span
                    class="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full border-2 border-white"
                    :class="user.session_status === 'online' ? 'bg-emerald-500' : user.session_status === 'idle' ? 'bg-amber-400' : 'bg-slate-300'"
                    :title="user.session_status === 'online' ? 'Online now' : user.session_status === 'idle' ? 'Idle' : 'Offline'"
                  ></span>
                </div>
                <div class="flex flex-col min-w-0">
                  <span class="font-bold text-slate-900 truncate">{{ user.first_name }} {{ user.last_name }}</span>
                  <span class="text-[11px] text-slate-500 truncate">
                    {{ user.role === 'worker' ? (user.username || user.email ? '@' + (user.username || user.email) : 'No username') : (user.email || 'No email provided') }}
                  </span>
                </div>
              </div>
            </td>

            <!-- 2. Role & Unit -->
            <td class="py-3.5 px-3 whitespace-nowrap">
              <div class="flex flex-col gap-1 items-start">
                <div class="flex items-center gap-1.5">
                  <span class="px-2 py-0.5 rounded-md text-[10px] font-black uppercase tracking-wider border" :class="getRoleBadgeClass(user.role)">
                    {{ formatRole(user.role) }}
                  </span>
                  <span v-if="user.unit_code" class="px-2 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider bg-slate-100 text-slate-700 border border-slate-200">
                    {{ user.unit_code }}
                  </span>
                </div>
                <span v-if="user.specialty" class="text-[10px] font-semibold text-slate-500 truncate max-w-[180px]">
                  {{ user.specialty }}
                </span>
              </div>
            </td>

            <!-- 3. Unified Account Status + contextual sub-badges -->
            <td class="py-3.5 px-3 whitespace-nowrap">
              <div class="flex items-center gap-1.5 flex-wrap">
                <span class="px-2.5 py-0.5 rounded-md text-[10px] font-black uppercase tracking-wider border" :class="getStatusBadgeClass(user.status)">
                  {{ user.status || 'Active' }}
                </span>

                <button
                  v-if="canViewId(user) && !isUserVerified(user) && user.status !== 'Rejected'"
                  type="button"
                  @click="openInspectModal(user, 'documents')"
                  class="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-black uppercase tracking-wider bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-300 transition-colors cursor-pointer"
                  title="Inspect ID & verify identity"
                >
                  <span class="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse"></span>
                  Unverified ID
                </button>

                <span
                  v-if="isUserLocked(user)"
                  class="px-2 py-0.5 rounded-md text-[10px] font-black uppercase tracking-wider bg-rose-100 text-rose-800 border border-rose-300 inline-flex items-center gap-1"
                  title="Locked after 5 failed login attempts"
                >
                  <svg class="w-2.5 h-2.5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                  </svg>
                  Locked
                </span>

                <span
                  v-if="user.is_inactive_candidate"
                  class="px-2 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider bg-amber-50 text-amber-800 border border-amber-200"
                  title="No requests or logins recorded in 6+ months"
                >
                  Inactive 6+ mo
                </span>
              </div>
            </td>

            <!-- 4. Activity (Presence / Last login + request count) -->
            <td class="py-3.5 px-3 whitespace-nowrap">
              <div class="flex flex-col">
                <span
                  class="text-xs font-semibold"
                  :class="user.session_status === 'online' ? 'text-emerald-700' : user.session_status === 'idle' ? 'text-amber-700' : 'text-slate-600'"
                >
                  {{ formatActivityLabel(user) }}
                </span>
                <span class="text-[11px] text-slate-400 font-medium">
                  {{ user.request_count || 0 }} {{ (user.request_count || 0) === 1 ? 'request' : 'requests' }}
                </span>
              </div>
            </td>

            <!-- 5. Joined Date -->
            <td class="py-3.5 px-3 text-slate-500 whitespace-nowrap font-medium">
              {{ user.created_at ? new Date(user.created_at).toLocaleDateString() : '—' }}
            </td>

            <!-- 6. Actions (Primary View + ⋯ Action Menu) -->
            <td class="py-3.5 px-3 text-right whitespace-nowrap">
              <div class="inline-flex items-center justify-end gap-1.5 relative">
                <button
                  type="button"
                  @click="openInspectModal(user, 'overview')"
                  class="px-3 py-1.5 rounded-lg bg-purple-50 hover:bg-purple-100 text-purple-700 font-bold text-xs transition-colors flex items-center gap-1 cursor-pointer border border-purple-200/70 min-h-[34px]"
                  title="View profile, documents, and activity"
                >
                  <span>View</span>
                </button>

                <button
                  type="button"
                  :data-menu-btn="user.id"
                  @click.stop="toggleMenu(user.id)"
                  class="w-8 h-8 rounded-lg border border-slate-200 bg-white hover:bg-slate-100 text-slate-600 flex items-center justify-center transition-colors cursor-pointer"
                  :aria-expanded="openMenuUserId === user.id"
                  aria-label="More account actions"
                >
                  <svg class="w-4 h-4" fill="currentColor" viewBox="0 0 20 20" aria-hidden="true">
                    <path d="M10 6a1.5 1.5 0 110-3 1.5 1.5 0 010 3zM10 11.5a1.5 1.5 0 110-3 1.5 1.5 0 010 3zM10 17a1.5 1.5 0 110-3 1.5 1.5 0 010 3z" />
                  </svg>
                </button>

                <!-- Dropdown Menu -->
                <div
                  v-if="openMenuUserId === user.id"
                  @click.stop
                  class="absolute right-0 top-full mt-1.5 w-48 rounded-2xl bg-white border border-slate-200 shadow-xl py-1.5 z-50 text-left animate-fade-in"
                  role="menu"
                >
                  <button
                    v-if="!isRegisteredUser(user)"
                    type="button"
                    role="menuitem"
                    @click="runMenuAction(() => openEditModal(user))"
                    class="w-full px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 flex items-center gap-2 cursor-pointer"
                  >
                    <svg class="w-3.5 h-3.5 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" /></svg>
                    Edit Account
                  </button>

                  <button
                    v-if="isUserLocked(user) && !isCurrentUser(user)"
                    type="button"
                    role="menuitem"
                    @click="runMenuAction(() => openUnlockModal(user))"
                    class="w-full px-3.5 py-2 text-xs font-semibold text-emerald-700 hover:bg-emerald-50 flex items-center gap-2 cursor-pointer"
                  >
                    <svg class="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 11V7a4 4 0 118 0m-4 8v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2z" /></svg>
                    Unlock Account
                  </button>

                  <template v-if="!isCurrentUser(user)">
                    <button
                      v-if="user.status === 'Suspended' || user.status === 'Archived'"
                      type="button"
                      role="menuitem"
                      @click="runMenuAction(() => openStatusModal(user, 'Active'))"
                      class="w-full px-3.5 py-2 text-xs font-semibold text-emerald-700 hover:bg-emerald-50 flex items-center gap-2 cursor-pointer"
                    >
                      <svg class="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7" /></svg>
                      Reactivate Account
                    </button>
                    <button
                      v-else
                      type="button"
                      role="menuitem"
                      @click="runMenuAction(() => openStatusModal(user, 'Suspended'))"
                      class="w-full px-3.5 py-2 text-xs font-semibold text-amber-800 hover:bg-amber-50 flex items-center gap-2 cursor-pointer"
                    >
                      <svg class="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M18.364 18.364A9 9 0 005.636 5.636m12.728 12.728A9 9 0 015.636 5.636m12.728 12.728L5.636 5.636" /></svg>
                      Suspend Account
                    </button>

                    <button
                      v-if="user.status !== 'Archived'"
                      type="button"
                      role="menuitem"
                      @click="runMenuAction(() => openStatusModal(user, 'Archived'))"
                      class="w-full px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 flex items-center gap-2 cursor-pointer"
                    >
                      <svg class="w-3.5 h-3.5 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 8h14M5 8a2 2 0 110-4h14a2 2 0 110 4M5 8v10a2 2 0 002 2h10a2 2 0 002-2V8m-9 4h4" /></svg>
                      Archive Account
                    </button>

                    <div class="my-1 border-t border-slate-100"></div>

                    <button
                      type="button"
                      role="menuitem"
                      @click="runMenuAction(() => openStrictDeleteModal(user))"
                      class="w-full px-3.5 py-2 text-xs font-bold text-rose-600 hover:bg-rose-50 flex items-center gap-2 cursor-pointer"
                    >
                      <svg class="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                      Delete Permanently
                    </button>
                  </template>
                  <div v-else class="px-3.5 py-2 text-[11px] font-semibold text-slate-400 italic">
                    Your active account
                  </div>
                </div>
              </div>
            </td>
          </tr>

          <tr v-if="users.length === 0">
            <td colspan="6" class="py-12 text-center text-slate-400 font-bold">
              No user accounts found matching your filters.
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <!-- Mobile Cards View -->
    <div v-if="!isLoading && !fetchError" class="md:hidden space-y-3">
      <div v-for="user in users" :key="'mob-' + user.id" class="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-3 shadow-2xs">
        <div class="flex items-center justify-between gap-2 flex-wrap">
          <div class="flex items-center gap-1.5 flex-wrap">
            <span class="px-2 py-0.5 rounded-md text-[10px] font-black uppercase tracking-wider border" :class="getRoleBadgeClass(user.role)">
              {{ formatRole(user.role) }}
            </span>
            <span v-if="user.unit_code" class="px-2 py-0.5 rounded-md text-[10px] font-bold uppercase bg-white text-slate-700 border border-slate-200">
              {{ user.unit_code }}
            </span>
          </div>
          <div class="flex items-center gap-1.5 flex-wrap">
            <span v-if="isUserLocked(user)" class="px-1.5 py-0.5 rounded text-[9px] font-bold uppercase bg-rose-100 text-rose-800 border border-rose-300">
              Locked
            </span>
            <span v-if="user.is_inactive_candidate" class="px-1.5 py-0.5 rounded text-[9px] font-bold uppercase bg-amber-100 text-amber-800 border border-amber-300">
              Inactive
            </span>
            <span class="px-2 py-0.5 rounded-md text-[10px] font-black uppercase tracking-wider border" :class="getStatusBadgeClass(user.status)">
              {{ user.status || 'Active' }}
            </span>
          </div>
        </div>

        <div class="flex items-center gap-3">
          <div class="relative shrink-0">
            <AuthImage
              v-if="user.avatar_path"
              :src="getAvatarUrl(user.id)"
              alt="Avatar"
              class="w-10 h-10 rounded-xl object-cover border border-purple-200"
            />
            <div v-else class="w-10 h-10 rounded-xl bg-purple-50 text-purple-700 font-bold flex items-center justify-center border border-purple-100 text-xs">
              {{ user.first_name ? user.first_name.charAt(0).toUpperCase() : 'U' }}
            </div>
            <span
              class="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full border-2 border-slate-50"
              :class="user.session_status === 'online' ? 'bg-emerald-500' : user.session_status === 'idle' ? 'bg-amber-400' : 'bg-slate-300'"
            ></span>
          </div>
          <div class="min-w-0 flex-1">
            <h4 class="text-sm font-bold text-slate-900 leading-snug truncate">{{ user.first_name }} {{ user.last_name }}</h4>
            <p class="text-xs text-slate-500 truncate mt-0.5">
              {{ user.role === 'worker' ? (user.username || user.email ? '@' + (user.username || user.email) : 'No username') : (user.email || 'No email provided') }}
            </p>
            <p class="text-[11px] text-slate-400 mt-0.5">
              {{ formatActivityLabel(user) }} · {{ user.request_count || 0 }} reqs
            </p>
          </div>
        </div>

        <div class="pt-2 border-t border-slate-200/80 flex items-center gap-2 flex-wrap">
          <button
            type="button"
            @click="openInspectModal(user, 'overview')"
            class="flex-1 py-2 px-3 rounded-xl bg-purple-50 hover:bg-purple-100 text-purple-700 border border-purple-200 text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer min-h-[40px]"
          >
            View
          </button>
          <button
            v-if="!isRegisteredUser(user)"
            type="button"
            @click="openEditModal(user)"
            class="py-2 px-3 rounded-xl bg-white hover:bg-slate-100 text-slate-700 border border-slate-200 text-xs font-bold cursor-pointer min-h-[40px]"
          >
            Edit
          </button>
          <button
            v-if="isUserLocked(user) && !isCurrentUser(user)"
            type="button"
            @click="openUnlockModal(user)"
            class="py-2 px-3 rounded-xl bg-emerald-50 text-emerald-700 border border-emerald-300 text-xs font-bold cursor-pointer min-h-[40px]"
          >
            Unlock
          </button>
          <template v-if="!isCurrentUser(user)">
            <button
              v-if="user.status === 'Suspended' || user.status === 'Archived'"
              type="button"
              @click="openStatusModal(user, 'Active')"
              class="py-2 px-3 rounded-xl bg-emerald-50 text-emerald-800 border border-emerald-200 text-xs font-bold min-h-[40px] cursor-pointer"
            >
              Reactivate
            </button>
            <button
              v-else
              type="button"
              @click="openStatusModal(user, 'Suspended')"
              class="py-2 px-3 rounded-xl bg-rose-50 text-rose-700 border border-rose-200 text-xs font-bold min-h-[40px] cursor-pointer"
            >
              Suspend
            </button>
            <button
              v-if="user.status !== 'Archived'"
              type="button"
              @click="openStatusModal(user, 'Archived')"
              class="py-2 px-3 rounded-xl bg-white text-slate-700 border border-slate-200 text-xs font-bold min-h-[40px] cursor-pointer"
            >
              Archive
            </button>
            <button
              type="button"
              @click="openStrictDeleteModal(user)"
              class="py-2 px-3 rounded-xl bg-rose-600 text-white font-bold text-xs min-h-[40px] cursor-pointer"
            >
              Delete
            </button>
          </template>
        </div>
      </div>

      <div v-if="users.length === 0" class="py-8 text-center text-slate-400 font-bold text-xs bg-slate-50 rounded-2xl border border-dashed border-slate-200">
        No user accounts found matching your filters.
      </div>
    </div>

    <!-- Pagination Footer -->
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
import { ref, onMounted, onBeforeUnmount } from 'vue';
import AuthImage from '@/components/common/AuthImage.vue';

defineProps({
  users: { type: Array, default: () => [] },
  isLoading: Boolean,
  fetchError: { type: String, default: '' },
  pagination: { type: Object, required: true },
  paginationRange: { type: Object, required: true },
  displayedPages: { type: Array, default: () => [] },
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

const openMenuUserId = ref(null);

const toggleMenu = (userId) => {
  openMenuUserId.value = openMenuUserId.value === userId ? null : userId;
};

const closeMenu = () => {
  openMenuUserId.value = null;
};

const runMenuAction = (fn) => {
  closeMenu();
  fn();
};

const handleKeydown = (e) => {
  if (e.key === 'Escape') closeMenu();
};

onMounted(() => {
  document.addEventListener('click', closeMenu);
  window.addEventListener('keydown', handleKeydown);
});

onBeforeUnmount(() => {
  document.removeEventListener('click', closeMenu);
  window.removeEventListener('keydown', handleKeydown);
});

const formatActivityLabel = (user) => {
  if (user.session_status === 'online') return 'Online now';
  if (user.session_status === 'idle') return 'Idle';
  if (user.resolved_last_login_at) {
    const d = new Date(user.resolved_last_login_at);
    if (!Number.isNaN(d.getTime())) {
      const diffSec = Math.floor((Date.now() - d.getTime()) / 1000);
      if (diffSec < 3600) return `${Math.max(1, Math.floor(diffSec / 60))}m ago`;
      if (diffSec < 86400) return `${Math.floor(diffSec / 3600)}h ago`;
      const days = Math.floor(diffSec / 86400);
      if (days < 30) return `${days}d ago`;
      if (days < 365) return `${Math.floor(days / 30)}mo ago`;
      return `${Math.floor(days / 365)}y ago`;
    }
  }
  return 'Never signed in';
};
</script>
