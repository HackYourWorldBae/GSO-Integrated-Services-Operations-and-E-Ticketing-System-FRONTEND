<template>
  <MainLayout>
    <template #header-title>
      <h2 class="text-sm sm:text-xl font-bold text-slate-900 tracking-tight truncate">
        User Accounts
      </h2>
    </template>

    <template #main-content>
      <div class="space-y-6 animate-fade-in relative pb-12">

        <!-- KPI Summary Strip -->
        <div class="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          <button
            type="button"
            @click="resetAllFilters"
            class="text-left bg-white rounded-2xl border border-slate-200 p-4 shadow-xs hover:border-purple-300 transition-colors cursor-pointer"
          >
            <p class="text-[10px] font-black uppercase tracking-wider text-slate-400">Total Accounts</p>
            <p class="text-2xl font-black text-slate-900 mt-1 tabular-nums">{{ statsSummary.total_users }}</p>
            <p class="text-[11px] font-medium text-slate-500 mt-0.5">{{ statsSummary.active_users }} active</p>
          </button>

          <router-link
            to="/superadmin/queues"
            class="text-left rounded-2xl border p-4 shadow-xs transition-colors block"
            :class="statsSummary.unverified_users > 0
              ? 'bg-amber-50/70 border-amber-300 hover:border-amber-400'
              : 'bg-white border-slate-200 hover:border-emerald-300'"
          >
            <p class="text-[10px] font-black uppercase tracking-wider" :class="statsSummary.unverified_users > 0 ? 'text-amber-800' : 'text-slate-400'">
              Pending Verifications
            </p>
            <p class="text-2xl font-black mt-1 tabular-nums" :class="statsSummary.unverified_users > 0 ? 'text-amber-900' : 'text-slate-900'">
              {{ statsSummary.unverified_users }}
            </p>
            <p class="text-[11px] font-bold mt-0.5" :class="statsSummary.unverified_users > 0 ? 'text-amber-700' : 'text-emerald-600'">
              {{ statsSummary.unverified_users > 0 ? 'Review queue →' : 'Queue clear' }}
            </p>
          </router-link>

          <button
            type="button"
            @click="applySegment('locked')"
            class="text-left rounded-2xl border p-4 shadow-xs transition-colors cursor-pointer"
            :class="statsSummary.locked_users > 0
              ? 'bg-rose-50/70 border-rose-300 hover:border-rose-400'
              : 'bg-white border-slate-200 hover:border-purple-300'"
          >
            <p class="text-[10px] font-black uppercase tracking-wider" :class="statsSummary.locked_users > 0 ? 'text-rose-700' : 'text-slate-400'">
              Locked Accounts
            </p>
            <p class="text-2xl font-black mt-1 tabular-nums" :class="statsSummary.locked_users > 0 ? 'text-rose-900' : 'text-slate-900'">
              {{ statsSummary.locked_users }}
            </p>
            <p class="text-[11px] font-medium mt-0.5" :class="statsSummary.locked_users > 0 ? 'text-rose-700' : 'text-slate-500'">
              {{ statsSummary.locked_users > 0 ? 'Filter locked →' : 'None locked' }}
            </p>
          </button>

          <button
            type="button"
            @click="openArchiveInactiveModal"
            class="text-left rounded-2xl border p-4 shadow-xs transition-colors cursor-pointer"
            :class="inactiveCount > 0
              ? 'bg-amber-50/50 border-amber-200 hover:border-amber-400'
              : 'bg-white border-slate-200 hover:border-purple-300'"
          >
            <p class="text-[10px] font-black uppercase tracking-wider text-slate-400">Inactive (6+ mo)</p>
            <p class="text-2xl font-black text-slate-900 mt-1 tabular-nums">{{ inactiveCount }}</p>
            <p class="text-[11px] font-bold mt-0.5" :class="inactiveCount > 0 ? 'text-amber-700' : 'text-slate-500'">
              {{ inactiveCount > 0 ? 'Review archive →' : 'All active' }}
            </p>
          </button>
        </div>

        <!-- Action Header Bar -->
        <div class="bg-white rounded-3xl border border-slate-200 p-4 sm:p-5 shadow-sm flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
          <!-- Live Search Bar -->
          <div class="relative flex-1">
            <div class="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
              <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </div>
            <input
              v-model="filters.search"
              @input="handleSearch"
              data-tour="superadmin-search-input"
              type="text"
              placeholder="Search by name, email, employee or student ID number"
              class="w-full pl-10 pr-10 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 text-xs sm:text-sm font-semibold placeholder:text-slate-400 placeholder:font-normal focus:outline-none focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500 focus:bg-white transition-colors min-h-[44px]"
            />
            <button
              v-if="filters.search"
              @click="filters.search = ''; fetchUsers()"
              class="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-slate-600 cursor-pointer"
              aria-label="Clear search"
            >
              <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          <!-- Primary CTA -->
          <button
            data-tour="superadmin-btn-provision"
            @click="openCreateModal"
            class="px-5 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-700 text-white text-xs font-black uppercase tracking-wider shadow-sm transition-colors flex items-center justify-center gap-2 active:scale-95 min-h-[44px] touch-manipulation shrink-0 cursor-pointer"
          >
            <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M12 4v16m8-8H4" />
            </svg>
            <span>Provision User</span>
          </button>
        </div>

        <!-- Consolidated Filters Bar (Quick Segment Pills + Compact Dropdowns) -->
        <div class="flex flex-wrap items-center justify-between gap-3 bg-white p-3.5 sm:p-4 rounded-2xl border border-slate-200 shadow-xs">
          <!-- Quick Segment Pills -->
          <div data-tour="superadmin-role-tabs" class="flex items-center gap-1.5 overflow-x-auto custom-scrollbar pb-0.5 w-full lg:w-auto max-w-full flex-nowrap">
            <button
              v-for="seg in segmentOptions"
              :key="seg.value"
              type="button"
              @click="applySegment(seg.value)"
              class="px-3.5 py-2 rounded-lg text-xs font-bold transition-colors whitespace-nowrap min-h-[38px] touch-manipulation cursor-pointer shrink-0"
              :class="activeSegment === seg.value ? 'bg-slate-900 text-white shadow-xs' : 'bg-slate-100 hover:bg-slate-200 text-slate-600'"
            >
              {{ seg.label }}
            </button>
          </div>

          <!-- Role, Unit, Status, Sort Dropdowns -->
          <div class="flex items-center gap-2 w-full lg:w-auto justify-start lg:justify-end flex-wrap sm:flex-nowrap">
            <select
              v-model="filters.role"
              @change="onDropdownRoleChange"
              class="flex-1 sm:flex-initial px-3 py-2 rounded-lg bg-slate-50 border border-slate-200 text-slate-700 text-xs font-semibold focus:outline-none focus:border-purple-500 cursor-pointer min-h-[38px]"
              aria-label="Filter by role"
            >
              <option value="all">All Roles</option>
              <option value="internal">Internal Staff</option>
              <option value="requestors">Requestors</option>
              <option value="worker">Personnel</option>
              <option value="admin">Admin</option>
              <option value="staff">Staff</option>
              <option value="director">Director</option>
              <option value="employee">Employee</option>
              <option value="student">Student</option>
              <option value="superadmin">System Admin</option>
            </select>

            <select
              v-model="filters.unit_id"
              @change="handleFilterChange"
              class="flex-1 sm:flex-initial px-3 py-2 rounded-lg bg-slate-50 border border-slate-200 text-slate-700 text-xs font-semibold focus:outline-none focus:border-purple-500 cursor-pointer min-h-[38px]"
              aria-label="Filter by sub-unit"
            >
              <option value="all">All Units</option>
              <option value="1">FGMU</option>
              <option value="2">LEAU</option>
              <option value="3">SSU</option>
              <option value="none">Global / No Unit</option>
            </select>

            <select
              v-model="filters.status"
              @change="handleFilterChange"
              class="flex-1 sm:flex-initial px-3 py-2 rounded-lg bg-slate-50 border border-slate-200 text-slate-700 text-xs font-semibold focus:outline-none focus:border-purple-500 cursor-pointer min-h-[38px]"
              aria-label="Filter by status"
            >
              <option value="all">All Statuses</option>
              <option value="Active">Active</option>
              <option value="Pending">Pending</option>
              <option value="Suspended">Suspended</option>
              <option value="Archived">Archived</option>
              <option value="Rejected">Rejected</option>
            </select>

            <select
              v-model="sortOption"
              @change="handleSortChange"
              class="flex-1 sm:flex-initial px-3 py-2 rounded-lg bg-slate-50 border border-slate-200 text-slate-700 text-xs font-semibold focus:outline-none focus:border-purple-500 cursor-pointer min-h-[38px]"
              aria-label="Sort accounts"
            >
              <option value="created_at:desc">Newest First</option>
              <option value="created_at:asc">Oldest First</option>
              <option value="first_name:asc">Name A–Z</option>
              <option value="last_login_at:desc">Recent Login</option>
            </select>

            <button
              v-if="hasActiveFilters"
              type="button"
              @click="resetAllFilters"
              class="px-3 py-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold min-h-[38px] cursor-pointer shrink-0"
            >
              Reset
            </button>
          </div>
        </div>

        <UsersTableAndCards
          :users="users"
          :is-loading="isLoading"
          :fetch-error="fetchError"
          :pagination="pagination"
          :pagination-range="paginationRange"
          :displayed-pages="displayedPages"
          :can-view-id="canViewId"
          :change-page="changePage"
          :fetch-users="fetchUsers"
          :format-role="formatRole"
          :get-avatar-url="getAvatarUrl"
          :get-role-badge-class="getRoleBadgeClass"
          :get-status-badge-class="getStatusBadgeClass"
          :handle-per-page-change="handlePerPageChange"
          :is-current-user="isCurrentUser"
          :is-registered-user="isRegisteredUser"
          :is-user-locked="isUserLocked"
          :is-user-verified="isUserVerified"
          :open-edit-modal="openEditModal"
          :open-inspect-modal="openInspectModal"
          :open-status-modal="openStatusModal"
          :open-strict-delete-modal="openStrictDeleteModal"
          :open-unlock-modal="openUnlockModal"
          @update:per-page="pagination.per_page = $event; handlePerPageChange()"
        />
      </div>
    </template>

    <template #modal-overlay>
      <Teleport to="body">
        <UserProvisionModal
          :is-create-modal-open="isCreateModalOpen"
          :create-form="createForm"
          @update:create-form="Object.assign(createForm, $event)"
          :is-submitting="isSubmitting"
          :modal-error="modalError"
          :show-create-password="showCreatePassword"
          :show-create-confirm-password="showCreateConfirmPassword"
          :get-specialties-for-unit="getSpecialtiesForUnit"
          :get-unit-name="getUnitName"
          :submit-create-user="submitCreateUser"
          @close="isCreateModalOpen = false"
          @update:show-create-password="showCreatePassword = $event"
          @update:show-create-confirm-password="showCreateConfirmPassword = $event"
        />
        <UserEditModal
          :is-edit-modal-open="isEditModalOpen"
          :edit-form="editForm"
          @update:edit-form="Object.assign(editForm, $event)"
          :is-submitting="isSubmitting"
          :modal-error="modalError"
          :show-edit-password="showEditPassword"
          :show-edit-confirm-password="showEditConfirmPassword"
          :get-specialties-for-unit="getSpecialtiesForUnit"
          :get-unit-name="getUnitName"
          :submit-edit-user="submitEditUser"
          @close="isEditModalOpen = false"
          @update:show-edit-password="showEditPassword = $event"
          @update:show-edit-confirm-password="showEditConfirmPassword = $event"
        />
        <UserProfileDetailModal
          :is-inspect-modal-open="isInspectModalOpen"
          :inspecting-user="inspectingUser"
          :active-inspect-main-tab="activeInspectMainTab"
          :active-inspect-doc-tab="activeInspectDocTab"
          :is-action-loading="isActionLoading"
          :can-view-id="canViewId"
          :format-relative-date="formatRelativeDate"
          :format-role="formatRole"
          :get-avatar-url="getAvatarUrl"
          :get-id-card-url="getIdCardUrl"
          :get-role-badge-class="getRoleBadgeClass"
          :get-status-badge-class="getStatusBadgeClass"
          :get-student-type-label="getStudentTypeLabel"
          :is-registered-user="isRegisteredUser"
          :is-user-locked="isUserLocked"
          :is-user-verified="isUserVerified"
          :open-approve-modal="openApproveModal"
          :open-edit-modal="openEditModal"
          :open-id-card-full-size="openIdCardFullSize"
          :open-reject-modal="openRejectModal"
          :open-unlock-modal="openUnlockModal"
          @close="isInspectModalOpen = false"
          @update:active-inspect-main-tab="activeInspectMainTab = $event"
          @update:active-inspect-doc-tab="activeInspectDocTab = $event"
        />
      <!-- Custom Confirmation Modal for Approve, Reject, and Status Transitions -->
      <ConfirmModal
        :is-open="confirmModal.isOpen"
        :title="confirmModal.title"
        :message="confirmModal.message"
        :confirm-text="confirmModal.confirmText"
        :cancel-text="confirmModal.cancelText"
        :type="confirmModal.type"
        :is-loading="confirmModal.isLoading"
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
            placeholder="Specify reason why identity verification was rejected..."
            class="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs font-medium text-slate-800 focus:outline-none focus:border-rose-500 focus:bg-white transition-colors"
          ></textarea>
        </div>
      </ConfirmModal>

      <!-- Strict Multistep Account Deletion Modal -->
      <StrictDeleteModal
        :is-open="strictDeleteModal.isOpen"
        :user="strictDeleteModal.user"
        :is-loading="strictDeleteModal.isLoading"
        :error-message="strictDeleteModal.errorMessage"
        @close="closeStrictDeleteModal"
        @suspend-instead="handleSuspendFromDeleteModal"
        @deactivate-instead="handleSuspendFromDeleteModal"
        @confirm-delete="handleStrictDeleteConfirm"
      />

        <UserArchiveInactiveModal
          :is-archive-modal-open="isArchiveModalOpen"
          :inactive-candidates="inactiveCandidates"
          :is-fetching-candidates="isFetchingCandidates"
          :is-archiving-loading="isArchivingLoading"
          :close-archive-inactive-modal="closeArchiveInactiveModal"
          :handle-archive-inactive-confirm="handleArchiveInactiveConfirm"
        />
      </Teleport>
    </template>
  </MainLayout>
