<template>
  <!-- User Accounts Table / Responsive Card Stack (5 scannable columns) -->
  <div data-tour="superadmin-users-table" class="overflow-visible">
    <!-- Stable-Height Table Body Region -->
    <div class="relative md:min-h-[516px] flex flex-col">
      <!-- Non-shifting top progress bar during page/filter changes -->
      <div
        v-if="isLoading && users.length > 0"
        class="absolute inset-x-0 top-0 h-0.5 bg-purple-500 animate-pulse z-10 pointer-events-none"
      ></div>

      <!-- Initial Loading State -->
      <div v-if="isLoading && users.length === 0" class="flex-1 py-16 flex flex-col items-center justify-center gap-3 text-slate-400">
        <svg class="animate-spin h-8 w-8 text-purple-500" fill="none" viewBox="0 0 24 24">
          <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
          <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
        </svg>
        <span class="text-sm font-bold">Loading user accounts...</span>
      </div>

      <!-- Error State -->
      <div v-else-if="fetchError && users.length === 0" class="flex-1 py-16 flex flex-col items-center justify-center gap-3 text-rose-500">
        <svg class="h-8 w-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
        <p class="text-sm font-bold">Failed to load users</p>
        <p class="text-xs text-slate-500">{{ fetchError }}</p>
        <button @click="fetchUsers" class="mt-2 px-4 py-2 rounded-xl bg-purple-600 text-white text-xs font-bold hover:bg-purple-700 transition-colors cursor-pointer">Retry</button>
      </div>

      <template v-else>
        <!-- Desktop Table (5 Scannable Columns) -->
        <div class="hidden md:block md:overflow-x-auto lg:overflow-visible">
          <table class="w-full text-left">
            <thead>
              <tr class="bg-slate-50/40 border-b border-slate-100 text-[10px] font-black text-slate-400 uppercase tracking-widest">
                <th class="py-2.5 px-4">User</th>
                <th class="py-2.5 px-4">Role &amp; Unit</th>
                <th class="py-2.5 px-4">Status</th>
                <th class="py-2.5 px-4">Joined</th>
                <th class="py-2.5 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody
              class="divide-y divide-slate-100 text-xs transition-opacity duration-150"
              :class="{ 'opacity-50 pointer-events-none': isLoading }"
            >
              <tr v-for="(user, idx) in users" :key="user.id" class="h-12 hover:bg-slate-50/70 transition-colors">
            <!-- 1. User (Avatar + Name + Email/@username) -->
            <td class="py-1.5 px-4">
              <div class="flex items-center gap-2.5 min-w-0">
                <div class="relative shrink-0">
                  <AuthImage
                    v-if="user.avatar_path"
                    :src="getAvatarUrl(user.id)"
                    alt="Avatar"
                    class="w-8 h-8 rounded-lg object-cover border border-purple-200"
                  />
                  <div v-else class="w-8 h-8 rounded-lg bg-purple-50 text-purple-700 font-bold flex items-center justify-center border border-purple-100 text-xs">
                    {{ user.first_name ? user.first_name.charAt(0).toUpperCase() : 'U' }}
                  </div>
                </div>
                <div class="flex flex-col min-w-0 leading-tight">
                  <span class="font-bold text-slate-900 truncate">{{ user.first_name }} {{ user.last_name }}</span>
                  <span class="text-[11px] text-slate-500 truncate">
                    {{ user.role === 'worker' ? (user.username || user.email ? '@' + (user.username || user.email) : 'No username') : (user.email || 'No email provided') }}
                  </span>
                </div>
              </div>
            </td>

            <!-- 2. Role & Unit -->
            <td class="py-1.5 px-4 whitespace-nowrap">
              <div class="flex flex-col gap-0.5 items-start leading-tight">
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
            <td class="py-1.5 px-4 whitespace-nowrap">
              <div class="flex items-center gap-1.5 flex-wrap">
                <span class="px-2 py-0.5 rounded-md text-[10px] font-black uppercase tracking-wider border" :class="getStatusBadgeClass(user.status)">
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
              </div>
            </td>

            <!-- 4. Joined Date -->
            <td class="py-1.5 px-4 text-slate-500 whitespace-nowrap font-medium">
              {{ user.created_at ? new Date(user.created_at).toLocaleDateString() : '—' }}
            </td>

            <!-- 5. Actions (Primary View + ⋯ Action Menu) -->
            <td class="py-1.5 px-4 text-right whitespace-nowrap">
              <div class="inline-flex items-center justify-end gap-1.5 relative">
                <button
                  type="button"
                  @click="openInspectModal(user, 'overview')"
                  class="px-2.5 py-1 rounded-lg bg-purple-50 hover:bg-purple-100 text-purple-700 font-bold text-xs transition-colors flex items-center gap-1 cursor-pointer border border-purple-200/70 min-h-[30px]"
                  title="View account profile and documents"
                >
                  <span>View</span>
                </button>

                <button
                  type="button"
                  :data-menu-btn="user.id"
                  @click.stop="toggleMenu(user.id)"
                  class="w-7 h-7 rounded-lg border border-slate-200 bg-white hover:bg-slate-100 text-slate-600 flex items-center justify-center transition-colors cursor-pointer"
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
                  :class="idx >= users.length - 2 && users.length > 3 ? 'bottom-full mb-1.5' : 'top-full mt-1.5'"
                  class="absolute right-0 w-48 rounded-2xl bg-white border border-slate-200 shadow-xl py-1.5 z-50 text-left animate-fade-in"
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
                  </template>
                  <div v-else class="px-3.5 py-2 text-[11px] font-semibold text-slate-400 italic">
                    Your active account
                  </div>
                </div>
              </div>
            </td>
          </tr>

          <tr v-if="users.length === 0">
            <td colspan="5" class="py-12 text-center text-slate-400 font-bold">
              No user accounts found matching your filters.
            </td>
          </tr>
        </tbody>
      </table>
    </div>

        <!-- Mobile Cards View -->
        <div
          class="md:hidden p-3 sm:p-4 space-y-2.5 transition-opacity duration-150"
          :class="{ 'opacity-50 pointer-events-none': isLoading }"
        >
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
          </div>
          <div class="min-w-0 flex-1">
            <h4 class="text-sm font-bold text-slate-900 leading-snug truncate">{{ user.first_name }} {{ user.last_name }}</h4>
            <p class="text-xs text-slate-500 truncate mt-0.5">
              {{ user.role === 'worker' ? (user.username || user.email ? '@' + (user.username || user.email) : 'No username') : (user.email || 'No email provided') }}
            </p>
            <p class="text-[11px] text-slate-400 mt-0.5">
              Joined {{ user.created_at ? new Date(user.created_at).toLocaleDateString() : '—' }}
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
          </template>
        </div>
      </div>

      <div v-if="users.length === 0" class="py-8 text-center text-slate-400 font-bold text-xs bg-slate-50 rounded-2xl border border-dashed border-slate-200">
        No user accounts found matching your filters.
      </div>
        </div>
      </template>
    </div>

    <!-- Pagination Footer -->
    <div class="px-4 sm:px-5 py-2.5 bg-slate-50/70 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-2.5 rounded-b-3xl">
      <div class="flex flex-wrap items-center gap-3">
        <span class="text-xs text-slate-500 font-medium">
          Showing <strong class="text-slate-800">{{ paginationRange.start }}</strong> to
          <strong class="text-slate-800">{{ paginationRange.end }}</strong> of
          <strong class="text-slate-800">{{ pagination.total }}</strong> accounts
        </span>
      </div>

      <div class="flex items-center gap-1 flex-wrap justify-center">
        <button
          type="button"
          @click="changePage(1)"
          :disabled="pagination.page <= 1 || isLoading"
          class="px-2 py-1 rounded-lg border border-slate-200 bg-white text-slate-600 hover:bg-slate-100 disabled:opacity-40 disabled:cursor-not-allowed transition-all text-xs font-bold cursor-pointer"
          title="First page"
        >
          «
        </button>
        <button
          type="button"
          @click="changePage(pagination.page - 1)"
          :disabled="pagination.page <= 1 || isLoading"
          class="px-2.5 py-1 rounded-lg border border-slate-200 bg-white text-slate-600 hover:bg-slate-100 disabled:opacity-40 disabled:cursor-not-allowed transition-all text-xs font-bold flex items-center gap-1 cursor-pointer"
        >
          ‹ Prev
        </button>

        <template v-for="(p, idx) in displayedPages" :key="'page-' + idx">
          <span v-if="p === '...'" class="px-1.5 text-slate-400 font-bold text-xs">...</span>
          <button
            v-else
            type="button"
            @click="changePage(p)"
            :disabled="isLoading"
            :class="[
              'w-7 h-7 rounded-lg text-xs font-black transition-all cursor-pointer',
              pagination.page === p
                ? 'bg-purple-600 text-white shadow-xs'
                : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-100'
            ]"
          >
            {{ p }}
          </button>
        </template>

        <button
          type="button"
          @click="changePage(pagination.page + 1)"
          :disabled="pagination.page >= pagination.total_pages || isLoading"
          class="px-2.5 py-1 rounded-lg border border-slate-200 bg-white text-slate-600 hover:bg-slate-100 disabled:opacity-40 disabled:cursor-not-allowed transition-all text-xs font-bold flex items-center gap-1 cursor-pointer"
        >
          Next ›
        </button>
        <button
          type="button"
          @click="changePage(pagination.total_pages)"
          :disabled="pagination.page >= pagination.total_pages || isLoading"
          class="px-2 py-1 rounded-lg border border-slate-200 bg-white text-slate-600 hover:bg-slate-100 disabled:opacity-40 disabled:cursor-not-allowed transition-all text-xs font-bold cursor-pointer"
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
  isCurrentUser: { type: Function, required: true },
  isRegisteredUser: { type: Function, required: true },
  isUserLocked: { type: Function, required: true },
  isUserVerified: { type: Function, required: true },
  openEditModal: { type: Function, required: true },
  openInspectModal: { type: Function, required: true },
  openStatusModal: { type: Function, required: true },
  openUnlockModal: { type: Function, required: true },
});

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
</script>
