<template>
  <MainLayout>

    <template #header-title>
      <h2 class="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight truncate">
        My Service Tickets
      </h2>
    </template>

    <template #main-content>
      <div class="space-y-5 animate-fade-in relative">

        <!-- ===================== FILTERS BAR ===================== -->
        <div data-tour="user-filters-bar" class="bg-white border border-slate-300 rounded-2xl p-4 sm:p-5 shadow-sm">
          <div class="flex flex-col md:flex-row md:items-center gap-3.5">
            <!-- Search -->
            <div class="relative flex-1">
              <span class="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 text-slate-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
              </span>
              <input
                data-tour="user-search-input"
                type="text"
                v-model="searchQuery"
                placeholder="Search by ID, service, description, location, or unit..."
                aria-label="Search tickets"
                class="block w-full pl-11 pr-10 py-3 bg-slate-50 border border-slate-300 rounded-xl text-base sm:text-sm font-medium text-slate-900 placeholder-slate-500 focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-colors outline-none min-h-[44px] shadow-2xs"
              />
              <button
                v-if="searchQuery"
                type="button"
                @click="searchQuery = ''; debouncedSearchQuery = ''"
                aria-label="Clear search"
                class="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-500 hover:text-slate-800 cursor-pointer"
              >
                <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            <!-- Status Filter -->
            <div data-tour="user-status-tabs" class="flex items-center gap-2 flex-wrap">
              <button
                v-for="tab in statusTabs"
                :key="tab.value"
                @click="statusFilter = tab.value"
                :class="[
                  'px-4 py-2.5 rounded-xl text-xs sm:text-sm font-black transition-colors border min-h-[44px] flex items-center cursor-pointer shadow-2xs',
                  statusFilter === tab.value
                    ? tab.activeClass
                    : 'bg-white text-slate-700 border-slate-300 hover:border-slate-400 hover:bg-slate-50'
                ]"
              >
                {{ tab.label }}
                <span
                  v-if="tab.count !== undefined"
                  class="ml-2 px-2.5 py-0.5 rounded-lg text-xs sm:text-sm font-black min-w-[24px] text-center transition-colors shadow-xs"
                  :class="statusFilter === tab.value ? (tab.activeBadgeClass || 'bg-white text-slate-950') : 'bg-slate-100 text-slate-800 border border-slate-300'"
                >
                  {{ tab.count }}
                </span>
              </button>
            </div>

            <!-- Refresh Tickets Button -->
            <button
              @click="handleManualRefreshTickets"
              :disabled="isRefreshingList"
              class="p-2.5 min-h-[44px] min-w-[44px] rounded-xl border border-slate-300 hover:bg-slate-50 text-slate-600 hover:text-slate-900 transition-colors flex items-center justify-center disabled:opacity-50 shrink-0 cursor-pointer active:scale-95 touch-manipulation shadow-2xs"
              title="Refresh tickets list"
            >
              <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" :class="{ 'animate-spin text-emerald-600': isRefreshingList }" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
              </svg>
            </button>

            <!-- New Request -->
            <div
              v-if="!isUserVerified"
              data-tour="user-btn-new-ticket"
              class="flex items-center justify-center gap-2 px-4 py-2.5 bg-slate-100 text-slate-600 font-bold rounded-xl border border-slate-300 text-xs sm:text-sm whitespace-nowrap min-h-[44px]"
              title="ID verification pending"
            >
              <svg class="h-4 w-4 text-amber-600 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
              </svg>
              <span>ID Verification Pending</span>
            </div>
            <button
              v-else
              data-tour="user-btn-new-ticket"
              @click="handleNewRequestClick"
              :class="[
                'flex items-center justify-center gap-2 px-5 py-3 font-black rounded-xl transition-colors active:scale-95 text-sm sm:text-base whitespace-nowrap min-h-[44px] cursor-pointer shadow-sm',
                awaitingRatingCount > 0
                  ? 'bg-amber-500 hover:bg-amber-600 text-white shadow-amber-500/25 ring-2 ring-amber-400/50'
                  : 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-emerald-600/20'
              ]"
              :title="awaitingRatingCount > 0 ? 'Policy: Rate previous jobs before requesting new service' : 'Submit new service request'"
            >
              <svg v-if="awaitingRatingCount === 0" xmlns="http://www.w3.org/2000/svg" class="h-4.5 w-4.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="3" d="M12 4v16m8-8H4" />
              </svg>
              <span v-else class="text-base leading-none" aria-hidden="true">★</span>
              <span>{{ awaitingRatingCount > 0 ? 'New Request (Rating Required)' : 'New Request' }}</span>
            </button>
          </div>
        </div>

        <!-- Action Required Callout Banner (Awaiting Rating) -->
        <div
          v-if="awaitingRatingCount > 0"
          class="p-4 sm:p-5 bg-gradient-to-r from-amber-500/15 via-amber-500/10 to-amber-50/50 border-2 border-amber-300 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-xs animate-fade-in"
        >
          <div class="flex items-start sm:items-center gap-3">
            <div class="w-10 h-10 rounded-xl bg-amber-500 text-white flex items-center justify-center shrink-0 shadow-sm shadow-amber-500/30 font-black text-lg">
              ★
            </div>
            <div>
              <div class="flex items-center gap-2 mb-0.5">
                <span class="px-2 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-amber-200 text-amber-900 border border-amber-300">
                  Action Required
                </span>
                <span class="text-xs font-mono font-bold text-amber-900">
                  {{ awaitingRatingCount }} Service Ticket{{ awaitingRatingCount > 1 ? 's' : '' }} Ready
                </span>
              </div>
              <p class="text-xs sm:text-sm font-bold text-slate-900 leading-snug">
                Your service job has been finished by staff. Please complete your rating evaluation to close and archive the ticket.
              </p>
            </div>
          </div>
          <button
            type="button"
            @click="focusAwaitingRatingTicket"
            class="px-4 py-2.5 bg-amber-500 hover:bg-amber-600 active:scale-95 text-white font-black text-xs uppercase tracking-wider rounded-xl transition-colors shadow-sm shrink-0 flex items-center justify-center gap-1.5 cursor-pointer self-start sm:self-center"
          >
            <span>Rate Now</span>
            <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M14 5l7 7m0 0l-7 7m7-7H3" />
            </svg>
          </button>
        </div>

        <!-- Error Banner -->
        <div
          v-if="loadError"
          role="alert"
          class="p-4 bg-rose-50 border border-rose-200 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-3"
        >
          <p class="text-sm font-semibold text-rose-900">{{ loadError }}</p>
          <button
            type="button"
            @click="fetchTickets(true)"
            class="min-h-[40px] px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-black uppercase tracking-wider shrink-0 cursor-pointer"
          >
            Retry
          </button>
        </div>

        <!-- ===================== LOADING SKELETON ===================== -->
        <div v-if="isInitialLoading" class="space-y-3.5" aria-busy="true" aria-label="Loading your service tickets">
          <div v-for="n in 3" :key="n" class="bg-white border border-slate-200 rounded-2xl p-6 animate-pulse space-y-3">
            <div class="flex items-center gap-2">
              <div class="h-5 w-28 bg-slate-200 rounded"></div>
              <div class="h-5 w-16 bg-slate-200 rounded"></div>
              <div class="h-6 w-28 bg-slate-100 rounded-full ml-auto"></div>
            </div>
            <div class="h-5 w-2/3 bg-slate-200 rounded"></div>
            <div class="flex gap-2">
              <div class="h-6 w-36 bg-slate-100 rounded-lg"></div>
              <div class="h-6 w-36 bg-slate-100 rounded-lg"></div>
            </div>
          </div>
        </div>

        <!-- ===================== EMPTY STATE ===================== -->
        <div v-else-if="filteredTickets.length === 0" data-tour="user-empty-state" class="bg-white border border-slate-300 rounded-2xl p-12 sm:p-16 flex flex-col items-center text-center shadow-sm">
          <div class="w-16 h-16 bg-slate-100 border border-slate-300 rounded-2xl flex items-center justify-center mb-5">
            <svg xmlns="http://www.w3.org/2000/svg" class="h-8 w-8 text-slate-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M15 5v2m0 4v2m0 4v2M5 5a2 2 0 00-2 2v3a2 2 0 110 4v3a2 2 0 002 2h14a2 2 0 002-2v-3a2 2 0 110-4V7a2 2 0 00-2-2H5z" />
            </svg>
          </div>
          <p class="text-lg font-black text-slate-900 mb-1">No tickets found</p>
          <p class="text-sm text-slate-600 font-medium mb-6">
            {{ searchQuery || statusFilter !== 'all' ? 'Try adjusting your search or filters.' : 'Submit your first service request to get started.' }}
          </p>
          <button
            v-if="searchQuery || statusFilter !== 'all'"
            type="button"
            @click="searchQuery = ''; debouncedSearchQuery = ''; statusFilter = 'all'"
            class="px-5 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold rounded-xl text-sm transition-colors min-h-[44px] cursor-pointer"
          >
            Clear Filters
          </button>
          <button
            v-else-if="isUserVerified"
            type="button"
            @click="handleNewRequestClick"
            class="px-6 py-3 bg-emerald-600 text-white font-black rounded-xl text-sm sm:text-base hover:bg-emerald-700 transition-colors min-h-[44px] cursor-pointer"
          >
            New Service Request
          </button>
        </div>

        <!-- ===================== TICKET CARDS ===================== -->
        <div v-else class="space-y-3.5">
          <UserTicketCard
            v-for="ticket in paginatedTickets"
            :key="ticket.id"
            :ticket="ticket"
            :highlighted-ticket="highlightedTicket"
            :rating-ticket-id="ratingTicketId"
            v-model:satisfaction-form="satisfactionForm"
            :completion-options="completionOptions"
            :rating-criteria="ratingCriteria"
            :is-form-valid="isFormValid"
            :is-submitting-feedback="isSubmittingFeedback"
            :close-ticket="closeTicket"
            :format-date="formatDate"
            :get-criteria-desc="getCriteriaDesc"
            :get-rating-label="getRatingLabel"
            :get-status-accent="getStatusAccent"
            :get-status-badge="getStatusBadge"
            :get-status-dot="getStatusDot"
            :get-step-fill="getStepFill"
            :get-steps="getSteps"
            :handle-materials-confirmed="handleMaterialsConfirmed"
            :is-feedback-eligible="isFeedbackEligible"
            :is-incident-ticket="isIncidentTicket"
            :is-ocular-notation="isOcularNotation"
            :is-unscheduled-ticket="isUnscheduledTicket"
            :open-timeline="openTimeline"
            :prompt-cancel-ticket="promptCancelTicket"
            :toggle-rating-form="toggleRatingForm"
          />

          <!-- Pagination Bar for Tickets -->
          <div v-if="filteredTickets.length > 0" class="flex flex-col sm:flex-row items-center justify-between gap-3 p-4 bg-white rounded-2xl border border-slate-200 shadow-xs text-xs text-slate-500">
            <div>
              Showing <strong class="text-slate-800">{{ ((currentPage - 1) * perPage) + 1 }}</strong> to
              <strong class="text-slate-800">{{ Math.min(currentPage * perPage, filteredTickets.length) }}</strong> of
              <strong class="text-slate-800">{{ filteredTickets.length }}</strong> requests
            </div>

            <div class="flex items-center gap-1">
              <button
                type="button"
                @click="currentPage = 1"
                :disabled="currentPage === 1"
                class="px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed font-bold cursor-pointer"
                title="First Page"
              >
                «
              </button>
              <button
                type="button"
                @click="currentPage--"
                :disabled="currentPage === 1"
                class="px-3 py-1.5 rounded-lg border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed font-bold cursor-pointer"
              >
                ‹ Prev
              </button>

              <span class="px-3 py-1.5 rounded-lg bg-emerald-50 text-emerald-700 font-extrabold border border-emerald-200">
                Page {{ currentPage }} of {{ totalPages }}
              </span>

              <button
                type="button"
                @click="currentPage++"
                :disabled="currentPage === totalPages"
                class="px-3 py-1.5 rounded-lg border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed font-bold cursor-pointer"
              >
                Next ›
              </button>
              <button
                type="button"
                @click="currentPage = totalPages"
                :disabled="currentPage === totalPages"
                class="px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed font-bold cursor-pointer"
                title="Last Page"
              >
                »
              </button>
            </div>
          </div>
        </div>

        <!-- ===================== TIMELINE MODAL ===================== -->
        <UserTicketTimelineModal
          :selected-ticket="selectedTicket"
          :is-manual-syncing="isManualSyncing"
          :sync-degraded="syncDegraded"
          :show-digital-form="showDigitalForm"
          :close-timeline="closeTimeline"
          :download-attachment="downloadAttachment"
          :format-date="formatDate"
          :format-date-time="formatDateTime"
          :get-active-dot="getActiveDot"
          :get-active-step-badge="getActiveStepBadge"
          :get-status-badge="getStatusBadge"
          :get-status-bg="getStatusBg"
          :get-status-color="getStatusColor"
          :get-status-dot="getStatusDot"
          :get-step-description="getStepDescription"
          :get-steps="getSteps"
          :handle-materials-confirmed="handleMaterialsConfirmed"
          :is-feedback-eligible="isFeedbackEligible"
          :is-incident-ticket="isIncidentTicket"
          :is-ocular-notation="isOcularNotation"
          :is-step-active="isStepActive"
          :is-step-completed="isStepCompleted"
          :is-unscheduled-ticket="isUnscheduledTicket"
          :prompt-cancel-ticket="promptCancelTicket"
          :sync-open-ticket="syncOpenTicket"
          :trigger-rating-from-modal="triggerRatingFromModal"
          @toggle-digital-form="showDigitalForm = !showDigitalForm"
        />

      </div>

      <!-- Toast Notification -->
      <Teleport to="body">
        <Transition name="modal">
          <div v-if="showToast" class="fixed bottom-6 right-6 z-[200] max-w-sm animate-fade-in">
            <div class="bg-emerald-600 text-white px-5 py-3.5 rounded-xl shadow-xl shadow-emerald-600/20 flex items-start gap-3">
              <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 shrink-0 mt-0.5 text-emerald-100" viewBox="0 0 20 20" fill="currentColor">
                <path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clip-rule="evenodd" />
              </svg>
              <p class="text-sm font-medium leading-relaxed">{{ toastMessage }}</p>
            </div>
          </div>
        </Transition>
      </Teleport>

      <!-- Cancel Request Confirmation Modal -->
      <UserCancelTicketModal
        :show-cancel-modal="showCancelModal"
        :ticket-to-cancel="ticketToCancel"
        v-model:cancellation-reason="cancellationReason"
        :is-cancelling="isCancelling"
        :execute-cancel-ticket="executeCancelTicket"
        @close="showCancelModal = false"
      />
      <!-- Document & Attachment Viewer Modal -->
      <DocumentViewerModal
        v-model:isOpen="viewerModal.isOpen"
        :title="viewerModal.title"
        :fileName="viewerModal.fileName"
        :fileBlob="viewerModal.fileBlob"
        :fileUrl="viewerModal.fileUrl"
      />
    </template>
  </MainLayout>