</template>

<script setup>
import { ref, reactive, computed, watch, onMounted } from 'vue';
import { toast } from 'vue3-toastify';
import MainLayout from '@/layouts/DashboardPageShell.vue';
import ConfirmModal from '@/components/ConfirmModal.vue';
import StrictDeleteModal from '@/components/StrictDeleteModal.vue';
import UsersTableAndCards from './components/users/UsersTableAndCards.vue';
import UserProvisionModal from './components/users/UserProvisionModal.vue';
import UserEditModal from './components/users/UserEditModal.vue';
import UserProfileDetailModal from './components/users/UserProfileDetailModal.vue';
import UserArchiveInactiveModal from './components/users/UserArchiveInactiveModal.vue';
import { openAuthMediaInNewTab } from '@/utils/authMediaHelper';
import { useAuthStore } from '@/stores/auth';
import {
  fetchSuperadminStats as apiFetchSuperadminStats,
  fetchUsers as apiFetchUsers,
  createUser as apiCreateUser,
  updateUser as apiUpdateUser,
  deleteUser as apiDeleteUser,
  verifyUser as apiVerifyUser,
  rejectVerification as apiRejectVerification,
  updateUserStatus as apiUpdateUserStatus,
  unlockUser as apiUnlockUser,
  archiveInactiveUsers as apiArchiveInactiveUsers,
  fetchInactiveSummary as apiFetchInactiveSummary,
  fetchPersonnelCategories as apiFetchPersonnelCategories
} from '@/api/superadmin';