</template>

<script setup>
import { ref, reactive, computed, watch, onMounted, onUnmounted } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import MainLayout from '@/layouts/DashboardPageShell.vue';
import DocumentViewerModal from '@/components/DocumentViewerModal.vue';
import UserTicketCard from './components/UserTicketCard.vue';
import UserTicketTimelineModal from './components/UserTicketTimelineModal.vue';
import UserCancelTicketModal from './components/UserCancelTicketModal.vue';
import { debounce } from '@/utils/debounce';
import { parseDateLocal } from '@/utils/workCalendar';
import { useAuthStore } from '@/stores/auth';
import { useNetworkStatus } from '@/utils/networkMonitor';
import { fetchTicket, fetchMyRequests, cancelTicket } from '@/api/tickets';
import { submitFeedback } from '@/api/feedback';
import { handleAttachmentClick } from '@/utils/attachmentHelper';
import { toast } from 'vue3-toastify';
import { fireSwal } from '@/utils/swal';
import {
  isBorrowingService,
  BORROWING_STEPS,
  getBorrowingCurrentStep,
  getBorrowingStepDescription,
  getBorrowingStatusLabel,
} from '@/utils/borrowing';
import { hasOcularInspectionCompleted, isTicketUnderInspection } from '@/utils/requiredMaterials';
import {
  isFeedbackEligible as checkFeedbackEligible,
  isTicketActionRequired,
  validateEvaluationForm,
  getRequesterActionItems,
} from '@/utils/userRatingPolicy';

const router = useRouter();

const isUserVerified = computed(() => {
  const v = authStore.user?.is_verified;
  return v === 1 || v === true || v === '1';
});

const isInitialLoading = ref(true);
const loadError = ref('');

const emitRequesterTicketsChanged = () => {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('gso:requester-tickets-changed', {
      detail: { actionCount: getRequesterActionItems(tickets.value).length },
    }));
  }
};

const { onReconnected } = useNetworkStatus();
const isSyncingTicket = ref(false);
const isManualSyncing = ref(false);
const isBackgroundSyncing = ref(false);
const syncDegraded = ref(false);
const lastSyncedAt = ref(Date.now());
let modalSyncTimer = null;
let modalRetryTimer = null;
let ticketsRetryTimer = null;
let ticketsRetryAttempts = 0;
let fetchTicketsStartTime = 0;
let unregisterReconnected = null;

const formatDate = (dateStr) => {
  if (!dateStr) return 'N/A';
  const parsed = parseDateLocal(dateStr);
  if (!parsed || isNaN(parsed.getTime())) return dateStr;
  return parsed.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
};

const formatDateTime = (dateStr) => {
  if (!dateStr) return 'N/A';
  const parsed = new Date(dateStr);
  if (isNaN(parsed.getTime())) return dateStr;
  return parsed.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
};

const authStore = useAuthStore();

const ratingTicketId = ref(null);
const showToast = ref(false);
const toastMessage = ref('');

const viewerModal = reactive({
  isOpen: false,
  title: '',
  fileName: '',
  fileBlob: null,
  fileUrl: '',
});

const toggleRatingForm = (ticket) => {
  if (ratingTicketId.value === ticket.ticketId) {
    ratingTicketId.value = null;
  } else {
    ratingTicketId.value = ticket.ticketId;
    resetForm();
  }
};

const triggerRatingFromModal = (ticket) => {
  const targetId = ticket.ticketId || ticket.id;
  // Ensure status filter includes the resolved ticket
  if (statusFilter.value !== 'all' && statusFilter.value !== 'resolved') {
    statusFilter.value = 'all';
  }
  // Clear search if it hides the target ticket
  if (searchQuery.value && !String(targetId).toLowerCase().includes(searchQuery.value.toLowerCase())) {
    searchQuery.value = '';
    debouncedSearchQuery.value = '';
  }
  closeTimeline();
  ratingTicketId.value = targetId;
  resetForm();

  setTimeout(() => {
    const matchIdx = filteredTickets.value.findIndex(t => String(t.ticketId || t.id).toLowerCase() === String(targetId).toLowerCase());
    if (matchIdx !== -1) {
      currentPage.value = Math.floor(matchIdx / perPage.value) + 1;
    }
    setTimeout(() => {
      const el = document.getElementById(targetId);
      el?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }, 50);
  }, 100);
};


const isIncidentTicket = (t) => {
  if (!t) return false;
  return Boolean(
    t.service === 'Incident Report' ||
    t.service_type === 'Incident Report' ||
    t.title === 'Incident Report' ||
    t.unit === 'SSU' ||
    t.unit_name === 'SSU' ||
    Number(t.unit_id) === 3
  );
};

const isUnscheduledTicket = (t) => {
  if (!t) return true;
  if (isIncidentTicket(t)) return true;
  if (isBorrowingService(t)) return true;
  const status = String(t.status || '').toLowerCase();
  if (['pending', 'declined', 'cancelled'].includes(status)) return true;
  return (!t.assignment?.working_days && !t.project_working_days && !t.working_days && !t.workingDays);
};

const isOcularNotation = (text) => {
  if (!text) return false;
  const lower = String(text).toLowerCase();
  return lower.includes('ocular inspection') || lower.includes('[ocular inspection');
};

const isInternalStaffDocument = (fileName) => {
  if (!fileName) return false;
  const name = String(fileName).toLowerCase().replace(/[-_]/g, ' ');
  return (
    name.includes('job order') ||
    name.includes('job request form') ||
    name.includes('joborder') ||
    name.includes('work order') ||
    name.includes('receipt slip') ||
    name.includes('material slip') ||
    name.includes('materials slip') ||
    name.includes('accomplishment report') ||
    name.includes('accomplishment')
  );
};

// ---- Document & Attachment Preview ----
const downloadAttachment = async (att) => {
  await handleAttachmentClick(att, (blob, att) => {
    viewerModal.title = att.file_name || 'Document Attachment';
    viewerModal.fileName = att.file_name || 'attachment.pdf';
    viewerModal.fileBlob = blob;
    viewerModal.fileUrl = '';
    viewerModal.isOpen = true;
  });
};

// ---- Route highlight ----
const route            = useRoute();
const highlightedTicket = ref(null);

// ---- Data ----
const userName = ref('');
const tickets  = ref([]);

const mapTicketData = (t) => {
  const isIncident = isIncidentTicket(t);
  const isUnscheduled = isUnscheduledTicket(t);
  const rawWorkingDays = !isUnscheduled ? (Number(t.working_days || t.project_working_days || t.assignment?.working_days) || null) : null;
  const extensionDays = !isUnscheduled ? (Number(t.extension_days) || 0) : 0;

  const detailObj = t.details || {};

  // Incident particulars for SSU Incident Reports
  const rawIncidents = detailObj.incidents || t.incidents || [];
  const incTypesList = Array.isArray(rawIncidents)
    ? [...rawIncidents]
    : (rawIncidents ? [rawIncidents] : []);
  const otherInc = detailObj.other_incident || t.other_incident || t.otherIncident || '';
  if (otherInc && !incTypesList.includes(otherInc)) {
    incTypesList.push(otherInc);
  }
  const resolvedIncidentType = incTypesList.length > 0
    ? incTypesList.join(', ')
    : (t.incident_type || t.incidentType || (t.title && t.title !== 'Incident Report' ? t.title : '') || (isIncident ? 'Security Incident' : ''));

  const resolvedWhen = detailObj.when_occurred || detailObj.when || t.when_occurred || t.when || (t.submitted_at ? formatDate(t.submitted_at) : '');
  const resolvedWhere = detailObj.where_occurred || detailObj.where || t.where_occurred || t.location || t.where || (t.office_room ? `Room ${t.office_room}` : '');
  const resolvedHow = detailObj.how_narrative || detailObj.how || t.how_narrative || t.how || t.description || '';
  const resolvedWho = detailObj.who_involved || detailObj.who || t.who_involved || t.who || '';
  const rawIssues = detailObj.information || t.information || detailObj.incidentIssues || [];
  const resolvedIssues = Array.isArray(rawIssues) ? rawIssues.join(', ') : (rawIssues || '');
  const rawRoles = detailObj.roles || t.roles || [];
  const resolvedRoles = Array.isArray(rawRoles) ? rawRoles.join(', ') : (rawRoles || '');

  return {
    id: t.id,
    ticketId: t.id,
    title: t.title,
    service: t.service_type,
    unit: t.unit_code,
    description: t.description,
    status: t.status,
    statusLabel: isBorrowingService(t) ? getBorrowingStatusLabel(t) : t.status_label,
    date: new Date(t.completed_at || t.submitted_at || t.updated_at || Date.now()).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
    requestedBy: userName.value || t.requester || t.requestedBy || (t.user ? `${t.user.first_name || ''} ${t.user.last_name || ''}`.trim() : '') || (t.first_name || t.last_name ? `${t.first_name || ''} ${t.last_name || ''}`.trim() : '') || 'User',
    contact_number: t.contact_number || t.requester_contact || t.user?.contact_number || 'N/A',
    location: t.location,
    office_room: t.office_room,
    attachments: (t.attachments || []).filter(att => !isInternalStaffDocument(att.file_name)),
    declineReason: t.decline_reason || t.cancellation_reason || '',
    cancellationReason: t.cancellation_reason || (t.status === 'cancelled' ? t.decline_reason : '') || '',
    // SSU Incident particulars
    incident_type:        resolvedIncidentType,
    incidentTypes:        incTypesList,
    when:                 resolvedWhen,
    where:                resolvedWhere,
    how:                  resolvedHow,
    who:                  resolvedWho,
    incident_issues:      resolvedIssues,
    incident_roles:       resolvedRoles,
    reporter_name:        detailObj.reportedBy?.printedName || detailObj.reporter_name || t.reporter_name || '',
    currentStep: (() => {
      if (isBorrowingService(t)) {
        return getBorrowingCurrentStep(t);
      }
      const rawStep = parseInt(t.current_step, 10);
      const isClosedOrResolved = ['closed', 'completed', 'resolved'].includes(t.status);
      const isSsu = t.unit === 'SSU' || t.unit_code === 'SSU' || t.unit_id === 3;
      if (isClosedOrResolved) {
        return Math.max(rawStep || 0, isSsu ? (['closed', 'completed'].includes(t.status) ? 5 : 4) : 7);
      }
      if (isSsu) {
        if (!rawStep || isNaN(rawStep)) {
          if (t.status === 'approved') return 3;
          if (t.status === 'processing') return 4;
          return 2;
        }
        return Math.min(rawStep, 5);
      }
      // FGMU & LEAU Job Requests (7 Steps: Digital Submission, Ticket Creation, Ocular Inspection, Admin Approval, Dispatch & Schedule, Job Started, Job Finished)
      if (t.status === 'processing') {
        const hasStarted = rawStep >= 5 || t.status === 'in_progress' || Boolean(t.assignment?.started_at || t.project_actual_start);
        return hasStarted ? 6 : 5;
      }
      if (t.status === 'approved') {
        return 5;
      }
      if (hasOcularInspectionCompleted(t)) {
        return 4;
      }
      if (isTicketUnderInspection(t) || rawStep >= 3) {
        return 3;
      }
      return 2;
    })(),
    borrowing: t.borrowing || null,
    assignment: t.assignment || null,
    assignments: t.assignments || [],
    assignedWorker: isUnscheduled ? null : (t.assignment?.personnel_name || t.assigned_worker || (t.assignments?.[0]?.assigned_to_name) || null),
    assignedProfession: isUnscheduled ? null : (t.assignment?.specialty || t.assignment?.profession || (t.assignments?.[0]?.specialty) || null),
    assignedContact: isUnscheduled ? null : (t.assignment?.personnel_contact || null),
    details: t.details || null,
    feedback: t.feedback || null,
    materials: t.materials || [],
    total_material_cost: t.total_material_cost || 0,
    submitted_at: t.submitted_at,
    completed_at: t.completed_at || null,
    implementationDate: (!isUnscheduled && (t.assignment?.implementation_date || t.implementation_date))
      ? formatDate(t.assignment?.implementation_date || t.implementation_date)
      : null,
    extension_days: extensionDays,
    extension_reason: isUnscheduled ? '' : (t.extension_reason || ''),
    extended_completion_date: isUnscheduled ? null : (t.extended_completion_date || null),
    is_extended: !isUnscheduled && (Boolean(t.is_extended) || (extensionDays > 0) || Boolean(t.extended_completion_date)),
    target_completion_date: isUnscheduled ? null : (t.target_completion_date || t.extended_completion_date || null),
    effective_target_date: isUnscheduled ? null : (t.effective_target_date || t.target_completion_date || t.extended_completion_date || null),
    base_working_days: rawWorkingDays,
    total_working_days: rawWorkingDays ? (rawWorkingDays + extensionDays) : null,
    workingDays: rawWorkingDays ? (rawWorkingDays + extensionDays) : null,
    working_days: rawWorkingDays,
    isClosed: t.status === 'completed' || t.status === 'closed',
    accomplishment_report_path: t.accomplishment_report_path || null,
    accomplishment_notes: t.accomplishment_notes || '',
    verification_status: t.verification_status || 'pending_report',
    verified_at: t.verified_at || null,
    is_emergency: Boolean(t.is_emergency),
    is_vip: Boolean(t.is_vip),
    is_approval_delayed: Boolean(Number(t.is_approval_delayed) === 1 || t.is_approval_delayed === true),
    approval_delay_reason: t.approval_delay_reason || '',
    approval_delayed_at: t.approval_delayed_at || null,
    required_materials: Array.isArray(t.required_materials) ? t.required_materials : [],
    required_materials_status: t.required_materials_status || 'none',
    required_materials_notes: t.required_materials_notes || '',
    required_materials_requested_at: t.required_materials_requested_at || null,
    required_materials_confirmed_at: t.required_materials_confirmed_at || null,
    requestor_materials_note: t.requestor_materials_note || '',
    is_recategorized: Boolean(Number(t.is_recategorized) === 1 || t.is_recategorized === true),
    original_service_type: t.original_service_type || null,
    recategorization_reason: t.recategorization_reason || '',
    recategorized_at: t.recategorized_at || null,
    // Notation / Recommendation fields
    isUnderInvestigation: Number(t.is_under_investigation) === 1,
    staff_notation:       t.staff_notation || t.ssu_notation || t.notation || '',
    ssu_notation:         t.ssu_notation || t.staff_notation || '',
    hasNotation:          Boolean(t.staff_notation || t.ssu_notation || t.notation),
    notation:             (t.staff_notation || t.ssu_notation || t.notation || '').trim(),
    actionsTaken:         (t.staff_notation || t.ssu_notation || t.notation || '').trim(),
  };
};