const notifyStatsChanged = () => {
  fetchStatsSummary();
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('gso:superadmin-stats-changed'));
  }
};

const authStore = useAuthStore();
const isCurrentUser = (u) => Boolean(u && authStore.user?.id && authStore.user.id === u.id);
const isRegisteredUser = (u) => Boolean(u && ['student', 'employee'].includes(u.role));
const isInternalRole = (role) => ['admin', 'staff', 'director', 'superadmin', 'worker', 'personnel'].includes(role);
const isGlobalRole = (role) => ['student', 'employee', 'superadmin', 'director'].includes(role);
const canViewId = (u) => {
  if (!u) return false;
  // Administrator accounts and newly provisioned accounts (internal roles) do not have institutional ID cards
  if (isInternalRole(u.role)) return false;
  // Only registered user accounts (student, employee) undergo institutional ID verification
  return isRegisteredUser(u);
};

const extractErrorMessage = (err, fallback) => {
  const errorData = err?.response?.data;
  if (errorData?.errors && typeof errorData.errors === 'object' && Object.keys(errorData.errors).length > 0) {
    return Object.values(errorData.errors).join(' ');
  }
  return errorData?.message || fallback;
};

const activeInspectDocTab = ref('front'); // 'front' | 'selfie'
const activeInspectMainTab = ref('overview'); // 'overview' | 'documents'

const getIdCardUrl = (userId, type = 'front') => {
  if (!userId) return '';
  return `/auth/id-card/${userId}${type === 'selfie' ? '?type=selfie' : ''}`;
};

const getAvatarUrl = (userId) => {
  if (!userId) return '';
  return `/auth/avatar/${userId}`;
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

const users = ref([]);
const isLoading = ref(false);
const fetchError = ref('');
const inspectingUser = ref(null);
const isInspectModalOpen = ref(false);
const isActionLoading = ref(false);

// KPI stats summary
const statsSummary = reactive({
  total_users: 0,
  active_users: 0,
  unverified_users: 0,
  locked_users: 0,
  archived_users: 0,
});

const fetchStatsSummary = async () => {
  try {
    const res = await apiFetchSuperadminStats();
    const u = res.data?.data?.users || {};
    statsSummary.total_users = Number(u.total_users ?? 0);
    statsSummary.active_users = Number(u.active_users ?? 0);
    statsSummary.unverified_users = Number(u.unverified_users ?? u.pending_users ?? 0);
    statsSummary.locked_users = Number(u.locked_users ?? 0);
    statsSummary.archived_users = Number(u.archived_users ?? 0);
  } catch {
    // Non-blocking KPI fetch
  }
};

// Inactive user management states (6+ months threshold)
const inactiveCount = ref(0);
const inactiveCandidates = ref([]);
const isArchiveModalOpen = ref(false);
const isFetchingCandidates = ref(false);
const isArchivingLoading = ref(false);

const formatRelativeDate = (dateStr) => {
  if (!dateStr) return 'Never';
  const d = new Date(dateStr);
  if (isNaN(d.getTime())) return 'Never';
  const now = new Date();
  const diffSec = Math.floor((now - d) / 1000);
  if (diffSec < 60) return 'Just now';
  if (diffSec < 3600) return `${Math.floor(diffSec / 60)}m ago`;
  if (diffSec < 86400) return `${Math.floor(diffSec / 3600)}h ago`;
  const days = Math.floor(diffSec / 86400);
  if (days < 30) return `${days}d ago`;
  if (days < 365) return `${Math.floor(days / 30)}mo ago`;
  return `${Math.floor(days / 365)}y ago`;
};

const openArchiveInactiveModal = async () => {
  isArchiveModalOpen.value = true;
  isFetchingCandidates.value = true;
  try {
    const res = await apiFetchInactiveSummary();
    const payload = res.data?.data || res.data || {};
    inactiveCandidates.value = payload.candidates || [];
    inactiveCount.value = Number(payload.count ?? inactiveCandidates.value.length);
  } catch (_err) {
    toast.error('Failed to load inactive user account candidates.');
  } finally {
    isFetchingCandidates.value = false;
  }
};

const closeArchiveInactiveModal = () => {
  if (isArchivingLoading.value) return;
  isArchiveModalOpen.value = false;
};

const handleArchiveInactiveConfirm = async () => {
  if (isArchivingLoading.value) return;
  isArchivingLoading.value = true;
  try {
    const res = await apiArchiveInactiveUsers();
    toast.success(res.data?.message || 'Inactive user accounts have been successfully archived.');
    isArchiveModalOpen.value = false;
    notifyStatsChanged();
    await fetchUsers();
  } catch (err) {
    toast.error(err.response?.data?.message || 'Failed to archive inactive users.');
  } finally {
    isArchivingLoading.value = false;
  }
};

const isUserVerified = (u) => {
  if (!u) return false;
  return Number(u.is_verified) === 1;
};

const isUserLocked = (u) => {
  if (!u) return false;
  if (u.is_locked) return true;
  if (u.lockout_until) {
    return new Date(u.lockout_until) > new Date();
  }
  return false;
};

const openUnlockModal = (user) => {
  if (!user) return;
  confirmModal.targetUser = user;
  confirmModal.actionType = 'unlock';
  confirmModal.isLoading = false;

  const fullName = `${user.first_name || ''} ${user.last_name || ''}`.trim() || user.email || 'User';
  confirmModal.title = 'Unlock User Account';
  confirmModal.message = `Are you sure you want to unlock ${fullName} (${user.email || user.student_id_number})?\n\n• The 15-minute security lockout will be removed immediately.\n• Failed login attempts counter will be reset to 0.\n• The user will be able to log in with their correct password immediately.`;
  confirmModal.confirmText = 'Unlock Account';
  confirmModal.cancelText = 'Cancel';
  confirmModal.type = 'success';
  confirmModal.isOpen = true;
};

const openInspectModal = (user, initialTab = 'overview') => {
  if (!user) return;
  inspectingUser.value = user;
  activeInspectDocTab.value = 'front';
  activeInspectMainTab.value = (initialTab === 'documents' && canViewId(user)) ? 'documents' : 'overview';
  isInspectModalOpen.value = true;
};

// Confirmation modal state for Approve, Reject, and direct Status transitions
const confirmModal = reactive({
  isOpen: false,
  title: '',
  message: '',
  confirmText: 'Confirm',
  cancelText: 'Cancel',
  type: 'danger',
  isLoading: false,
  actionType: '', // 'approve', 'reject', 'status_change'
  targetUser: null,
  newStatus: '',
  reason: 'Identity document could not be verified.'
});

const openApproveModal = (user) => {
  if (!user) return;
  confirmModal.title = 'Approve User Sign-Up';
  confirmModal.message = `Are you sure you want to approve and verify identity for ${user.first_name} ${user.last_name} (${user.email || user.student_id_number})?\nThis will grant them active requester privileges.`;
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
  confirmModal.message = `Are you sure you want to reject identity verification for ${user.first_name} ${user.last_name} (${user.email || user.student_id_number})?\nThe account will be flagged as Rejected.`;
  confirmModal.confirmText = 'Reject Verification';
  confirmModal.cancelText = 'Cancel';
  confirmModal.type = 'danger';
  confirmModal.isLoading = false;
  confirmModal.actionType = 'reject';
  confirmModal.targetUser = user;
  confirmModal.reason = 'Identity document could not be verified.';
  confirmModal.isOpen = true;
};

const openStatusModal = (user, newStatus) => {
  if (!user) return;
  if (isCurrentUser(user)) {
    toast.error('Cannot modify the status of your own active System Admin account.');
    return;
  }

  confirmModal.targetUser = user;
  confirmModal.newStatus = newStatus;
  confirmModal.actionType = 'status_change';
  confirmModal.isLoading = false;

  const fullName = `${user.first_name || ''} ${user.last_name || ''}`.trim() || user.email || 'User';
  const roleName = (user.role || 'user').toUpperCase();

  if (newStatus === 'Suspended') {
    confirmModal.title = 'Suspend User Account';
    confirmModal.message = `Are you sure you want to suspend ${fullName} (${roleName})?\n\n• All active sessions will be terminated immediately.\n• The user will be BLOCKED from logging into the portal.\n• An "Account Suspended" notice will be displayed upon login attempt.`;
    confirmModal.confirmText = 'Suspend Account';
    confirmModal.cancelText = 'Cancel';
    confirmModal.type = 'danger';
  } else if (newStatus === 'Archived') {
    confirmModal.title = 'Archive User Account';
    confirmModal.message = `Are you sure you want to archive ${fullName} (${roleName})?\n\n• All active sessions will be terminated immediately.\n• The user will be BLOCKED from logging into the portal.\n• Historical service tickets, equipment borrowing logs, and audit records will remain safely preserved for institutional compliance.`;
    confirmModal.confirmText = 'Archive Account';
    confirmModal.cancelText = 'Cancel';
    confirmModal.type = 'danger';
  } else if (newStatus === 'Active') {
    confirmModal.title = 'Reactivate User Account';
    confirmModal.message = `Are you sure you want to reactivate ${fullName} (${roleName})?\n\n• Full portal login and request submission privileges will be restored.\n• Account verification status will be confirmed.`;
    confirmModal.confirmText = 'Reactivate Account';
    confirmModal.cancelText = 'Cancel';
    confirmModal.type = 'success';
  }

  confirmModal.isOpen = true;
};

const closeConfirmModal = (force = false) => {
  if (!force && confirmModal.isLoading) return;
  confirmModal.isOpen = false;
  confirmModal.isLoading = false;
  confirmModal.targetUser = null;
  confirmModal.actionType = '';
  confirmModal.newStatus = '';
};

const handleConfirmAction = async () => {
  if (!confirmModal.targetUser) return;
  confirmModal.isLoading = true;
  const user = confirmModal.targetUser;
  try {
    if (confirmModal.actionType === 'approve') {
      const res = await apiVerifyUser(user.id);
      toast.success(res.data?.message || 'User identity verified and approved!');
      isInspectModalOpen.value = false;
      closeConfirmModal(true);
      notifyStatsChanged();
      await fetchUsers();
    } else if (confirmModal.actionType === 'reject') {
      const res = await apiRejectVerification(
        user.id,
        confirmModal.reason || 'Identity document could not be verified.'
      );
      toast.info(res.data?.message || 'User verification has been rejected.');
      isInspectModalOpen.value = false;
      closeConfirmModal(true);
      notifyStatsChanged();
      await fetchUsers();
    } else if (confirmModal.actionType === 'status_change') {
      const res = await apiUpdateUserStatus(user.id, confirmModal.newStatus);
      toast.success(res.data?.message || `Account status updated to ${confirmModal.newStatus}.`);
      closeConfirmModal(true);
      notifyStatsChanged();
      await fetchUsers();
    } else if (confirmModal.actionType === 'unlock') {
      const res = await apiUnlockUser(user.id);
      toast.success(res.data?.message || 'User account unlocked successfully!');
      if (inspectingUser.value && inspectingUser.value.id === user.id) {
        inspectingUser.value.is_locked = false;
        inspectingUser.value.lockout_until = null;
        inspectingUser.value.failed_login_attempts = 0;
      }
      closeConfirmModal(true);
      notifyStatsChanged();
      await fetchUsers();
    }
  } catch (err) {
    toast.error(err.response?.data?.message || 'Failed to complete action.');
  } finally {
    confirmModal.isLoading = false;
  }
};

// Strict Multistep Deletion Modal state & handlers
const strictDeleteModal = reactive({
  isOpen: false,
  user: null,
  isLoading: false,
  errorMessage: ''
});

const openStrictDeleteModal = (user) => {
  if (!user) return;
  if (isCurrentUser(user)) {
    toast.error('Cannot delete your own active System Admin account.');
    return;
  }
  strictDeleteModal.user = user;
  strictDeleteModal.isLoading = false;
  strictDeleteModal.errorMessage = '';
  strictDeleteModal.isOpen = true;
};

const closeStrictDeleteModal = (force = false) => {
  if (!force && strictDeleteModal.isLoading) return;
  strictDeleteModal.isOpen = false;
  strictDeleteModal.isLoading = false;
  strictDeleteModal.user = null;
  strictDeleteModal.errorMessage = '';
};

const handleStrictDeleteConfirm = async ({ user, reason }) => {
  strictDeleteModal.isLoading = true;
  strictDeleteModal.errorMessage = '';
  try {
    const res = await apiDeleteUser(user.id, reason);
    toast.success(res.data?.message || 'User account permanently deleted.');
    closeStrictDeleteModal(true);
    notifyStatsChanged();
    await fetchUsers();
  } catch (err) {
    const message = err.response?.data?.message || 'Failed to permanently delete account.';
    strictDeleteModal.errorMessage = message;
    toast.error(message);
  } finally {
    strictDeleteModal.isLoading = false;
  }
};

const handleSuspendFromDeleteModal = (user) => {
  closeStrictDeleteModal();
  openStatusModal(user, 'Suspended');
};
const pagination = reactive({
  total: 0,
  page: 1,
  per_page: 15,
  total_pages: 1
});

const filters = reactive({
  search: '',
  role: 'all',
  unit_id: 'all',
  status: 'all',
  locked: false,
  sort_by: 'created_at',
  sort_dir: 'desc',
});

const sortOption = ref('created_at:desc');

const segmentOptions = [
  { value: 'all', label: 'All Accounts' },
  { value: 'internal', label: 'Internal Staff' },
  { value: 'requestors', label: 'Requestors' },
  { value: 'locked', label: 'Locked' },
  { value: 'archived', label: 'Archived' },
];

const activeSegment = computed(() => {
  if (filters.locked) return 'locked';
  if (filters.status === 'Archived' && filters.role === 'all') return 'archived';
  if (filters.role === 'internal' && filters.status === 'all') return 'internal';
  if (filters.role === 'requestors' && filters.status === 'all') return 'requestors';
  if (filters.role === 'all' && filters.status === 'all') return 'all';
  return '';
});

const hasActiveFilters = computed(() =>
  Boolean(filters.search || filters.role !== 'all' || filters.unit_id !== 'all' || filters.status !== 'all' || filters.locked)
);

const applySegment = (seg) => {
  filters.locked = false;
  if (seg === 'all') {
    filters.role = 'all';
    filters.status = 'all';
  } else if (seg === 'internal') {
    filters.role = 'internal';
    filters.status = 'all';
  } else if (seg === 'requestors') {
    filters.role = 'requestors';
    filters.status = 'all';
  } else if (seg === 'locked') {
    filters.role = 'all';
    filters.status = 'all';
    filters.locked = true;
  } else if (seg === 'archived') {
    filters.role = 'all';
    filters.status = 'Archived';
  }
  pagination.page = 1;
  fetchUsers();
};

const onDropdownRoleChange = () => {
  filters.locked = false;
  pagination.page = 1;
  fetchUsers();
};

const handleSortChange = () => {
  const [by, dir] = String(sortOption.value || 'created_at:desc').split(':');
  filters.sort_by = by || 'created_at';
  filters.sort_dir = dir || 'desc';
  pagination.page = 1;
  fetchUsers();
};

const resetAllFilters = () => {
  filters.search = '';
  filters.role = 'all';
  filters.unit_id = 'all';
  filters.status = 'all';
  filters.locked = false;
  sortOption.value = 'created_at:desc';
  filters.sort_by = 'created_at';
  filters.sort_dir = 'desc';
  pagination.page = 1;
  fetchUsers();
};

const formatRole = (role) => {
  const map = {
    worker: 'Personnel',
    personnel: 'Personnel',
    admin: 'Admin',
    staff: 'Staff',
    director: 'Director',
    employee: 'Employee',
    student: 'Student',
    superadmin: 'System Admin'
  };
  return map[role] || (role ? role.charAt(0).toUpperCase() + role.slice(1) : 'Unknown');
};

const isCreateModalOpen = ref(false);
const isEditModalOpen = ref(false);
const isSubmitting = ref(false);
const modalError = ref('');

const showCreatePassword = ref(false);
const showCreateConfirmPassword = ref(false);
const showEditPassword = ref(false);
const showEditConfirmPassword = ref(false);

const createForm = reactive({
  first_name: '',
  last_name: '',
  email: '',
  role: 'admin',
  unit_id: 1,
  specialty: '',
  password: '',
  confirm_password: '',
  status: 'Active'
});

const editForm = reactive({
  id: '',
  first_name: '',
  last_name: '',
  email: '',
  role: 'admin',
  unit_id: null,
  specialty: '',
  password: '',
  confirm_password: ''
});

const UNIT_CODE_MAP = {
  1: 'FGMU',
  2: 'LEAU',
  3: 'SSU'
};

const PREDEFINED_SPECIALTIES = {
  1: [ // FGMU - Facilities & Grounds
    'General Maintenance',
    'Carpentry',
    'Electrical',
    'Plumbing',
    'Aircon / Refrigeration',
    'Painting / Masonry',
    'Welding',
    'Janitorial',
    'Disinfection / Sanitation',
    'Hauler / Logistics'
  ],
  2: [ // LEAU - Landscaping & Aesthetics
    'Groundskeeper',
    'Landscaper',
    'Stage & Hall Decorator',
    'Tool & Equipment Custodian',
    'Landscaping & Gardening',
    'Grass Cutting / Groundskeeping'
  ],
  3: [ // SSU - Security Services
    'Campus Security & Patrol',
    'Gate / Entry Control',
    'Surveillance / CCTV',
    'Emergency Response',
    'Traffic & Parking Control',
    'Event & Crowd Control'
  ]
};

const unitCategories = ref({
  1: [],
  2: [],
  3: []
});

const getUnitName = (unitId) => {
  const id = Number(unitId);
  if (id === 1) return 'Facilities & Grounds (FGMU)';
  if (id === 2) return 'Landscaping & Aesthetics (LEAU)';
  if (id === 3) return 'Security Services (SSU)';
  return 'Operational Unit';
};

const fetchCategoriesForUnit = async (unitId) => {
  const code = UNIT_CODE_MAP[Number(unitId)];
  if (!code) return;
  try {
    const res = await apiFetchPersonnelCategories(code);
    const cats = res.data?.data?.categories || [];
    if (Array.isArray(cats)) {
      unitCategories.value[Number(unitId)] = cats.map(c => typeof c === 'string' ? c : c.name).filter(Boolean);
    }
  } catch (_err) {
    // Non-blocking fallback to PREDEFINED_SPECIALTIES
  }
};

const getSpecialtiesForUnit = (unitId) => {
  const id = Number(unitId) || 1;
  const dynamic = unitCategories.value[id] || [];
  const predefined = PREDEFINED_SPECIALTIES[id] || [];
  return Array.from(new Set([...dynamic, ...predefined]));
};

// Automatically manage sub-unit selection & specialties based on selected system role
watch(() => createForm.role, (newRole) => {
  if (isGlobalRole(newRole)) {
    createForm.unit_id = null;
    createForm.specialty = '';
  } else if (!createForm.unit_id) {
    createForm.unit_id = 1;
  }
  if (newRole === 'worker') {
    const unitId = createForm.unit_id || 1;
    fetchCategoriesForUnit(unitId);
    const available = getSpecialtiesForUnit(unitId);
    if (!createForm.specialty || !available.includes(createForm.specialty)) {
      createForm.specialty = available[0] || '';
    }
  }
});

watch(() => createForm.unit_id, (newUnitId) => {
  if (newUnitId) {
    fetchCategoriesForUnit(newUnitId);
    if (createForm.role === 'worker') {
      const available = getSpecialtiesForUnit(newUnitId);
      if (!available.includes(createForm.specialty)) {
        createForm.specialty = available[0] || '';
      }
    }
  }
});

watch(() => editForm.role, (newRole) => {
  if (isGlobalRole(newRole)) {
    editForm.unit_id = null;
    editForm.specialty = '';
  } else if (!editForm.unit_id) {
    editForm.unit_id = 1;
  }
  if (newRole === 'worker') {
    const unitId = editForm.unit_id || 1;
    fetchCategoriesForUnit(unitId);
    const available = getSpecialtiesForUnit(unitId);
    if (!editForm.specialty || !available.includes(editForm.specialty)) {
      editForm.specialty = available[0] || '';
    }
  }
});

watch(() => editForm.unit_id, (newUnitId) => {
  if (newUnitId) {
    fetchCategoriesForUnit(newUnitId);
    if (editForm.role === 'worker') {
      const available = getSpecialtiesForUnit(newUnitId);
      if (!editForm.specialty) {
        editForm.specialty = available[0] || '';
      }
    }
  }
});

const getRoleBadgeClass = (role) => {
  const map = {
    superadmin: 'bg-purple-100 text-purple-700 border-purple-200',
    admin: 'bg-slate-200 text-slate-800 border-slate-300',
    staff: 'bg-sky-100 text-sky-700 border-sky-200',
    director: 'bg-indigo-100 text-indigo-700 border-indigo-200',
    worker: 'bg-amber-100 text-amber-700 border-amber-200',
    personnel: 'bg-amber-100 text-amber-700 border-amber-200',
    employee: 'bg-emerald-100 text-emerald-700 border-emerald-200',
    student: 'bg-teal-100 text-teal-700 border-teal-200'
  };
  return map[role] || 'bg-slate-100 text-slate-600 border-slate-200';
};

const getStatusBadgeClass = (status) => {
  const map = {
    Active: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    Pending: 'bg-amber-50 text-amber-700 border-amber-200',
    Suspended: 'bg-rose-50 text-rose-700 border-rose-200',
    Archived: 'bg-slate-100 text-slate-700 border-slate-300',
    Rejected: 'bg-rose-50 text-rose-700 border-rose-200'
  };
  // Legacy 'Deactivated' rows (migrated to Suspended) render as Suspended
  if (status === 'Deactivated') return map.Suspended;
  return map[status] || 'bg-slate-100 text-slate-600 border-slate-200';
};

const getStudentTypeLabel = (studentType) => {
  const clean = (studentType || '').toLowerCase().trim();
  if (clean === 'rso') return 'RSO';
  if (clean === 'ssg') return 'SSG';
  return '';
};

let searchTimer = null;
const handleSearch = () => {
  clearTimeout(searchTimer);
  searchTimer = setTimeout(() => {
    pagination.page = 1;
    fetchUsers();
  }, 300);
};

const paginationRange = computed(() => {
  if (pagination.total === 0) return { start: 0, end: 0 };
  const start = (pagination.page - 1) * pagination.per_page + 1;
  const end = Math.min(pagination.page * pagination.per_page, pagination.total);
  return { start, end };
});

const displayedPages = computed(() => {
  const current = pagination.page;
  const total = pagination.total_pages;
  if (total <= 7) {
    return Array.from({ length: total }, (_, i) => i + 1);
  }
  const pages = [];
  pages.push(1);
  if (current > 3) pages.push('...');
  const start = Math.max(2, current - 1);
  const end = Math.min(total - 1, current + 1);
  for (let i = start; i <= end; i++) pages.push(i);
  if (current < total - 2) pages.push('...');
  pages.push(total);
  return pages;
});

const handlePerPageChange = () => {
  pagination.page = 1;
  fetchUsers();
};

const handleFilterChange = () => {
  pagination.page = 1;
  fetchUsers();
};

const changePage = (newPage) => {
  if (newPage < 1 || newPage > pagination.total_pages || newPage === pagination.page) return;
  pagination.page = newPage;
  fetchUsers();
};

const fetchUsers = async () => {
  isLoading.value = true;
  fetchError.value = '';
  try {
    const params = {
      page: pagination.page,
      per_page: pagination.per_page,
      search: filters.search || '',
      role: filters.role || 'all',
      unit_id: filters.unit_id || 'all',
      status: filters.status || 'all',
      locked: filters.locked ? '1' : undefined,
      sort_by: filters.sort_by,
      sort_dir: filters.sort_dir,
    };

    const res = await apiFetchUsers(params);
    const payload = res.data?.data || res.data;
    if (payload) {
      users.value = payload.users || res.data?.users || [];
      if (typeof payload.inactive_count !== 'undefined') {
        inactiveCount.value = Number(payload.inactive_count);
      }
      const pg = payload.pagination || res.data?.pagination;
      if (pg) {
        pagination.total = pg.total ?? 0;
        pagination.total_pages = pg.total_pages ?? 1;
      }
    }
  } catch (err) {
    console.error('Failed to fetch users:', err);
    fetchError.value = err.response?.data?.message || err.message || 'Could not load user accounts. Please try again.';
  } finally {
    isLoading.value = false;
  }
};

const openCreateModal = () => {
  modalError.value = '';
  showCreatePassword.value = false;
  showCreateConfirmPassword.value = false;
  createForm.first_name = '';
  createForm.last_name = '';
  createForm.email = '';
  createForm.role = 'admin';
  createForm.unit_id = 1;
  createForm.specialty = '';
  createForm.password = '';
  createForm.confirm_password = '';
  createForm.status = 'Active';
  isCreateModalOpen.value = true;
  fetchCategoriesForUnit(1);
  fetchCategoriesForUnit(2);
  fetchCategoriesForUnit(3);
};

const submitCreateUser = async () => {
  isSubmitting.value = true;
  modalError.value = '';

  if (createForm.first_name.trim().length < 2) {
    modalError.value = 'First name must be at least 2 characters.';
    isSubmitting.value = false;
    return;
  }
  if (createForm.last_name.trim().length < 2) {
    modalError.value = 'Last name must be at least 2 characters.';
    isSubmitting.value = false;
    return;
  }
  if (['admin', 'staff', 'worker'].includes(createForm.role) && !createForm.unit_id) {
    modalError.value = 'Admin, Staff, and Personnel accounts must be assigned to a sub-unit (FGMU, LEAU, or SSU).';
    isSubmitting.value = false;
    return;
  }

  if (createForm.role === 'worker') {
    const username = createForm.email.trim();
    if (!username) {
      modalError.value = 'Username is required for personnel accounts.';
      isSubmitting.value = false;
      return;
    }
    if (username.length < 3) {
      modalError.value = 'Username must be at least 3 characters long.';
      isSubmitting.value = false;
      return;
    }
    if (!/^[a-zA-Z0-9._-]+$/.test(username)) {
      modalError.value = 'Username can only contain letters, numbers, dots, hyphens, and underscores.';
      isSubmitting.value = false;
      return;
    }
    if (!createForm.specialty || !createForm.specialty.trim()) {
      modalError.value = 'Please select a trade / specialty category for the personnel.';
      isSubmitting.value = false;
      return;
    }
  } else {
    const email = createForm.email.trim();
    if (!email) {
      modalError.value = 'Email address is required.';
      isSubmitting.value = false;
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      modalError.value = 'Please enter a valid email address.';
      isSubmitting.value = false;
      return;
    }
  }

  if (createForm.password.length < 8) {
    modalError.value = 'Password must be at least 8 characters long.';
    isSubmitting.value = false;
    return;
  }
  if (createForm.password !== createForm.confirm_password) {
    modalError.value = 'Passwords do not match.';
    isSubmitting.value = false;
    return;
  }

  try {
    const payload = {
      first_name: createForm.first_name.trim(),
      last_name: createForm.last_name.trim(),
      email: createForm.email.trim(),
      username: createForm.role === 'worker' ? createForm.email.trim() : undefined,
      role: createForm.role,
      password: createForm.password,
      confirm_password: createForm.confirm_password,
      status: createForm.status,
      unit_id: isGlobalRole(createForm.role) ? null : (createForm.unit_id ? Number(createForm.unit_id) : null),
      specialty: createForm.role === 'worker' ? (createForm.specialty?.trim() || null) : undefined,
    };

    const res = await apiCreateUser(payload);
    if (res.data?.status === true || res.data?.success || res.status === 201) {
      toast.success(res.data?.message || 'User account provisioned successfully!');
      isCreateModalOpen.value = false;
      notifyStatsChanged();
      fetchUsers();
    } else {
      modalError.value = res.data?.message || 'Failed to create user.';
    }
  } catch (err) {
    modalError.value = extractErrorMessage(err, 'Failed to provision account.');
  } finally {
    isSubmitting.value = false;
  }
};

const openEditModal = (user) => {
  if (isRegisteredUser(user)) {
    toast.warning('Registered user accounts (Student / Employee) are self-managed and cannot be edited by System Admin. You can Suspend their access instead.');
    return;
  }
  modalError.value = '';
  showEditPassword.value = false;
  showEditConfirmPassword.value = false;
  editForm.id = user.id;
  editForm.first_name = user.first_name || '';
  editForm.last_name = user.last_name || '';
  editForm.email = user.role === 'worker' ? (user.username || user.email || '') : (user.email || '');
  editForm.role = user.role || 'admin';
  editForm.unit_id = user.unit_id || null;
  editForm.specialty = user.specialty || '';
  editForm.password = '';
  editForm.confirm_password = '';
  if (editForm.unit_id) {
    fetchCategoriesForUnit(editForm.unit_id);
  }
  isEditModalOpen.value = true;
};

const submitEditUser = async () => {
  if (isRegisteredUser(editForm)) {
    toast.error('Registered user accounts cannot have their profile details modified by System Admin.');
    return;
  }

  isSubmitting.value = true;
  modalError.value = '';
  try {
    const finalRole = editForm.role;
    const finalUnitId = editForm.unit_id ? Number(editForm.unit_id) : null;
    if (['admin', 'staff', 'worker'].includes(finalRole) && !finalUnitId) {
      modalError.value = 'Admin, Staff, and Personnel accounts must be assigned to a sub-unit (FGMU, LEAU, or SSU).';
      isSubmitting.value = false;
      return;
    }

    if (finalRole === 'worker') {
      const username = (editForm.email || '').trim();
      if (!username) {
        modalError.value = 'Username is required for personnel accounts.';
        isSubmitting.value = false;
        return;
      }
      if (username.length < 3) {
        modalError.value = 'Username must be at least 3 characters long.';
        isSubmitting.value = false;
        return;
      }
      if (!/^[a-zA-Z0-9._-]+$/.test(username)) {
        modalError.value = 'Username can only contain letters, numbers, dots, hyphens, and underscores.';
        isSubmitting.value = false;
        return;
      }
      if (!editForm.specialty || !editForm.specialty.trim()) {
        modalError.value = 'Please select a trade / specialty category for the personnel.';
        isSubmitting.value = false;
        return;
      }
    }

    if (finalRole !== 'worker' && editForm.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(editForm.email.trim())) {
      modalError.value = 'Please enter a valid email address.';
      isSubmitting.value = false;
      return;
    }

    const payload = {
      first_name: editForm.first_name ? editForm.first_name.trim() : undefined,
      last_name: editForm.last_name ? editForm.last_name.trim() : undefined,
      role: editForm.role,
      unit_id: isGlobalRole(editForm.role) ? null : (editForm.unit_id ? Number(editForm.unit_id) : null),
      specialty: editForm.role === 'worker' ? (editForm.specialty?.trim() || null) : undefined,
      email: editForm.email ? editForm.email.trim() : undefined,
    };
    if (editForm.password && editForm.password.trim()) {
      if (editForm.password !== editForm.confirm_password) {
        modalError.value = 'Passwords do not match.';
        isSubmitting.value = false;
        return;
      }
      payload.password = editForm.password.trim();
      payload.confirm_password = editForm.confirm_password.trim();
    }

    const res = await apiUpdateUser(editForm.id, payload);
    if (res.data?.status === true || res.data?.success || res.status === 200) {
      toast.success(res.data?.message || 'User account updated successfully!');
      isEditModalOpen.value = false;
      fetchUsers();
    } else {
      modalError.value = res.data?.message || 'Failed to update user.';
    }
  } catch (err) {
    modalError.value = extractErrorMessage(err, 'Failed to update account.');
  } finally {
    isSubmitting.value = false;
  }
};

onMounted(() => {
  fetchStatsSummary();
  fetchUsers();
});
</script>