// Dedicated Single-Ticket Live Synchronization with fault tolerance
const syncOpenTicket = async (targetId = null, { manual = false, silent: _silent = false } = {}) => {
  const tId = targetId || selectedTicket.value?.ticketId || selectedTicket.value?.id;
  if (!tId) return;

  if (manual) {
    if (isManualSyncing.value) return;
    isManualSyncing.value = true;
  } else {
    // Background heartbeat / silent sync: run without interfering with UI
    if (isBackgroundSyncing.value || isManualSyncing.value) return;
    isBackgroundSyncing.value = true;
  }
  isSyncingTicket.value = manual;

  const start = Date.now();
  try {
    const res = await fetchTicket(tId);
    const rawTicket = res.data?.data?.ticket;
    if (rawTicket) {
      const mapped = mapTicketData(rawTicket);
      selectedTicket.value = mapped;

      const curId = String(tId);
      const idx = tickets.value.findIndex(t => String(t.ticketId || t.id) === curId);
      if (idx !== -1) {
        tickets.value[idx] = mapped;
      } else {
        tickets.value.unshift(mapped);
      }
      lastSyncedAt.value = Date.now();
      syncDegraded.value = false;
      if (modalRetryTimer) {
        clearTimeout(modalRetryTimer);
        modalRetryTimer = null;
      }
      if (manual) {
        toast.success('Ticket status synced');
      }
    }
  } catch (err) {
    console.warn(`[User_Tickets] Failed to sync ticket #${tId}:`, err?.message || err);
    syncDegraded.value = true;
    if (manual) {
      toast.warning('Network slow: unable to reach server. Retrying...');
    }
    // Auto-retry single ticket sync while modal is open
    if (selectedTicket.value && !modalRetryTimer) {
      modalRetryTimer = setTimeout(() => {
        modalRetryTimer = null;
        if (selectedTicket.value) {
          syncOpenTicket(tId, { silent: true });
        }
      }, 2000);
    }
  } finally {
    if (manual) {
      const elapsed = Date.now() - start;
      if (elapsed < 400) {
        await new Promise(r => setTimeout(r, 400 - elapsed));
      }
      isManualSyncing.value = false;
      isSyncingTicket.value = false;
    } else {
      isBackgroundSyncing.value = false;
    }
  }
};

const isRefreshingList = ref(false);
const handleManualRefreshTickets = async () => {
  if (isRefreshingList.value) return;
  isRefreshingList.value = true;
  const start = Date.now();
  try {
    await fetchTickets(true);
    toast.success('Page refreshed');
  } catch {
    toast.warning('Refresh took longer than expected due to network issues.');
  } finally {
    const elapsed = Date.now() - start;
    if (elapsed < 500) {
      await new Promise(r => setTimeout(r, 500 - elapsed));
    }
    isRefreshingList.value = false;
  }
};

const scheduleTicketsRetry = () => {
  if (ticketsRetryTimer) return;
  ticketsRetryAttempts++;
  const delayMs = Math.min(2000 * Math.pow(1.4, ticketsRetryAttempts - 1), 7000);
  console.info(`[User_Tickets] Scheduling resilient retry in ${Math.round(delayMs)}ms (attempt ${ticketsRetryAttempts})...`);
  ticketsRetryTimer = setTimeout(() => {
    ticketsRetryTimer = null;
    if (isTicketsAlive && !document.hidden) {
      fetchTickets(true);
    }
  }, delayMs);
};

const fetchTickets = async (force = false) => {
  // If forced (e.g. on network restored or manual refresh), abort any hanging in-flight request
  if (force) {
    try {
      ticketsAbort?.abort('Superseded by forced tickets fetch');
    } catch { /* noop */ }
    isFetchingTickets = false;
  } else if (isFetchingTickets) {
    // If request has been hanging for more than 8 seconds, abort zombie request
    if (Date.now() - fetchTicketsStartTime > 8000) {
      try {
        ticketsAbort?.abort('Aborting timed-out tickets fetch');
      } catch { /* noop */ }
      isFetchingTickets = false;
    } else {
      return;
    }
  }

  isFetchingTickets = true;
  fetchTicketsStartTime = Date.now();
  const requestId = ++ticketsRequestSeq;
  ticketsAbort = new AbortController();

  try {
    const activeRes = await fetchMyRequests({ signal: ticketsAbort.signal });
    if (requestId !== ticketsRequestSeq || !isTicketsAlive) return;

    ticketsRetryAttempts = 0;
    if (ticketsRetryTimer) {
      clearTimeout(ticketsRetryTimer);
      ticketsRetryTimer = null;
    }
    syncDegraded.value = false;
    loadError.value = '';

    const activeList = activeRes.data?.data?.tickets || [];
    tickets.value = activeList.map(mapTicketData);
    emitRequesterTicketsChanged();

    // Update the timeline modal ticket if it is currently open (type-safe comparison)
    if (selectedTicket.value) {
      const curId = String(selectedTicket.value.ticketId || selectedTicket.value.id);
      const updated = tickets.value.find(t => String(t.ticketId || t.id) === curId);
      if (updated) {
        selectedTicket.value = updated;
      } else {
        // Ticket is no longer in active list (e.g. completed or transitioned), sync it directly!
        syncOpenTicket(curId, { silent: true });
      }
    }
    handleRouteTicket();
  } catch (error) {
    if (error?.code === 'ERR_CANCELED' || error?.name === 'CanceledError' || error?.name === 'AbortError') return;
    console.warn('[User_Tickets] Failed to fetch tickets:', error?.message || error);
    syncDegraded.value = true;
    loadError.value = 'Unable to load your latest tickets. Retrying automatically...';
    scheduleTicketsRetry();
  } finally {
    isFetchingTickets = false;
    isInitialLoading.value = false;
  }
};

const handleMaterialsConfirmed = (payload) => {
  if (!payload?.ticketId) return;
  const targetId = String(payload.ticketId);
  const patchTicket = (t) => ({
    ...t,
    is_approval_delayed: false,
    statusLabel: payload.status_label || t.statusLabel,
    required_materials_status: 'requestor_ready',
    required_materials_confirmed_at: payload.required_materials_confirmed_at || t.required_materials_confirmed_at,
    requestor_materials_note: payload.requestor_materials_note ?? t.requestor_materials_note,
    required_materials: Array.isArray(payload.required_materials) ? payload.required_materials : t.required_materials,
  });

  tickets.value = tickets.value.map((t) =>
    String(t.ticketId || t.id) === targetId ? patchTicket(t) : t
  );
  if (selectedTicket.value && String(selectedTicket.value.ticketId || selectedTicket.value.id) === targetId) {
    selectedTicket.value = patchTicket(selectedTicket.value);
  }
  fetchTickets(true);
};

let pollingInterval = null;
let handledRouteQueryKey = null;
let isFetchingTickets = false;
let ticketsRequestSeq = 0;
let ticketsAbort = null;
let isTicketsAlive = true;

const clearRouteQueryTicket = () => {
  if (route.query.ticket || route.query.ticketId || route.query.highlight || route.query._t) {
    const nextQuery = { ...route.query };
    delete nextQuery.ticket;
    delete nextQuery.ticketId;
    delete nextQuery.highlight;
    delete nextQuery._t;
    router.replace({ query: nextQuery }).catch(() => {});
  }
};

const handleRouteTicket = () => {
  const target = route.query.ticket || route.query.ticketId || route.query.highlight;
  const triggerKey = target ? `${target}_${route.query._t || 'init'}` : null;

  if (!target) {
    handledRouteQueryKey = null;
    return;
  }

  // Prevent auto-reopening the same routed notification ticket once handled
  if (handledRouteQueryKey === triggerKey) {
    return;
  }

  highlightedTicket.value = target;
  statusFilter.value = 'all';
  searchQuery.value = target;
  debouncedSearchQuery.value = target;

  const match = tickets.value.find(t =>
    String(t.ticketId || t.id).toLowerCase() === String(target).toLowerCase()
  );

  if (match) {
    handledRouteQueryKey = triggerKey;
    const matchIdx = filteredTickets.value.findIndex(t => String(t.ticketId || t.id).toLowerCase() === String(target).toLowerCase());
    if (matchIdx !== -1) {
      currentPage.value = Math.floor(matchIdx / perPage.value) + 1;
    }
    if (!selectedTicket.value) {
      if (isFeedbackEligible(match) && !match.isClosed) {
        ratingTicketId.value = match.ticketId;
        resetForm();
        setTimeout(() => {
          const el = document.getElementById(match.ticketId);
          el?.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }, 150);
      } else {
        openTimeline(match);
      }
    }
  } else if (tickets.value.length > 0) {
    // If ticket is not in active requests, it's completed/closed; redirect to completed tickets
    handledRouteQueryKey = triggerKey;
    router.replace({
      path: '/user/completed-tickets',
      query: { ticket: target, ticketId: target, highlight: target, _t: Date.now() }
    }).catch(() => {});
    return;
  }

  setTimeout(() => {
    const el = document.getElementById(target);
    el?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }, 300);
};

watch(() => [route.query.ticket, route.query.ticketId, route.query.highlight, route.query._t], () => {
  handleRouteTicket();
});

const handleNetworkRestored = () => {
  console.info('[User_Tickets] Network restored event detected. Forcing immediate synchronization...');
  fetchTickets(true);
  if (selectedTicket.value) {
    syncOpenTicket(selectedTicket.value.ticketId || selectedTicket.value.id, { silent: true });
  }
};

let lastFocusRefreshAt = 0;
const handleFocusOrVisibility = () => {
  if (typeof document !== 'undefined' && document.visibilityState === 'visible') {
    const now = Date.now();
    if (now - lastFocusRefreshAt < 3000) return;
    lastFocusRefreshAt = now;
    fetchTickets(true);
    if (selectedTicket.value) {
      syncOpenTicket(selectedTicket.value.ticketId || selectedTicket.value.id, { silent: true });
    }
  }
};

const handleRouteStatusFilter = () => {
  const raw = String(route.query.status || '').toLowerCase().trim();
  if (!raw) return;
  const allowed = ['all', 'action_required', 'pending', 'approved', 'processing', 'resolved', 'completed', 'cancelled'];
  if (allowed.includes(raw)) {
    statusFilter.value = raw;
  }
};

const handleKeydown = (e) => {
  if (e.key === 'Escape') {
    if (showCancelModal.value) {
      showCancelModal.value = false;
    } else if (selectedTicket.value) {
      closeTimeline();
    }
  }
};

watch(() => route.query.status, () => {
  handleRouteStatusFilter();
});

onMounted(() => {
  isTicketsAlive = true;
  handleRouteStatusFilter();
  handleRouteTicket();

  userName.value = authStore.user?.first_name || authStore.fullName || 'User';

  fetchTickets(true);
  pollingInterval = setInterval(() => {
    if (document.hidden) return;
    fetchTickets();
  }, 45000);

  // Tab Focus & Visibility change recovery (3s shared cooldown prevents double-fire)
  window.addEventListener('focus', handleFocusOrVisibility);
  document.addEventListener('visibilitychange', handleFocusOrVisibility);
  window.addEventListener('keydown', handleKeydown);

  // Single reconnect handler (networkMonitor already listens to browser 'online')
  unregisterReconnected = onReconnected(() => {
    handleNetworkRestored();
  });
});

onUnmounted(() => {
  isTicketsAlive = false;
  ticketsRequestSeq++;
  try {
    ticketsAbort?.abort('User tickets unmounted');
  } catch { /* noop */ }
  isFetchingTickets = false;
  window.removeEventListener('focus', handleFocusOrVisibility);
  document.removeEventListener('visibilitychange', handleFocusOrVisibility);
  window.removeEventListener('keydown', handleKeydown);
  if (unregisterReconnected) unregisterReconnected();
  if (pollingInterval) clearInterval(pollingInterval);
  if (modalSyncTimer) clearInterval(modalSyncTimer);
  if (modalRetryTimer) clearTimeout(modalRetryTimer);
  if (ticketsRetryTimer) clearTimeout(ticketsRetryTimer);
});

// ---- Filtering & Pagination ----
const searchQuery  = ref('');
const debouncedSearchQuery = ref('');
const statusFilter = ref('all');
const currentPage = ref(1);
const perPage = ref(8);

const updateDebouncedSearch = debounce((val) => {
  debouncedSearchQuery.value = val;
}, 200);

watch(searchQuery, (val) => {
  updateDebouncedSearch(val);
});

const statusCounts = computed(() => ({
  all:             tickets.value.length,
  action_required: tickets.value.filter(t => isTicketActionRequired(t)).length,
  pending:         tickets.value.filter(t => t.status === 'pending').length,
  approved:        tickets.value.filter(t => t.status === 'approved').length,
  processing:      tickets.value.filter(t => t.status === 'processing').length,
  resolved:        tickets.value.filter(t => isFeedbackEligible(t)).length,
  completed:       tickets.value.filter(t => t.status === 'completed' || t.status === 'closed').length,
  cancelled:       tickets.value.filter(t => t.status === 'cancelled').length,
}));

const statusTabs = computed(() => {
  const tabs = [
    { value: 'all', label: 'All', count: statusCounts.value.all, activeClass: 'bg-slate-900 text-white border-slate-900 shadow-sm', activeBadgeClass: 'bg-white text-slate-950' },
  ];
  if (statusCounts.value.action_required > 0 || statusFilter.value === 'action_required') {
    tabs.push({ value: 'action_required', label: 'Action Needed', count: statusCounts.value.action_required, activeClass: 'bg-amber-600 text-white border-amber-600 shadow-sm', activeBadgeClass: 'bg-white text-amber-950' });
  }
  tabs.push(
    { value: 'pending',    label: 'Pending',         count: statusCounts.value.pending,    activeClass: 'bg-amber-600 text-white border-amber-600 shadow-sm', activeBadgeClass: 'bg-white text-amber-950' },
    { value: 'approved',   label: 'Approved',        count: statusCounts.value.approved,   activeClass: 'bg-indigo-600 text-white border-indigo-600 shadow-sm', activeBadgeClass: 'bg-white text-indigo-950' },
    { value: 'processing', label: 'In Progress',     count: statusCounts.value.processing, activeClass: 'bg-blue-600 text-white border-blue-600 shadow-sm', activeBadgeClass: 'bg-white text-blue-950' },
    { value: 'resolved',   label: 'Awaiting Rating', count: statusCounts.value.resolved,   activeClass: 'bg-emerald-600 text-white border-emerald-600 shadow-sm', activeBadgeClass: 'bg-white text-emerald-950' },
  );
  if (statusCounts.value.completed > 0) {
    tabs.push({ value: 'completed', label: 'Completed', count: statusCounts.value.completed, activeClass: 'bg-slate-800 text-white border-slate-800 shadow-sm', activeBadgeClass: 'bg-white text-slate-950' });
  }
  if (statusCounts.value.cancelled > 0) {
    tabs.push({ value: 'cancelled', label: 'Cancelled', count: statusCounts.value.cancelled, activeClass: 'bg-rose-600 text-white border-rose-600 shadow-sm', activeBadgeClass: 'bg-white text-rose-950' });
  }
  return tabs;
});

const filteredTickets = computed(() => {
  const query = debouncedSearchQuery.value.trim().toLowerCase();
  return tickets.value.filter(ticket => {
    const matchesSearch = !query
      || (ticket.ticketId || '').toLowerCase().includes(query)
      || (ticket.title || '').toLowerCase().includes(query)
      || (ticket.service || '').toLowerCase().includes(query)
      || (ticket.description || '').toLowerCase().includes(query)
      || (ticket.location || '').toLowerCase().includes(query)
      || (ticket.office_room || '').toLowerCase().includes(query)
      || (ticket.unit || '').toLowerCase().includes(query);
    const matchesStatus = statusFilter.value === 'all'
      ? true
      : statusFilter.value === 'action_required'
        ? isTicketActionRequired(ticket)
        : statusFilter.value === 'resolved'
          ? isFeedbackEligible(ticket)
          : statusFilter.value === 'completed'
            ? (ticket.status === 'completed' || ticket.status === 'closed')
            : ticket.status === statusFilter.value;
    return matchesSearch && matchesStatus;
  });
});

const totalPages = computed(() => {
  return Math.ceil(filteredTickets.value.length / perPage.value) || 1;
});

const paginatedTickets = computed(() => {
  const start = (currentPage.value - 1) * perPage.value;
  return filteredTickets.value.slice(start, start + perPage.value);
});

watch([debouncedSearchQuery, statusFilter], () => {
  currentPage.value = 1;
});

const awaitingRatingCount = computed(() => {
  return tickets.value.filter(t => isFeedbackEligible(t) && !t.isClosed).length;
});

const focusAwaitingRatingTicket = () => {
  const target = tickets.value.find(t => isFeedbackEligible(t) && !t.isClosed);
  if (!target) return;
  const targetId = target.ticketId || target.id;
  statusFilter.value = 'all';
  searchQuery.value = '';
  debouncedSearchQuery.value = '';
  ratingTicketId.value = targetId;
  resetForm();

  setTimeout(() => {
    const matchIdx = filteredTickets.value.findIndex(t => String(t.ticketId || t.id).toLowerCase() === String(targetId).toLowerCase());
    if (matchIdx !== -1) {
      currentPage.value = Math.floor(matchIdx / perPage.value) + 1;
    }
    setTimeout(() => {
      const el = document.getElementById(targetId);
      el?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }, 100);
  }, 100);
};

const handleNewRequestClick = () => {
  if (awaitingRatingCount.value > 0) {
    fireSwal({
      icon: 'warning',
      title: 'Evaluation Required',
      text: `Under GSO policy, you cannot request a new service until you have submitted your rating and remarks for your previous completed ${awaitingRatingCount.value > 1 ? 'jobs' : 'job'} (${awaitingRatingCount.value} pending).`,
      confirmButtonText: 'Rate Now',
      confirmButtonColor: '#059669',
      showCancelButton: true,
      cancelButtonText: 'Later',
    }).then((res) => {
      if (res.isConfirmed) {
        focusAwaitingRatingTicket();
      }
    });
    return;
  }
  router.push('/services');
};

// ---- Timeline Modal ----
const selectedTicket   = ref(null);
const showDigitalForm  = ref(false);

const openTimeline = (ticket) => {
  selectedTicket.value  = ticket;
  showDigitalForm.value = false;
  resetForm();
  document.body.style.overflow = 'hidden';

  const tId = ticket.ticketId || ticket.id;
  // Immediately fetch freshest status from server
  syncOpenTicket(tId, { silent: true });

  // Dedicated active heartbeat polling while modal is open (ultra-lightweight 15s)
  if (modalSyncTimer) clearInterval(modalSyncTimer);
  modalSyncTimer = setInterval(() => {
    if (!selectedTicket.value || document.hidden) return;
    syncOpenTicket(selectedTicket.value.ticketId || selectedTicket.value.id, { silent: true });
  }, 15000);
};

const closeTimeline = () => {
  if (modalSyncTimer) {
    clearInterval(modalSyncTimer);
    modalSyncTimer = null;
  }
  if (modalRetryTimer) {
    clearTimeout(modalRetryTimer);
    modalRetryTimer = null;
  }
  selectedTicket.value = null;
  document.body.style.overflow = '';
  clearRouteQueryTicket();
};

// ---- Cancel Ticket Modal ----
const showCancelModal    = ref(false);
const ticketToCancel     = ref(null);
const cancellationReason = ref('Problem already solved');
const isCancelling       = ref(false);

const promptCancelTicket = (ticket) => {
  ticketToCancel.value     = ticket;
  cancellationReason.value = 'Problem already solved';
  showCancelModal.value    = true;
};

const executeCancelTicket = async () => {
  if (!ticketToCancel.value) return;
  isCancelling.value = true;
  try {
    const ticketId = ticketToCancel.value.ticketId || ticketToCancel.value.id;
    await cancelTicket(ticketId, {
      reason: cancellationReason.value || 'Cancelled by requestor'
    });
    toast.success('Your service request has been cancelled.');
    showCancelModal.value = false;
    if (selectedTicket.value && (selectedTicket.value.ticketId === ticketId || selectedTicket.value.id === ticketId)) {
      closeTimeline();
    }
    ticketToCancel.value = null;
    await fetchTickets();
  } catch (error) {
    console.error('Cancellation failed:', error);
    toast.error(error.response?.data?.message || 'Failed to cancel request. Please try again.');
  } finally {
    isCancelling.value = false;
  }
};

// ---- Step definitions ----
const unitSteps = {
  FGMU: [
    { label: 'Digital Submission',  description: 'The client completes the required fields in the digital form.' },
    { label: 'Ticket Creation',     description: 'System generated a Digital Ticket.' },
    { label: 'Ocular Inspection',   description: 'On-site ocular assessment of scope and materials needed.' },
    { label: 'Admin Approval',      description: 'Approved by the administration unit.' },
    { label: 'Dispatch & Schedule', description: 'Dispatcher assigned personnel and scheduled implementation.' },
    { label: 'Job Started',         description: 'Personnel have started the job.' },
    { label: 'Job Finished',        description: 'Personnel marked the job as complete.' },
  ],
  LEAU: [
    { label: 'Digital Submission',  description: 'The client completes the required fields in the digital form.' },
    { label: 'Ticket Creation',     description: 'System generated a Digital Ticket and assigned "Pending Approval" status.' },
    { label: 'Ocular Inspection',   description: 'On-site ocular assessment of scope and materials needed.' },
    { label: 'Admin Approval',      description: 'Approved by the administration unit.' },
    { label: 'Dispatch & Schedule', description: 'Dispatcher assigned personnel and scheduled implementation.' },
    { label: 'Job Started',         description: 'Personnel have started the job.' },
    { label: 'Job Finished',        description: 'Personnel marked the job as complete.' },
  ],
  SSU: {
    'Incident Report': [
      { label: 'Report Submission',        description: 'The client fills out a digital Incident Report and submits it to SSU.' },
      { label: 'Staff Review',             description: 'SSU staff reviews the incident details.' },
      { label: 'Action / Investigation',   description: 'SSU staff takes action: logs a recommendation and/or opens an investigation.' },
      { label: 'Resolution',              description: 'SSU staff marks the incident as resolved.' },
      { label: 'Archiving',               description: 'Ticket moved to digital archives for record-keeping.' },
    ],
  },
  Borrowing: BORROWING_STEPS,
};

const getSteps = (ticket) => {
  if (!ticket) return [];

  if (isBorrowingService(ticket)) {
    let steps = BORROWING_STEPS.map(s => ({ ...s }));
    if (ticket.status === 'cancelled' || String(ticket.statusLabel || '').toLowerCase().includes('cancel')) {
      const reason = ticket.cancellationReason || ticket.declineReason || 'Borrowing request cancelled by Requestor.';
      if (steps.length > 1) {
        steps[1] = { label: 'Request Cancelled', description: `Reason: ${reason}` };
        steps = steps.slice(0, 2);
      }
    } else if (ticket.status === 'declined' || ticket.status === 'rejected') {
      const reason = ticket.declineReason || 'Borrowing request declined.';
      if (steps.length > 1) {
        steps[1] = { label: 'Ticket Declined', description: `Reason: ${reason}` };
        steps = steps.slice(0, 2);
      }
    }
    return steps;
  }

  let steps = ticket.unit === 'SSU'
    ? [...(unitSteps.SSU[ticket.service] || [])]
    : [...(unitSteps[ticket.unit] || [])];

  steps = steps.map(s => ({ ...s }));

  const dispatchIndex = steps.length >= 7 ? 4 : 3;
  if (ticket.implementationDate && (ticket.unit === 'FGMU' || ticket.unit === 'LEAU') && steps.length > dispatchIndex) {
    const durationText = ticket.workingDays ? ` (${ticket.workingDays} working days expected)` : '';
    const extText = ticket.extension_days > 0 ? ` [Extended by +${ticket.extension_days} working day(s) to ${formatDate(ticket.effective_target_date || ticket.target_completion_date)}]` : '';
    const workerText = ticket.assignedWorker ? ` Assigned Personnel: ${ticket.assignedWorker}${ticket.assignedProfession ? ` (${ticket.assignedProfession})` : ''}.` : '';
    steps[dispatchIndex].description = `Dispatcher assigned personnel and scheduled implementation for ${ticket.implementationDate}${durationText}.${extText}${workerText}`;
  }

  if (ticket.status === 'cancelled' || String(ticket.statusLabel || '').toLowerCase().includes('cancel')) {
    const reason = ticket.cancellationReason || ticket.declineReason || 'Request cancelled by Requestor.';
    if (steps.length > 1) {
      steps[1] = { label: 'Request Cancelled', description: `Reason: ${reason}` };
      steps = steps.slice(0, 2);
    }
  } else if (ticket.status === 'declined' || ticket.status === 'rejected') {
    const reason = ticket.declineReason || 'Request declined.';
    if (steps.length > 1) {
      steps[1] = { label: 'Ticket Declined', description: `Reason: ${reason}` };
      steps = steps.slice(0, 2);
    }
  }

  return steps;
};

/**
 * Returns a dynamic description for a given step.
 * Context-aware for SSU Incident Reports and LEAU Borrowing requests.
 */
const getStepDescription = (ticket, step, index) => {
  if (!ticket || !step) return '';

  if (isBorrowingService(ticket)) {
    return getBorrowingStepDescription(ticket, step, index, formatDate);
  }

  if (ticket?.unit === 'FGMU' || ticket?.unit === 'LEAU') {
    if (index === 2) {
      if (hasOcularInspectionCompleted(ticket)) {
        if (ticket.notation) {
          return `Ocular inspection conducted: "${ticket.notation}"`;
        }
        if (Array.isArray(ticket.required_materials) && ticket.required_materials.length > 0) {
          return `Ocular inspection conducted: ${ticket.required_materials.length} required material(s) listed for this job.`;
        }
        return 'Ocular inspection completed and findings recorded.';
      }
      if (isTicketUnderInspection(ticket)) {
        return 'Technical personnel have been scheduled for on-site ocular assessment of scope and materials.';
      }
      return 'Request received and queued for technical ocular inspection scheduling.';
    }

    if (index === 3 && ticket.is_approval_delayed) {
      return `Approval temporarily deferred: ${ticket.approval_delay_reason || 'Pending Materials'}.`;
    }
  }

  if (
    ticket?.unit === 'SSU' &&
    ticket?.service === 'Incident Report' &&
    index === 2 &&
    ticket.currentStep >= 3
  ) {
    const hasInvestigation = ticket.isUnderInvestigation;
    const hasNotation      = ticket.hasNotation;

    if (hasInvestigation && hasNotation) {
      return 'SSU staff has opened an investigation and has communicated a recommendation to you.';
    }
    if (hasInvestigation) {
      return 'SSU staff has flagged this incident for active investigation.';
    }
    if (hasNotation) {
      return 'SSU staff has added a recommendation/notation. See the notation card below for details.';
    }
    return step.description;
  }
  return step.description;
};

// ---- Satisfaction Form ----
const isSubmittingFeedback = ref(false);

const completionOptions = [
  {
    value: 'early',
    label: 'Finished Ahead of Schedule / Early',
    activeClass: 'bg-sky-50/90 border-sky-500 text-sky-950 shadow-sm ring-1 ring-sky-500',
    indicatorClass: 'border-sky-600 bg-sky-600'
  },
  {
    value: 'on-time',
    label: 'Completed On-Time',
    activeClass: 'bg-emerald-50/90 border-emerald-500 text-emerald-950 shadow-sm ring-1 ring-emerald-500',
    indicatorClass: 'border-emerald-600 bg-emerald-600'
  },
  {
    value: 'beyond-time',
    label: 'Completed Beyond Time',
    activeClass: 'bg-amber-50/90 border-amber-500 text-amber-950 shadow-sm ring-1 ring-amber-500',
    indicatorClass: 'border-amber-600 bg-amber-600'
  },
  {
    value: 'not-completed',
    label: 'Not Completed / Performed',
    activeClass: 'bg-rose-50/90 border-rose-500 text-rose-950 shadow-sm ring-1 ring-rose-500',
    indicatorClass: 'border-rose-600 bg-rose-600'
  },
];

const ratingCriteria = {
  quality:     'Quality of Work / Service',
  efficiency:  'Efficiency / Work Discipline',
  timeliness:  'Timeliness of Completion',
};

const ratingScale = [
  { score: 1, label: 'Poor', shortLabel: 'Poor', shortDesc: 'Did not meet expectations' },
  { score: 2, label: 'Fair', shortLabel: 'Fair', shortDesc: 'Needs improvement' },
  { score: 3, label: 'Satisfactory', shortLabel: 'Satisfactory', shortDesc: 'Met requirements' },
  { score: 4, label: 'Very Satisfactory', shortLabel: 'Very Sat.', shortDesc: 'Exceeded requirements' },
  { score: 5, label: 'Outstanding', shortLabel: 'Outstanding', shortDesc: 'Superior workmanship' },
];

const getRatingLabel = (score, short = false) => {
  const item = ratingScale.find(s => s.score === Number(score));
  if (!item) return '';
  return short ? item.shortLabel : item.label;
};

const getCriteriaDesc = (key) => {
  const map = {
    quality: 'Craftsmanship, thoroughness, and standard of completed work',
    efficiency: 'Staff professionalism, work discipline, and proper resource use',
    timeliness: 'Promptness and adherence to the target delivery schedule',
  };
  return map[key] || '';
};

const satisfactionForm = ref({
  completionStatus: '',
  ratings: { quality: 0, efficiency: 0, timeliness: 0 },
  beyondTimeReasons:   { personnelAbsent: false, extendedBreak: false, additionalWork: false },
  notCompletedReasons: { lackWorkingDays: false, lackMaterials: false, lackSkills: false },
  remarks: '',
});

const resetForm = () => {
  satisfactionForm.value = {
    completionStatus: '',
    ratings: { quality: 0, efficiency: 0, timeliness: 0 },
    beyondTimeReasons:   { personnelAbsent: false, extendedBreak: false, additionalWork: false },
    notCompletedReasons: { lackWorkingDays: false, lackMaterials: false, lackSkills: false },
    remarks: '',
  };
};

const isFeedbackEligible = (ticket) => checkFeedbackEligible(ticket);

const isStepCompleted = (ticket, index) => {
  if (!ticket) return false;
  const stepNum = index + 1;
  const steps = getSteps(ticket);
  const totalSteps = steps.length;

  // Fully closed / completed tickets have all steps completed
  if (ticket.isClosed || ['closed', 'completed'].includes(ticket.status)) {
    return stepNum <= totalSteps;
  }

  // Any step strictly before currentStep is completed
  if (ticket.currentStep > stepNum) {
    return true;
  }

  // The final step ("Job Finished" for FGMU/LEAU, "Returned & Completed" for borrowing, or final step of workflow) is completed
  // ONLY if the ticket actually reached that step AND is in resolved or completed status
  if (stepNum === totalSteps || steps[index]?.label === 'Job Finished' || steps[index]?.label === 'Returned & Completed') {
    return (
      ticket.currentStep >= totalSteps &&
      ['resolved', 'completed', 'closed'].includes(ticket.status)
    );
  }

  return false;
};

const isStepActive = (ticket, index) => {
  if (!ticket) return false;
  if (isStepCompleted(ticket, index)) return false;
  return ticket.currentStep === (index + 1);
};

const isFormValid = computed(() => validateEvaluationForm(satisfactionForm.value));

const closeTicket = async (ticket) => {
  if (!ticket || !isFormValid.value || isSubmittingFeedback.value) return;
  isSubmittingFeedback.value = true;
  try {
    const ticketId = ticket.ticketId || ticket.id;
    const payload = {
      ticket_id: ticketId,
      completion_status:  satisfactionForm.value.completionStatus,
      quality_rating:     satisfactionForm.value.ratings.quality,
      efficiency_rating:  satisfactionForm.value.ratings.efficiency,
      timeliness_rating:  satisfactionForm.value.ratings.timeliness,
      remarks:            satisfactionForm.value.remarks,
      delay_reasons:      [],
    };

    if (satisfactionForm.value.completionStatus === 'beyond-time') {
      const br = satisfactionForm.value.beyondTimeReasons;
      if (br.personnelAbsent) payload.delay_reasons.push('personnelAbsent');
      if (br.extendedBreak)   payload.delay_reasons.push('extendedBreak');
      if (br.additionalWork)  payload.delay_reasons.push('additionalWork');
    } else if (satisfactionForm.value.completionStatus === 'not-completed') {
      const nr = satisfactionForm.value.notCompletedReasons;
      if (nr.lackWorkingDays) payload.delay_reasons.push('lackDays');
      if (nr.lackMaterials)   payload.delay_reasons.push('lackMaterials');
      if (nr.lackSkills)      payload.delay_reasons.push('lackSkills');
    }

    await submitFeedback(payload);
    ticket.isClosed    = true;
    ticket.status      = 'closed';
    ticket.statusLabel = 'Closed';

    if (selectedTicket.value && String(selectedTicket.value.ticketId || selectedTicket.value.id) === String(ticketId)) {
      selectedTicket.value.isClosed = true;
      selectedTicket.value.status = 'closed';
      selectedTicket.value.statusLabel = 'Closed';
    }

    // Auto-generate and attach official FGMU Job Request Form if FGMU ticket
    if (ticket.unit === 'FGMU' || ticket.unit_code === 'FGMU' || ticket.unit_id === 1) {
      try {
        const { attachFgmuJobRequestForm } = await import('@/utils/fgmuDocxGenerator');
        await attachFgmuJobRequestForm(ticket, payload);
      } catch (docErr) {
        console.error('Failed to auto-attach FGMU Job Request Form docx:', docErr);
      }
    }
    
    // Show toast message
    toastMessage.value = `Thanks for the honest evaluation, #${ticketId} is now complete and closed!`;
    showToast.value = true;
    setTimeout(() => { showToast.value = false; }, 5000);
    
    ratingTicketId.value = null;

    await fetchTickets(true);
    if (selectedTicket.value) {
      syncOpenTicket(ticketId, { silent: true });
    }
  } catch (error) {
    console.error('Failed to submit feedback:', error);
    toast.error(error.response?.data?.message || 'Failed to submit evaluation. Please check your internet connection and try again.');
  } finally {
    isSubmittingFeedback.value = false;
  }
};

// ---- Style helpers ----
const getStatusAccent = (status) => {
  const map = {
    pending:       'bg-amber-400',
    processing:    'bg-blue-500',
    'in-progress': 'bg-blue-500',
    approved:      'bg-indigo-500',
    scheduled:     'bg-indigo-500',
    completed:     'bg-emerald-500',
    resolved:      'bg-emerald-500',
    closed:        'bg-slate-400',
    declined:      'bg-rose-500',
    rejected:      'bg-rose-500',
  };
  return map[status] || 'bg-slate-300';
};

const getStatusBg = (status) => {
  const map = {
    pending:       'bg-amber-50',
    processing:    'bg-blue-50',
    'in-progress': 'bg-blue-50',
    approved:      'bg-indigo-50',
    scheduled:     'bg-indigo-50',
    completed:     'bg-emerald-50',
    resolved:      'bg-emerald-50',
    closed:        'bg-slate-100',
    declined:      'bg-rose-50',
    rejected:      'bg-rose-50',
  };
  return map[status] || 'bg-slate-50';
};

const getStatusColor = (status) => {
  const map = {
    pending:       'text-amber-600',
    processing:    'text-blue-600',
    'in-progress': 'text-blue-600',
    approved:      'text-indigo-600',
    scheduled:     'text-indigo-600',
    completed:     'text-emerald-600',
    resolved:      'text-emerald-600',
    closed:        'text-slate-600',
    cancelled:     'text-slate-500',
    declined:      'text-rose-600',
    rejected:      'text-rose-600',
  };
  return map[status] || 'text-slate-600';
};

const getStatusBadge = (status) => {
  const map = {
    pending:       'bg-amber-50 text-amber-800 border-amber-200',
    processing:    'bg-blue-50 text-blue-700 border-blue-200',
    'in-progress': 'bg-blue-50 text-blue-700 border-blue-200',
    approved:      'bg-indigo-50 text-indigo-700 border-indigo-200',
    scheduled:     'bg-indigo-50 text-indigo-700 border-indigo-200',
    completed:     'bg-emerald-50 text-emerald-700 border-emerald-200',
    resolved:      'bg-emerald-50 text-emerald-700 border-emerald-200',
    closed:        'bg-slate-100 text-slate-700 border-slate-300',
    cancelled:     'bg-slate-100 text-slate-700 border-slate-200',
    declined:      'bg-rose-50 text-rose-700 border-rose-200',
    rejected:      'bg-rose-50 text-rose-700 border-rose-200',
  };
  return map[status] || 'bg-slate-50 text-slate-700 border-slate-200';
};

const getStatusDot = (status) => {
  const map = {
    pending:       'bg-amber-500',
    processing:    'bg-blue-500',
    'in-progress': 'bg-blue-500',
    approved:      'bg-blue-500',
    scheduled:     'bg-blue-500',
    completed:     'bg-emerald-500',
    resolved:      'bg-emerald-500',
    closed:        'bg-slate-400',
    cancelled:     'bg-slate-400',
    declined:      'bg-rose-500',
    rejected:      'bg-rose-500',
  };
  return map[status] || 'bg-slate-400';
};

const getStepFill = (status) => {
  const map = {
    pending:       'bg-amber-400',
    processing:    'bg-blue-500',
    'in-progress': 'bg-blue-500',
    approved:      'bg-blue-500',
    scheduled:     'bg-blue-500',
    overdue:       'bg-rose-500',
    completed:     'bg-emerald-500',
    resolved:      'bg-emerald-500',
    cancelled:     'bg-slate-400',
    declined:      'bg-rose-400',
    rejected:      'bg-rose-400',
  };
  return map[status] || 'bg-slate-400';
};

const getActiveDot = (status) => {
  const map = {
    pending:       'bg-amber-400 text-white',
    processing:    'bg-blue-500 text-white',
    'in-progress': 'bg-blue-500 text-white',
    approved:      'bg-blue-500 text-white',
    scheduled:     'bg-blue-500 text-white',
    overdue:       'bg-rose-500 text-white',
    completed:     'bg-emerald-500 text-white',
    resolved:      'bg-emerald-500 text-white',
    cancelled:     'bg-slate-400 text-white',
    declined:      'bg-rose-500 text-white',
    rejected:      'bg-rose-500 text-white',
  };
  return map[status] || 'bg-slate-400 text-white';
};

const getActiveStepBadge = (status) => {
  const map = {
    pending:       'bg-amber-100 text-amber-700',
    processing:    'bg-blue-100 text-blue-700',
    'in-progress': 'bg-blue-100 text-blue-700',
    approved:      'bg-blue-100 text-blue-700',
    scheduled:     'bg-blue-100 text-blue-700',
    overdue:       'bg-rose-100 text-rose-700',
    completed:     'bg-emerald-100 text-emerald-700',
    resolved:      'bg-emerald-100 text-emerald-700',
    cancelled:     'bg-slate-100 text-slate-600',
    declined:      'bg-rose-100 text-rose-700',
    rejected:      'bg-rose-100 text-rose-700',
  };
  return map[status] || 'bg-slate-100 text-slate-600';
};
</script>

<style scoped>
@keyframes fadeIn {
  from { opacity: 0; transform: translateY(12px); }
  to   { opacity: 1; transform: translateY(0); }
}

.animate-fade-in {
  animation: fadeIn 0.4s cubic-bezier(0.16, 1, 0.3, 1) forwards;
}

/* Processing ticket shimmer bar */
@keyframes progressBar {
  0%   { background-position: -200% 0; }
  100% { background-position: 200% 0; }
}

.animate-progress-bar {
  background-size: 200% 100%;
  background-image: linear-gradient(90deg, #93c5fd 0%, #3b82f6 30%, #60a5fa 60%, #93c5fd 100%);
  animation: progressBar 2.5s linear infinite;
}

/* Modal transition */
.modal-enter-active,
.modal-leave-active {
  transition: all 0.25s ease;
}

.modal-enter-active .modal-content,
.modal-leave-active .modal-content {
  transition: all 0.3s cubic-bezier(0.16, 1, 0.3, 1);
}

.modal-enter-from {
  opacity: 0;
}

.modal-enter-from > div {
  transform: scale(0.95) translateY(16px);
}

.modal-leave-to {
  opacity: 0;
}

.modal-leave-to > div {
  transform: scale(0.97) translateY(8px);
}

.custom-scrollbar::-webkit-scrollbar {
  width: 4px;
}

.custom-scrollbar::-webkit-scrollbar-track {
  background: transparent;
}

.custom-scrollbar::-webkit-scrollbar-thumb {
  background: #e2e8f0;
  border-radius: 4px;
}

.custom-scrollbar::-webkit-scrollbar-thumb:hover {
  background: #cbd5e1;
}
</style>
