<template>
  <MainLayout>

    <template #header-title>
      <h2 class="text-sm sm:text-xl font-bold text-slate-900 tracking-tight truncate">
        {{ isDirector ? currentUnit + ' Tickets Overview' : currentUnit + ' Pending Approvals' }}
      </h2>
    </template>

    <template #main-content>
      <div class="space-y-4 animate-fade-in relative pb-12" :class="isLeau ? 'theme-unit-leau' : 'theme-unit-fgmu'">

        <DirectorQueueToolbar
          :active-tab="activeTab"
          :borrowing-approved-count="borrowingApprovedCount"
          :borrowing-assigned-count="borrowingAssignedCount"
          :borrowing-delayed-count="borrowingDelayedCount"
          :borrowing-pending-count="borrowingPendingCount"
          :borrowing-return-count="borrowingReturnCount"
          :current-unit="currentUnit"
          :dispatched-date-counts="dispatchedDateCounts"
          :fetch-all-queues="fetchAllQueues"
          :is-director="isDirector"
          :is-fgmu="isFgmu"
          :is-leau="isLeau"
          :is-loading="isLoading"
          :is-pending-only-mode="isPendingOnlyMode"
          :job-active-count="jobActiveCount"
          :job-approved-count="jobApprovedCount"
          :job-delayed-count="jobDelayedCount"
          :job-dispatched-count="jobDispatchedCount"
          :job-new-requests-count="jobNewRequestsCount"
          :job-pending-count="jobPendingCount"
          :job-under-inspection-count="jobUnderInspectionCount"
          :pending-tab-escalated-count="pendingTabEscalatedCount"
          :pending-tab-routine-count="pendingTabRoutineCount"
          :pending-tab-total-count="pendingTabTotalCount"
          :select-category="selectCategory"
          :selected-category="selectedCategory"
          :service-categories="serviceCategories"
          :switch-tab="switchTab"
          :total-borrowing-requests-count="totalBorrowingRequestsCount"
          :total-job-requests-count="totalJobRequestsCount"
          v-model:search-query="searchQuery"
          v-model:selected-escalation-filter="selectedEscalationFilter"
          v-model:selected-schedule-date-filter="selectedScheduleDateFilter"
          v-model:selected-service-filter="selectedServiceFilter"
          @reset-page="currentPage = 1"
        />

        <DirectorQueueTable
          :active-tab="activeTab"
          :active-tab-label="activeTabLabel"
          :can-request-approval-or-direct-approve="canRequestApprovalOrDirectApprove"
          :change-page="changePage"
          :current-page="currentPage"
          :current-tab-tickets="currentTabTickets"
          :empty-tab-message="emptyTabMessage"
          :filtered-tickets="filteredTickets"
          :format-date="formatDate"
          :get-initials="getInitials"
          :initiate-approval="initiateApproval"
          :is-borrowing-service="isBorrowingService"
          :is-collab-ticket="isCollabTicket"
          :is-director="isDirector"
          :is-fgmu="isFgmu"
          :is-leau="isLeau"
          :is-loading="isLoading"
          :is-ticket-highlighted="isTicketHighlighted"
          :live-working-durations="liveWorkingDurations"
          :open-decline-modal="openDeclineModal"
          :open-delay-modal="openDelayModal"
          :open-details-modal="openDetailsModal"
          :open-escalate-modal="openEscalateModal"
          :open-extension-modal="openExtensionModal"
          :open-notation-modal="openNotationModal"
          :open-ocular-inspection-modal="openOcularInspectionModal"
          :open-ocular-materials-modal="openOcularMaterialsModal"
          :open-reschedule-modal="openRescheduleModal"
          :open-set-for-inspection-modal="openSetForInspectionModal"
          :paginated-tickets="paginatedTickets"
          :pagination-range="paginationRange"
          :prompt-ocular-requirement="promptOcularRequirement"
          :revert-to-new-requests="revertToNewRequests"
          :selected-category="selectedCategory"
          :selected-schedule-date-filter="selectedScheduleDateFilter"
          :set-schedule-date-filter="setScheduleDateFilter"
          :total-pages="totalPages"
        />

        <DirectorQueueMobileCards
          :active-tab="activeTab"
          :active-tab-label="activeTabLabel"
          :borrowing-status-badge-class="borrowingStatusBadgeClass"
          :can-request-approval-or-direct-approve="canRequestApprovalOrDirectApprove"
          :change-page="changePage"
          :current-page="currentPage"
          :current-tab-tickets="currentTabTickets"
          :empty-tab-message="emptyTabMessage"
          :filtered-tickets="filteredTickets"
          :format-borrowing-status="formatBorrowingStatus"
          :format-date="formatDate"
          :initiate-approval="initiateApproval"
          :is-borrowing-service="isBorrowingService"
          :is-collab-ticket="isCollabTicket"
          :is-director="isDirector"
          :is-fgmu="isFgmu"
          :is-leau="isLeau"
          :is-loading="isLoading"
          :is-ticket-highlighted="isTicketHighlighted"
          :live-working-durations="liveWorkingDurations"
          :open-decline-modal="openDeclineModal"
          :open-deescalate-modal="openDeescalateModal"
          :open-delay-modal="openDelayModal"
          :open-details-modal="openDetailsModal"
          :open-escalate-modal="openEscalateModal"
          :open-extension-modal="openExtensionModal"
          :open-notation-modal="openNotationModal"
          :open-ocular-inspection-modal="openOcularInspectionModal"
          :open-ocular-materials-modal="openOcularMaterialsModal"
          :open-reschedule-modal="openRescheduleModal"
          :open-set-for-inspection-modal="openSetForInspectionModal"
          :paginated-tickets="paginatedTickets"
          :pagination-range="paginationRange"
          :prompt-ocular-requirement="promptOcularRequirement"
          :revert-to-new-requests="revertToNewRequests"
          :selected-category="selectedCategory"
          :selected-schedule-date-filter="selectedScheduleDateFilter"
          :set-schedule-date-filter="setScheduleDateFilter"
          :total-pages="totalPages"
        />

      </div>
    </template>
  </MainLayout>

  <DirectorTicketDetailsModal
    :active-tab="activeTab"
    :can-request-approval-or-direct-approve="canRequestApprovalOrDirectApprove"
    :close-details-modal="closeDetailsModal"
    :download-attachment="downloadAttachment"
    :format-date="formatDate"
    :get-assigned-workers="getAssignedWorkers"
    :get-worker-initials="getWorkerInitials"
    :initiate-approval="initiateApproval"
    :is-borrowing-service="isBorrowingService"
    :is-collab-ticket="isCollabTicket"
    :is-director="isDirector"
    :is-fgmu="isFgmu"
    :is-ocular-inspection="isOcularInspection"
    :is-ticket-leau="isTicketLeau"
    :open-decline-modal="openDeclineModal"
    :open-deescalate-modal="openDeescalateModal"
    :open-delay-modal="openDelayModal"
    :open-escalate-modal="openEscalateModal"
    :open-extension-modal="openExtensionModal"
    :open-ocular-inspection-modal="openOcularInspectionModal"
    :open-ocular-materials-modal="openOcularMaterialsModal"
    :open-recategorize-modal="openRecategorizeModal"
    :open-set-for-inspection-from-modal="openSetForInspectionFromModal"
    :prompt-ocular-requirement="promptOcularRequirement"
    :selected-category="selectedCategory"
    :selected-ticket-for-modal="selectedTicketForModal"
  />

  <DirectorQueueActionModals
    :close-confirm-modal="closeConfirmModal"
    :close-deescalate-modal="closeDeescalateModal"
    :close-delay-modal="closeDelayModal"
    :close-escalate-modal="closeEscalateModal"
    :confirm-approval="confirmApproval"
    :confirm-decline="confirmDecline"
    :delay-presets="delayPresets"
    :escalation-presets="escalationPresets"
    :is-approving-borrowing-ticket="isApprovingBorrowingTicket"
    :is-director="isDirector"
    :is-fgmu="isFgmu"
    :is-submitting-deescalate="isSubmittingDeescalate"
    :is-submitting-delay="isSubmittingDelay"
    :is-submitting-escalate="isSubmittingEscalate"
    :show-confirm-modal="showConfirmModal"
    :show-deescalate-modal="showDeescalateModal"
    :show-escalate-modal="showEscalateModal"
    :submit-deescalation="submitDeescalation"
    :submit-delay-approval="submitDelayApproval"
    :submit-escalation="submitEscalation"
    :ticket-to-approve="ticketToApprove"
    :ticket-to-decline="ticketToDecline"
    :ticket-to-deescalate="ticketToDeescalate"
    :ticket-to-delay="ticketToDelay"
    :ticket-to-escalate="ticketToEscalate"
    v-model:decline-reason-input="declineReasonInput"
    v-model:deescalate-notes-input="deescalateNotesInput"
    v-model:delay-notes-input="delayNotesInput"
    v-model:escalate-reason-input="escalateReasonInput"
    v-model:is-emergency-approval="isEmergencyApproval"
    v-model:selected-delay-preset="selectedDelayPreset"
    v-model:selected-escalation-preset="selectedEscalationPreset"
    @close-decline="ticketToDecline = null"
  />

  <!-- Ticket Extension Modal (Unforeseen Circumstances & Working Hours) -->
  <TicketExtensionModal
    :is-open="showExtensionModal"
    :ticket="ticketToExtend"
    :unit-code="currentUnit"
    @close="showExtensionModal = false"
    @extended="handleTicketExtended"
  />

  <!-- Recategorize Nature of Work Modal -->
  <RecategorizeTicketModal
    v-if="showRecategorizeModal"
    :show="showRecategorizeModal"
    :ticket="ticketToRecategorize"
    :current-unit="currentUnit"
    @close="closeRecategorizeModal"
    @recategorized="handleTicketRecategorized"
  />

  <!-- Universal Staff Notation / News Update Modal -->
  <TicketNotationModal
    v-if="showNotationModal"
    :show="showNotationModal"
    :ticket="ticketForNotation"
    @close="showNotationModal = false"
    @saved="handleNotationSaved"
  />

  <!-- Reschedule Scheduled Ticket Modal -->
  <RescheduleTicketModal
    v-if="showRescheduleModal"
    :show="showRescheduleModal"
    :ticket="ticketForReschedule"
    @close="showRescheduleModal = false"
    @saved="handleRescheduleSaved"
  />

  <!-- Set for Inspection Modal (Procedural Step: New Requests -> Under Inspection) -->
  <SetForInspectionModal
    v-if="showSetForInspectionModal"
    :is-open="showSetForInspectionModal"
    :ticket="ticketForInspection"
    @close="closeSetForInspectionModal"
    @confirmed="handleInspectionSet"
  />

  <!-- Ocular Inspection Result Modal -->
  <OcularInspectionModal
    v-if="showOcularInspectionModal"
    :is-open="showOcularInspectionModal"
    :ticket="ticketForOcularInspection"
    :unit-code="currentUnit"
    @close="closeOcularInspectionModal"
    @updated="handleOcularInspectionSaved"
  />

  <!-- Ocular Required Materials Modal -->
  <OcularMaterialsModal
    v-if="showOcularMaterialsModal"
    :is-open="showOcularMaterialsModal"
    :ticket="ticketForOcularMaterials"
    :unit-code="currentUnit"
    @close="closeOcularMaterialsModal"
    @updated="handleOcularMaterialsSaved"
  />

</template>

<script setup>
import { ref, computed, onMounted, onUnmounted, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { useAuthStore } from '@/stores/auth';
import {
  fetchPendingQueue,
  fetchDelayedApprovalQueue,
  fetchDispatchQueue,
  fetchActiveTickets,
  fetchTicket,
  saveTicketNotation,
  approveTicket,
  declineTicket,
  delayTicketApproval,
} from '@/api/tickets';
import { fetchAttachmentBlob } from '@/api/attachments';
import { escalateTicketToDirector, deescalateTicketFromDirector, unsetTicketForInspection } from '@/api/tickets';
import { getBorrowingQueue, directorApproveBorrowing, directorRejectBorrowing } from '@/api/borrowing';
import { toast } from '@/utils/toast';
import MainLayout from '@/layouts/DashboardPageShell.vue';
import TicketExtensionModal from '@/components/TicketExtensionModal.vue';
import RecategorizeTicketModal from '@/components/director/RecategorizeTicketModal.vue';
import TicketNotationModal from '@/components/TicketNotationModal.vue';
import RescheduleTicketModal from '@/components/RescheduleTicketModal.vue';
import SetForInspectionModal from '@/components/SetForInspectionModal.vue';
import OcularInspectionModal from '@/components/OcularInspectionModal.vue';
import OcularMaterialsModal from '@/components/OcularMaterialsModal.vue';
import { FGMU_SERVICES, LEAU_SERVICES } from '@/constants/services';
import { calculateWorkingHoursElapsed, parseDateLocal } from '@/utils/workCalendar';
import { isBorrowingService } from '@/utils/borrowing';
import {
  isOcularInspectionDelay,
  hasOcularInspectionCompleted,
  isTicketUnderInspection,
  canRequestApprovalOrDirectApprove,
} from '@/utils/requiredMaterials';
import { getAssignedWorkers, getWorkerInitials } from '@/utils/ticketPersonnelHelper';
import {
  SCHEDULE_DATE_FILTER,
  countTicketsByScheduleDate,
  filterTicketsByScheduleDate,
} from '@/utils/scheduleDateFilter';
import DirectorQueueToolbar from './components/DirectorQueueToolbar.vue';
import DirectorQueueTable from './components/DirectorQueueTable.vue';
import DirectorQueueMobileCards from './components/DirectorQueueMobileCards.vue';
import DirectorTicketDetailsModal from './components/DirectorTicketDetailsModal.vue';
import DirectorQueueActionModals from './components/DirectorQueueActionModals.vue';

const props = defineProps({
  unitCode: {
    type: String,
    default: '',
  },
});

const authStore = useAuthStore();
const route = useRoute();
const router = useRouter();

const currentUnit = computed(() => {
  if (props.unitCode) return props.unitCode.toUpperCase();
  if (route.meta && route.meta.unit) return String(route.meta.unit).toUpperCase();
  return route.path.includes('/leau') ? 'LEAU' : 'FGMU';
});
const isLeau = computed(() => currentUnit.value === 'LEAU');
const isFgmu = computed(() => currentUnit.value === 'FGMU');
const unitLower = computed(() => currentUnit.value.toLowerCase());
const servicesList = computed(() => isLeau.value ? LEAU_SERVICES : FGMU_SERVICES);

const isTicketLeau = (ticket) => {
  if (!ticket) return isLeau.value;
  const unit = (ticket.unit_code || ticket.unit || '').toUpperCase();
  if (unit === 'LEAU') return true;
  if (unit === 'FGMU') return false;
  if (Number(ticket.unit_id) === 2) return true;
  if (Number(ticket.unit_id) === 1) return false;
  const idStr = String(ticket.ticketId || ticket.id || '').toUpperCase();
  if (idStr.startsWith('LEAU-')) return true;
  if (idStr.startsWith('FGMU-')) return false;
  return isLeau.value;
};

const isDirector = computed(() => authStore.role === 'director' || route.path.startsWith('/director'));
const isPendingOnlyMode = computed(() => !isDirector.value || route.path.startsWith('/admin'));

// Request Type Category Selection: Job Requests ('job') vs Borrowing Requests ('borrowing')
const selectedCategory = ref('job');

// Process Stages for Job Requests: 'new' | 'under_inspection' | 'pending' | 'delayed' | 'approved' | 'dispatched' | 'active'
// Process Stages for Borrowing Requests: 'pending' | 'delayed' | 'approved' | 'assigned' | 'return'
const activeTab = ref(isPendingOnlyMode.value ? 'new' : 'pending');

// Queues data cache
const queuesData = ref({
  pending: [],
  delayed: [],
  approved: [],
  dispatched: [],
  active: [],
  borrowing: [],
});

const queueCounts = ref({
  pending: 0,
  delayed: 0,
  approved: 0,
  dispatched: 0,
  active: 0,
  borrowing: 0,
});

const isLoading = ref(false);
const searchQuery = ref('');
const selectedServiceFilter = ref('');
const selectedEscalationFilter = ref('all'); // 'all' | 'escalated' | 'routine'
const selectedScheduleDateFilter = ref(SCHEDULE_DATE_FILTER.ALL);

const setScheduleDateFilter = (val) => {
  selectedScheduleDateFilter.value = val;
  currentPage.value = 1;
};

let handledRouteQueryTicketId = null;
const clearRouteQueryTicket = () => {
  if (route.query.ticketId || route.query.highlight || route.query._t) {
    const nextQuery = { ...route.query };
    delete nextQuery.ticketId;
    delete nextQuery.highlight;
    delete nextQuery._t;
    router.replace({ query: nextQuery }).catch(() => {});
  }
};

const closeDetailsModal = () => {
  selectedTicketForModal.value = null;
  clearRouteQueryTicket();
};

watch(
  isPendingOnlyMode,
  (pendingOnly) => {
    if (pendingOnly && ['approved', 'dispatched', 'active', 'assigned', 'return'].includes(activeTab.value)) {
      activeTab.value = 'new';
    }
  },
  { immediate: true }
);

// Switch category between Job Requests and Borrowing Requests
const selectCategory = (cat) => {
  if (selectedCategory.value === cat) return;
  selectedCategory.value = cat;
  currentPage.value = 1;
  searchQuery.value = '';
  selectedServiceFilter.value = '';
  selectedEscalationFilter.value = 'all';
  selectedScheduleDateFilter.value = SCHEDULE_DATE_FILTER.ALL;

  // Normalize active tab across categories
  if (cat === 'job' && ['assigned', 'return'].includes(activeTab.value)) {
    activeTab.value = 'new';
  } else if (cat === 'borrowing' && ['new', 'new_requests', 'under_inspection', 'dispatched', 'active'].includes(activeTab.value)) {
    activeTab.value = 'pending';
  }
};

// Switch process stage tab
const switchTab = (tab) => {
  activeTab.value = tab;
  currentPage.value = 1;
  searchQuery.value = '';
  selectedEscalationFilter.value = 'all';
  selectedScheduleDateFilter.value = SCHEDULE_DATE_FILTER.ALL;
  if (selectedCategory.value === 'borrowing') {
    selectedServiceFilter.value = '';
  }
  clearRouteQueryTicket();
};

// ======================= JOB REQUESTS COUNTS =======================
// Procedural Step 1: New Requests (newly submitted, awaiting ocular inspection setup)
const jobNewRequestsCount = computed(() => {
  const list = (queuesData.value.pending || []).filter(
    t => !t.is_borrowing && !isBorrowingService(t) && !t.is_approval_delayed && !hasOcularInspectionCompleted(t) && !isTicketUnderInspection(t)
  );
  return isDirector.value ? list.filter(t => Boolean(t.is_escalated_to_director)).length : list.length;
});

// Procedural Step 2: Under Inspection (scheduled / currently undergoing on-site assessment)
const jobUnderInspectionCount = computed(() => {
  const list = (queuesData.value.pending || []).filter(
    t => !t.is_borrowing && !isBorrowingService(t) && !t.is_approval_delayed && !hasOcularInspectionCompleted(t) && isTicketUnderInspection(t)
  );
  return isDirector.value ? list.filter(t => Boolean(t.is_escalated_to_director)).length : list.length;
});

// Procedural Step 3: Approval Requests (inspection complete / escalated, awaiting approval)
const jobPendingCount = computed(() => {
  const list = (queuesData.value.pending || []).filter(
    t => !t.is_borrowing && !isBorrowingService(t) && !t.is_approval_delayed && (hasOcularInspectionCompleted(t) || Boolean(t.is_escalated_to_director))
  );
  return isDirector.value ? list.filter(t => Boolean(t.is_escalated_to_director)).length : list.length;
});

// Procedural Step 4: Approval Delays (on hold for materials procurement, etc.)
const jobDelayedCount = computed(() => {
  const list = (queuesData.value.delayed || []).filter(t => !t.is_borrowing && !isBorrowingService(t));
  return isDirector.value ? list.filter(t => Boolean(t.is_escalated_to_director)).length : list.length;
});

const jobApprovedCount = computed(() => (queuesData.value.approved || []).filter(t => !t.is_borrowing && !isBorrowingService(t)).length);
const jobDispatchedCount = computed(() => (queuesData.value.dispatched || []).filter(t => !t.is_borrowing && !isBorrowingService(t)).length);
const jobActiveCount = computed(() => (queuesData.value.active || []).filter(t => !t.is_borrowing && !isBorrowingService(t)).length);

const totalJobRequestsCount = computed(() => {
  if (isPendingOnlyMode.value) {
    return jobNewRequestsCount.value + jobUnderInspectionCount.value + jobPendingCount.value + jobDelayedCount.value;
  }
  return jobNewRequestsCount.value + jobUnderInspectionCount.value + jobPendingCount.value + jobDelayedCount.value + jobApprovedCount.value + jobDispatchedCount.value + jobActiveCount.value;
});

const escalatedPendingCount = computed(() => {
  return (queuesData.value.pending || []).filter(
    t => !t.is_borrowing && !isBorrowingService(t) && !t.is_approval_delayed && (hasOcularInspectionCompleted(t) || Boolean(t.is_escalated_to_director)) && t.is_escalated_to_director
  ).length;
});

// ======================= BORROWING REQUESTS COLLECTIONS & COUNTS =======================
const borrowingPendingTickets = computed(() => {
  const map = new Map();
  (queuesData.value.borrowing || []).forEach(t => {
    const s = String(t.status || t.borrowing_status || '').toLowerCase();
    if (['pending_director', 'pending'].includes(s)) {
      map.set(String(t.id || t.ticketId), t);
    }
  });
  (queuesData.value.pending || []).forEach(t => {
    if (t.is_borrowing || isBorrowingService(t)) {
      const existing = map.get(String(t.id || t.ticketId));
      if (existing) {
        map.set(String(t.id || t.ticketId), {
          ...existing,
          ...t,
          borrowing: existing.borrowing || t.borrowing,
          is_escalated_to_director: Boolean(t.is_escalated_to_director ?? existing.is_escalated_to_director),
          escalation_reason: t.escalation_reason || existing.escalation_reason || '',
          escalated_at: t.escalated_at || existing.escalated_at || null,
          escalated_by: t.escalated_by || existing.escalated_by || null,
          escalated_by_name: t.escalated_by_name || existing.escalated_by_name || null,
        });
      } else {
        map.set(String(t.id || t.ticketId), t);
      }
    }
  });
  let list = Array.from(map.values());
  if (isDirector.value) {
    // In Director view for all units, only borrowing requests requested for Director approval appear.
    list = list.filter(t => Boolean(t.is_escalated_to_director));
  }
  return list;
});

const borrowingDelayedTickets = computed(() => {
  const map = new Map();
  (queuesData.value.delayed || []).forEach(t => {
    if (t.is_borrowing || isBorrowingService(t)) {
      map.set(String(t.id || t.ticketId), t);
    }
  });
  (queuesData.value.borrowing || []).forEach(t => {
    const s = String(t.status || t.borrowing_status || '').toLowerCase();
    if (['delayed', 'approval_delayed'].includes(s)) {
      map.set(String(t.id || t.ticketId), t);
    }
  });
  let list = Array.from(map.values());
  if (isDirector.value) {
    list = list.filter(t => Boolean(t.is_escalated_to_director));
  }
  return list;
});

const borrowingApprovedTickets = computed(() => {
  const map = new Map();
  (queuesData.value.borrowing || []).forEach(t => {
    const s = String(t.status || t.borrowing_status || '').toLowerCase();
    if (['approved_director', 'approved'].includes(s)) {
      map.set(String(t.id || t.ticketId), t);
    }
  });
  (queuesData.value.approved || []).forEach(t => {
    if (t.is_borrowing || isBorrowingService(t)) {
      map.set(String(t.id || t.ticketId), t);
    }
  });
  return Array.from(map.values());
});

const borrowingAssignedTickets = computed(() => {
  const map = new Map();
  (queuesData.value.borrowing || []).forEach(t => {
    const s = String(t.status || t.borrowing_status || '').toLowerCase();
    if (['ready_for_pickup', 'inventory_assigned'].includes(s)) {
      map.set(String(t.id || t.ticketId), t);
    }
  });
  (queuesData.value.dispatched || []).forEach(t => {
    if (t.is_borrowing || isBorrowingService(t)) {
      const s = String(t.status || t.borrowing_status || '').toLowerCase();
      if (['ready_for_pickup', 'inventory_assigned'].includes(s) || t.current_step == 4) {
        map.set(String(t.id || t.ticketId), t);
      }
    }
  });
  return Array.from(map.values());
});

const borrowingReturnTickets = computed(() => {
  const map = new Map();
  (queuesData.value.borrowing || []).forEach(t => {
    const s = String(t.status || t.borrowing_status || '').toLowerCase();
    if (['picked_up', 'overdue'].includes(s)) {
      map.set(String(t.id || t.ticketId), t);
    }
  });
  (queuesData.value.active || []).forEach(t => {
    if (t.is_borrowing || isBorrowingService(t)) {
      const s = String(t.status || t.borrowing_status || '').toLowerCase();
      if (['picked_up', 'overdue'].includes(s) || t.current_step != 4) {
        map.set(String(t.id || t.ticketId), t);
      }
    }
  });
  return Array.from(map.values());
});

const borrowingPendingCount = computed(() => borrowingPendingTickets.value.length);
const borrowingDelayedCount = computed(() => borrowingDelayedTickets.value.length);
const borrowingApprovedCount = computed(() => borrowingApprovedTickets.value.length);
const borrowingAssignedCount = computed(() => borrowingAssignedTickets.value.length);
const borrowingReturnCount = computed(() => borrowingReturnTickets.value.length);
const totalBorrowingRequestsCount = computed(() => {
  if (isPendingOnlyMode.value) {
    return borrowingPendingCount.value + borrowingDelayedCount.value;
  }
  return borrowingPendingCount.value + borrowingDelayedCount.value + borrowingApprovedCount.value + borrowingAssignedCount.value + borrowingReturnCount.value;
});

// Pending tab composite counts for Unit Head filter pills (Job & Borrowing)
const pendingTabTotalCount = computed(() => {
  if (selectedCategory.value === 'job') {
    return jobPendingCount.value;
  }
  return borrowingPendingCount.value;
});

const pendingTabEscalatedCount = computed(() => {
  if (selectedCategory.value === 'job') {
    return escalatedPendingCount.value;
  }
  return borrowingPendingTickets.value.filter(t => t.is_escalated_to_director).length;
});

const pendingTabRoutineCount = computed(() => {
  return Math.max(0, pendingTabTotalCount.value - pendingTabEscalatedCount.value);
});

// Borrowing status badge styling
const borrowingStatusBadgeClass = (status) => {
  switch (String(status || '').toLowerCase()) {
    case 'pending_director':
    case 'pending':
      return 'bg-purple-50 text-purple-700 border-purple-200';
    case 'approved_director':
      return 'bg-blue-50 text-blue-700 border-blue-200';
    case 'inventory_assigned':
      return 'bg-sky-50 text-sky-700 border-sky-200';
    case 'ready_for_pickup':
      return 'bg-amber-50 text-amber-700 border-amber-200';
    case 'picked_up':
      return 'bg-emerald-50 text-emerald-700 border-emerald-200';
    case 'overdue':
      return 'bg-rose-50 text-rose-700 border-rose-200';
    case 'returned':
      return 'bg-slate-50 text-slate-700 border-slate-200';
    default:
      return 'bg-slate-50 text-slate-700 border-slate-200';
  }
};

const formatBorrowingStatus = (status) => {
  const s = String(status || '').toLowerCase();
  if (s === 'pending_director' || s === 'pending') return 'Pending Approval';
  if (s === 'ready_for_pickup') return 'Ready for Pickup';
  if (s === 'inventory_assigned') return 'Inventory Assigned';
  if (s === 'approved_director') return 'Approved (Prepping)';
  if (s === 'picked_up') return 'In Use (Awaiting Return)';
  if (s === 'overdue') return 'Overdue Return';
  if (s === 'returned') return 'Returned';
  return String(status).replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase());
};

// Collaboration helper: checks if ticket is a cross-unit collaboration
const isCollabTicket = (ticket) => {
  if (!ticket) return false;
  if (ticket.is_collab || ticket.is_collaboration) return true;
  if (ticket.collaborating_unit_code || ticket.collaborating_unit_id) return true;
  if (Array.isArray(ticket.collaborations) && ticket.collaborations.length > 0) return true;
  if (ticket.collaboration_status) return true;
  if (Array.isArray(ticket.collab_assignments) && ticket.collab_assignments.length > 0) return true;
  if (Array.isArray(ticket.other_unit_assignments) && ticket.other_unit_assignments.length > 0) return true;
  const s = String(ticket.service || ticket.service_type || ticket.title || '').toLowerCase();
  return s.includes('collab') || s.includes('joint');
};

// Pagination state
const currentPage = ref(1);
const perPage = ref(15);

// Modals
const showConfirmModal = ref(false);
const isEmergencyApproval = ref(false);
const ticketToApprove = ref(null);
const ticketToDecline = ref(null);
const declineReasonInput = ref('');
const selectedTicketForModal = ref(null);

// Delay Approval Modal
const ticketToDelay = ref(null);
const selectedDelayPreset = ref('');
const delayNotesInput = ref('');
const isSubmittingDelay = ref(false);

const delayPresets = [
  'Awaiting Procurement of Materials',
];

// Extension Modal
const showExtensionModal = ref(false);
const ticketToExtend = ref(null);

// Notation / Requestor News Update Modal
const showNotationModal = ref(false);
const ticketForNotation = ref(null);

// Reschedule Scheduled Ticket Modal
const showRescheduleModal = ref(false);
const ticketForReschedule = ref(null);

// Set For Inspection Modal (Procedural Step: New Requests -> Under Inspection)
const showSetForInspectionModal = ref(false);
const ticketForInspection = ref(null);

const openSetForInspectionModal = (ticket) => {
  ticketForInspection.value = ticket;
  showSetForInspectionModal.value = true;
};

const openSetForInspectionFromModal = () => {
  if (selectedTicketForModal.value) {
    ticketForInspection.value = selectedTicketForModal.value;
    closeDetailsModal();
    showSetForInspectionModal.value = true;
  }
};

const closeSetForInspectionModal = () => {
  showSetForInspectionModal.value = false;
  ticketForInspection.value = null;
};

const handleInspectionSet = (payload) => {
  if (payload?.ticketId) {
    const targetId = String(payload.ticketId);
    const applyPatch = (t) => ({
      ...t,
      is_under_inspection: 1,
      status_label: 'Under Inspection',
      current_step: 3,
      staff_notation: payload.notation || t.staff_notation,
      notation: payload.notation || t.notation,
      hasNotation: Boolean(payload.notation || t.hasNotation),
    });
    queuesData.value.pending = (queuesData.value.pending || []).map((t) =>
      String(t.id || t.ticketId) === targetId ? applyPatch(t) : t
    );
    if (selectedTicketForModal.value && String(selectedTicketForModal.value.id || selectedTicketForModal.value.ticketId) === targetId) {
      selectedTicketForModal.value = applyPatch(selectedTicketForModal.value);
    }
  }
  // Automatically switch tab to 'under_inspection' so user sees the newly set ticket
  activeTab.value = 'under_inspection';
  fetchAllQueues();
};

const revertToNewRequests = async (ticket) => {
  const ticketId = ticket.ticketId || ticket.id;
  try {
    try {
      await unsetTicketForInspection(ticketId);
    } catch (endpointErr) {
      console.warn('Dedicated unset-inspection endpoint returned error, falling back:', endpointErr);
      await saveTicketNotation(ticketId, {
        notation: '',
        staff_notation: '',
      });
    }
    toast.info(`Ticket #${ticketId} reverted to New Requests.`);
    const applyPatch = (t) => ({
      ...t,
      is_under_inspection: 0,
      status_label: 'Pending Approval',
      current_step: 2,
    });
    queuesData.value.pending = (queuesData.value.pending || []).map((t) =>
      String(t.id || t.ticketId) === String(ticketId) ? applyPatch(t) : t
    );
    if (selectedTicketForModal.value && String(selectedTicketForModal.value.id || selectedTicketForModal.value.ticketId) === String(ticketId)) {
      selectedTicketForModal.value = applyPatch(selectedTicketForModal.value);
    }
    activeTab.value = 'new';
    fetchAllQueues();
  } catch (err) {
    console.error('Failed to revert ticket to new requests:', err);
    toast.error('Failed to revert ticket to New Requests.');
  }
};

// Ocular Inspection Result Modal
const showOcularInspectionModal = ref(false);
const ticketForOcularInspection = ref(null);

const promptOcularRequirement = (ticket) => {
  toast.warning('Ocular inspection result or required materials list must be logged before requesting approval or approving.');
  openOcularInspectionModal(ticket);
};

const isOcularInspection = (ticket) => isOcularInspectionDelay(ticket);

const openOcularInspectionModal = (ticket) => {
  ticketForOcularInspection.value = ticket;
  showOcularInspectionModal.value = true;
};

const closeOcularInspectionModal = () => {
  showOcularInspectionModal.value = false;
  ticketForOcularInspection.value = null;
};

const handleOcularInspectionSaved = (payload) => {
  if (payload?.ticketId) {
    const targetId = String(payload.ticketId);
    const applyPatch = (t) => ({
      ...t,
      staff_notation: payload.notation,
      notation: payload.notation,
      hasNotation: true,
    });
    queuesData.value.pending = (queuesData.value.pending || []).map((t) =>
      String(t.id || t.ticketId) === targetId ? applyPatch(t) : t
    );
    queuesData.value.delayed = (queuesData.value.delayed || []).map((t) =>
      String(t.id || t.ticketId) === targetId ? applyPatch(t) : t
    );
    if (selectedTicketForModal.value && String(selectedTicketForModal.value.id || selectedTicketForModal.value.ticketId) === targetId) {
      selectedTicketForModal.value = applyPatch(selectedTicketForModal.value);
    }
  }
  fetchAllQueues();
};

// Ocular Required Materials Modal
const showOcularMaterialsModal = ref(false);
const ticketForOcularMaterials = ref(null);

const openOcularMaterialsModal = (ticket) => {
  ticketForOcularMaterials.value = ticket;
  showOcularMaterialsModal.value = true;
};

const closeOcularMaterialsModal = () => {
  showOcularMaterialsModal.value = false;
  ticketForOcularMaterials.value = null;
};

const handleOcularMaterialsSaved = (payload) => {
  if (payload?.ticketId) {
    const targetId = String(payload.ticketId);
    const applyPatch = (t) => ({
      ...t,
      required_materials: Array.isArray(payload.required_materials) ? payload.required_materials : t.required_materials,
      required_materials_status: payload.required_materials_status || 'awaiting_requestor',
      required_materials_notes: payload.required_materials_notes ?? t.required_materials_notes,
      required_materials_requested_at: payload.required_materials_requested_at ?? t.required_materials_requested_at,
    });
    queuesData.value.pending = (queuesData.value.pending || []).map((t) =>
      String(t.id || t.ticketId) === targetId ? applyPatch(t) : t
    );
    queuesData.value.delayed = (queuesData.value.delayed || []).map((t) =>
      String(t.id || t.ticketId) === targetId ? applyPatch(t) : t
    );
    if (selectedTicketForModal.value && String(selectedTicketForModal.value.id || selectedTicketForModal.value.ticketId) === targetId) {
      selectedTicketForModal.value = applyPatch(selectedTicketForModal.value);
    }
  }
  fetchAllQueues();
};

// Live working durations for active tickets
const liveWorkingDurations = ref({});
let pollingInterval = null;
let durationInterval = null;

const activeTabLabel = computed(() => {
  if (selectedCategory.value === 'job') {
    switch (activeTab.value) {
      case 'new':
      case 'new_requests': return 'New Requests';
      case 'under_inspection': return 'Under Inspection';
      case 'pending': return isDirector.value ? 'Requests for Director Approval' : 'Approval Requests';
      case 'delayed': return 'Approval Delays';
      case 'approved': return 'Approved Requests';
      case 'dispatched': return 'Dispatched Requests';
      case 'active': return 'Work in Progress';
      default: return 'Job Requests';
    }
  } else {
    switch (activeTab.value) {
      case 'pending': return isDirector.value ? 'Borrowing Requests for Director Approval' : 'Borrowing Approval Requests';
      case 'delayed': return 'Borrowing Approval Delays';
      case 'approved': return 'Approved Borrowing Requests';
      case 'assigned': return 'Inventory Assigned (Waiting Pickup)';
      case 'return': return 'Awaiting Return';
      default: return 'Borrowing Requests';
    }
  }
});

const emptyTabMessage = computed(() => {
  if (selectedCategory.value === 'job') {
    if (activeTab.value === 'new' || activeTab.value === 'new_requests') {
      return isDirector.value
        ? 'No new job requests escalated for Director inspection review.'
        : 'No new job requests awaiting inspection setup.';
    }
    if (activeTab.value === 'under_inspection') {
      return 'No job tickets currently undergoing ocular inspection.';
    }
    if (activeTab.value === 'pending') {
      return isDirector.value
        ? 'No job tickets currently awaiting Director approval.'
        : 'No pending job requests matching current filters.';
    }
    if (activeTab.value === 'dispatched' && selectedScheduleDateFilter.value !== SCHEDULE_DATE_FILTER.ALL) {
      return 'No dispatched jobs scheduled in the selected implementation date range.';
    }
    return `No ${activeTabLabel.value.toLowerCase()} matching current filters.`;
  } else {
    if (activeTab.value === 'pending') {
      return isDirector.value
        ? 'No borrowing requests currently awaiting Director approval.'
        : 'No pending borrowing requests matching current filters.';
    }
    return `No borrowing records in ${activeTabLabel.value.toLowerCase()}.`;
  }
});

const currentTabTickets = computed(() => {
  if (selectedCategory.value === 'job') {
    let list = [];
    switch (activeTab.value) {
      case 'new':
      case 'new_requests':
        list = (queuesData.value.pending || []).filter(
          t => !t.is_borrowing && !isBorrowingService(t) && !t.is_approval_delayed && !hasOcularInspectionCompleted(t) && !isTicketUnderInspection(t)
        );
        if (isDirector.value) {
          list = list.filter(t => Boolean(t.is_escalated_to_director));
        }
        break;
      case 'under_inspection':
        list = (queuesData.value.pending || []).filter(
          t => !t.is_borrowing && !isBorrowingService(t) && !t.is_approval_delayed && !hasOcularInspectionCompleted(t) && isTicketUnderInspection(t)
        );
        if (isDirector.value) {
          list = list.filter(t => Boolean(t.is_escalated_to_director));
        }
        break;
      case 'pending':
        list = (queuesData.value.pending || []).filter(
          t => !t.is_borrowing && !isBorrowingService(t) && !t.is_approval_delayed && (hasOcularInspectionCompleted(t) || Boolean(t.is_escalated_to_director))
        );
        if (isDirector.value) {
          list = list.filter(t => Boolean(t.is_escalated_to_director));
        }
        break;
      case 'delayed':
        list = (queuesData.value.delayed || []).filter(t => !t.is_borrowing && !isBorrowingService(t));
        if (isDirector.value) {
          list = list.filter(t => Boolean(t.is_escalated_to_director));
        }
        break;
      case 'approved':
        list = (queuesData.value.approved || []).filter(t => !t.is_borrowing && !isBorrowingService(t));
        break;
      case 'dispatched':
        list = (queuesData.value.dispatched || []).filter(t => !t.is_borrowing && !isBorrowingService(t));
        break;
      case 'active':
        list = (queuesData.value.active || []).filter(t => !t.is_borrowing && !isBorrowingService(t));
        break;
      default:
        list = [];
    }
    return list;
  } else {
    switch (activeTab.value) {
      case 'pending':
        return borrowingPendingTickets.value;
      case 'delayed':
        return borrowingDelayedTickets.value;
      case 'approved':
        return borrowingApprovedTickets.value;
      case 'assigned':
        return borrowingAssignedTickets.value;
      case 'return':
        return borrowingReturnTickets.value;
      default:
        return [];
    }
  }
});

const serviceCategories = computed(() => {
  const set = new Set(servicesList.value);
  Object.values(queuesData.value).flat().forEach(t => {
    if (!t.is_borrowing && !isBorrowingService(t) && t.service && t.service.trim()) {
      set.add(t.service.trim());
    }
  });
  return Array.from(set);
});

// Filtered tickets based on search & category
const baseFilteredTickets = computed(() => {
  let list = currentTabTickets.value;

  // Escalation filter for Pending and Under Inspection tabs
  if (activeTab.value === 'pending' || activeTab.value === 'under_inspection') {
    if (isDirector.value) {
      list = list.filter(t => Boolean(t.is_escalated_to_director));
    } else if (selectedEscalationFilter.value !== 'all') {
      if (selectedEscalationFilter.value === 'escalated') {
        list = list.filter(t => Boolean(t.is_escalated_to_director));
      } else if (selectedEscalationFilter.value === 'routine') {
        list = list.filter(t => !t.is_escalated_to_director);
      }
    }
  }

  // Service filter (Job Requests only)
  if (selectedCategory.value === 'job' && selectedServiceFilter.value) {
    const target = selectedServiceFilter.value.trim().toLowerCase();
    list = list.filter(t => {
      const s = (t.service || t.service_type || '').trim().toLowerCase();
      return s === target;
    });
  }

  // Search query
  if (searchQuery.value.trim()) {
    const q = searchQuery.value.toLowerCase().trim();
    list = list.filter(t => 
      (t.ticketId && String(t.ticketId).toLowerCase().includes(q)) ||
      (t.requestedBy && t.requestedBy.toLowerCase().includes(q)) ||
      (t.service && t.service.toLowerCase().includes(q)) ||
      (t.title && t.title.toLowerCase().includes(q)) ||
      (t.description && t.description.toLowerCase().includes(q)) ||
      (t.location && t.location.toLowerCase().includes(q)) ||
      (t.office_room && t.office_room.toLowerCase().includes(q)) ||
      (t.escalation_reason && t.escalation_reason.toLowerCase().includes(q)) ||
      (t.item_requested && t.item_requested.toLowerCase().includes(q)) ||
      (t.item_name_requested && t.item_name_requested.toLowerCase().includes(q)) ||
      (t.borrowing_status && t.borrowing_status.toLowerCase().includes(q)) ||
      (t.assignment?.personnel_name && t.assignment.personnel_name.toLowerCase().includes(q))
    );
  }

  return list;
});

const dispatchedDateCounts = computed(() => {
  if (selectedCategory.value !== 'job' || activeTab.value !== 'dispatched') {
    return { all: 0, thisWeek: 0, thisMonth: 0 };
  }
  return countTicketsByScheduleDate(baseFilteredTickets.value);
});

const filteredTickets = computed(() => {
  if (selectedCategory.value === 'job' && activeTab.value === 'dispatched') {
    return filterTicketsByScheduleDate(baseFilteredTickets.value, selectedScheduleDateFilter.value);
  }
  return baseFilteredTickets.value;
});

// Paginated subset
const totalPages = computed(() => Math.max(1, Math.ceil(filteredTickets.value.length / perPage.value)));
watch(totalPages, (nextTotal) => {
  if (currentPage.value > nextTotal) {
    currentPage.value = nextTotal;
  }
});

const paginatedTickets = computed(() => {
  const start = (currentPage.value - 1) * perPage.value;
  return filteredTickets.value.slice(start, start + perPage.value);
});

const paginationRange = computed(() => {
  if (filteredTickets.value.length === 0) return { start: 0, end: 0 };
  const start = (currentPage.value - 1) * perPage.value + 1;
  const end = Math.min(currentPage.value * perPage.value, filteredTickets.value.length);
  return { start, end };
});

const changePage = (page) => {
  if (page < 1 || page > totalPages.value) return;
  currentPage.value = page;
};

const getInitials = (name) => {
  if (!name) return 'U';
  const parts = name.trim().split(' ');
  if (parts.length >= 2) {
    return (parts[0][0] + parts[1][0]).toUpperCase();
  }
  return name.substring(0, 2).toUpperCase();
};

const formatDate = (val) => {
  if (!val) return 'N/A';
  const raw = String(val).trim();
  if (!raw || raw.startsWith('0000')) return 'N/A';
  const d = parseDateLocal(val);
  return !d || isNaN(d.getTime()) ? val : d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
};

// Map ticket payload helper
const mapTicket = (t) => {
  const requesterName = t.first_name || t.last_name 
    ? `${t.first_name || ''} ${t.last_name || ''}`.trim() 
    : 'End User';
  const isBorrowing = Boolean(t.is_borrowing) || isBorrowingService(t);
  const assignmentObj = t.assignment || (Array.isArray(t.assignments) && t.assignments[0]) || null;
  const implDate = assignmentObj?.implementation_date || t.implementation_date || t.implementationDate || t.project_target_date || null;
  return {
    ...t,
    ticketId: t.id,
    title: t.title,
    service: t.service_type,
    service_type: t.service_type,
    description: t.description,
    date: t.submitted_at 
      ? new Date(t.submitted_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
      : 'N/A',
    requestedBy: requesterName,
    email: t.email || '',
    contact: t.requester_contact || t.contact_number || t.contact_no || t.user?.contact_number || t.details?.contact_number || '',
    contact_number: t.contact_number || t.requester_contact || t.contact_no || t.user?.contact_number || t.details?.contact_number || '',
    student_id_number: t.student_id_number || '',
    location: t.location || t.college_building,
    office_room: t.office_room,
    attachments: t.attachments || [],
    is_borrowing: isBorrowing,
    borrowing: isBorrowing ? (t.borrowing || null) : null,
    details: t.details || null,
    implementation_date: implDate,
    implementationDate: implDate,
    assignment: assignmentObj || t.assignment,
    item_name_requested: isBorrowing ? (t.item_name_requested || t.borrowing?.item_name_requested || '') : '',
    item_model_requested: isBorrowing ? (t.item_model_requested || t.borrowing?.item_model_requested || null) : null,
    quantity_needed: isBorrowing ? (t.quantity_needed ?? t.borrowing?.quantity_needed ?? 1) : 1,
    assigned_quantity: isBorrowing ? (t.assigned_quantity ?? t.borrowing?.assigned_quantity ?? null) : null,
    date_needed: isBorrowing ? (t.date_needed || t.borrowing?.date_needed || null) : null,
    expected_return_date: isBorrowing ? (t.expected_return_date || t.borrowing?.expected_return_date || null) : null,
    purpose_project: isBorrowing ? (t.purpose_project || t.borrowing?.purpose_project || t.description || '') : '',
    borrowing_status: isBorrowing ? (t.borrowing_status || t.borrowing?.status || '') : '',
    working_days: Number(t.working_days || t.project_working_days || t.assignment?.working_days) || 1,
    extension_days: Number(t.extension_days) || 0,
    overtime_hours: Number(t.overtime_hours) || 0,
    is_emergency: isBorrowing ? false : Boolean(Number(t.is_emergency) === 1 || t.is_emergency === true || t.urgency === 'Emergency' || t.urgency === 'High'),
    is_recategorized: Boolean(Number(t.is_recategorized) === 1 || t.is_recategorized === true),
    original_service_type: t.original_service_type || null,
    recategorization_reason: t.recategorization_reason || '',
    recategorized_at: t.recategorized_at || null,
    is_approval_delayed: Boolean(Number(t.is_approval_delayed) === 1 || t.is_approval_delayed === true),
    approval_delay_reason: t.approval_delay_reason || '',
    approval_delayed_at: t.approval_delayed_at || null,
    approval_delayed_by: t.approval_delayed_by || null,
    delayed_by_first_name: t.delayed_by_first_name || '',
    delayed_by_last_name: t.delayed_by_last_name || '',
    required_materials: Array.isArray(t.required_materials) ? t.required_materials : [],
    required_materials_status: t.required_materials_status || 'none',
    required_materials_notes: t.required_materials_notes || '',
    required_materials_requested_at: t.required_materials_requested_at || null,
    required_materials_confirmed_at: t.required_materials_confirmed_at || null,
    requestor_materials_note: t.requestor_materials_note || '',
    is_escalated_to_director: Boolean(Number(t.is_escalated_to_director) === 1 || t.is_escalated_to_director === true),
    escalation_reason: t.escalation_reason || '',
    escalated_at: t.escalated_at || null,
    escalated_by: t.escalated_by || null,
    escalated_by_name: t.escalated_by_name || (t.escalated_by_first_name ? `${t.escalated_by_first_name} ${t.escalated_by_last_name || ''}`.trim() : ''),
    is_collab: Boolean(
      t.is_collab || t.is_collaboration ||
      t.collaborating_unit_code || t.collaborating_unit_id ||
      (Array.isArray(t.collaborations) && t.collaborations.length > 0) ||
      t.collaboration_status ||
      (Array.isArray(t.collab_assignments) && t.collab_assignments.length > 0) ||
      (Array.isArray(t.other_unit_assignments) && t.other_unit_assignments.length > 0) ||
      String(t.service_type || t.title || '').toLowerCase().includes('collab') ||
      String(t.service_type || t.title || '').toLowerCase().includes('joint')
    ),
  };
};

// Map borrowing request helper
const mapBorrowingTicket = (r) => {
  const borrowerName = r.borrower_name || r.user_name || r.requester_name || 'Borrower';
  return {
    ...r,
    id: r.ticket_id || r.id,
    ticketId: r.ticket_id || r.id,
    requestedBy: borrowerName,
    requesterName: borrowerName,
    email: r.email || r.borrower_email || '',
    contact: r.contact || r.contact_number || r.contact_no || '',
    contact_number: r.contact || r.contact_number || r.contact_no || '',
    student_id_number: r.student_id_number || r.borrower_id_number || '',
    location: r.college_building || r.office_name || r.department || r.location || (currentUnit.value + ' Center'),
    office_room: r.office_room || r.room || '',
    service: 'Borrowing Request',
    service_type: 'Borrowing Request',
    title: r.item_name_requested ? `Borrow: ${r.item_name_requested}` : 'Tools / Equipment Borrowing Request',
    description: r.purpose_project || r.purpose || ('Borrowing of ' + currentUnit.value + ' tools/equipment'),
    item_requested: r.item_name_requested || r.item_name || 'Tools / Equipment',
    item_name_requested: r.item_name_requested || r.item_name || 'Tools / Equipment',
    item_model: r.item_model_requested || r.item_model || '',
    item_model_requested: r.item_model_requested || r.item_model || '',
    quantity: r.assigned_quantity || r.quantity_needed || 1,
    quantity_needed: r.quantity_needed || 1,
    assigned_quantity: r.assigned_quantity || null,
    date_needed: r.date_needed,
    expected_return_date: r.expected_return_date,
    purpose_project: r.purpose_project || r.purpose || '',
    borrowing_status: r.status,
    status: r.status,
    is_borrowing: true,
    borrowing: r,
    is_emergency: false,
    is_escalated_to_director: Boolean(Number(r.is_escalated_to_director) === 1 || r.is_escalated_to_director === true),
    escalation_reason: r.escalation_reason || '',
    escalated_at: r.escalated_at || null,
    escalated_by: r.escalated_by || null,
    escalated_by_name: r.escalated_by_name || (r.escalated_by_first_name ? `${r.escalated_by_first_name} ${r.escalated_by_last_name || ''}`.trim() : ''),
    is_approval_delayed: Boolean(Number(r.is_approval_delayed) === 1 || r.is_approval_delayed === true),
    approval_delay_reason: r.approval_delay_reason || '',
    approval_delayed_at: r.approval_delayed_at || null,
    date: r.created_at || r.submitted_at
      ? new Date(r.created_at || r.submitted_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
      : 'N/A',
  };
};

const fetchAllQueues = async (isManual = false) => {
  const start = Date.now();
  isLoading.value = true;
  try {
    const [pendingRes, delayedRes, dispatchRes, activeRes, borrowingRes] = await Promise.allSettled([
      fetchPendingQueue(currentUnit.value),
      fetchDelayedApprovalQueue(currentUnit.value),
      fetchDispatchQueue(currentUnit.value),
      fetchActiveTickets(currentUnit.value),
      getBorrowingQueue({ per_page: 500 }, unitLower.value),
    ]);

    if (pendingRes.status === 'fulfilled' && pendingRes.value.data?.data?.tickets) {
      const allPending = pendingRes.value.data.data.tickets.map(mapTicket);
      queuesData.value.pending = allPending;
      queueCounts.value.pending = queuesData.value.pending.length;
    }

    if (delayedRes.status === 'fulfilled' && delayedRes.value.data?.data?.tickets) {
      queuesData.value.delayed = delayedRes.value.data.data.tickets.map(mapTicket);
      queueCounts.value.delayed = queuesData.value.delayed.length;
    }

    if (dispatchRes.status === 'fulfilled' && dispatchRes.value.data?.data?.tickets) {
      queuesData.value.approved = dispatchRes.value.data.data.tickets.map(mapTicket);
      queueCounts.value.approved = queuesData.value.approved.length;
    }

    if (activeRes.status === 'fulfilled' && activeRes.value.data?.data?.tickets) {
      const allActiveOrScheduled = activeRes.value.data.data.tickets.map(mapTicket);
      queuesData.value.dispatched = allActiveOrScheduled.filter(t => t.current_step == 4 || t.status === 'scheduled');
      queueCounts.value.dispatched = queuesData.value.dispatched.length;

      queuesData.value.active = allActiveOrScheduled.filter(t => t.current_step != 4 && t.status !== 'scheduled');
      queueCounts.value.active = queuesData.value.active.length;
    }

    if (borrowingRes.status === 'fulfilled') {
      const bList = borrowingRes.value.data?.data?.borrowing_requests || [];
      const activeBorrowingList = bList.filter(r => {
        const s = String(r.status || '').toLowerCase();
        return ['pending_director', 'pending', 'ready_for_pickup', 'inventory_assigned', 'approved_director', 'picked_up', 'overdue'].includes(s);
      });
      queuesData.value.borrowing = activeBorrowingList.map(mapBorrowingTicket);
      queueCounts.value.borrowing = queuesData.value.borrowing.length;
    }

    updateLiveWorkingDurations();
    checkRouteQueryTicket();
  } catch (error) {
    console.error('Failed to fetch ' + currentUnit.value + ' queues:', error);
  } finally {
    if (isManual) {
      const elapsed = Date.now() - start;
      if (elapsed < 600) {
        await new Promise(r => setTimeout(r, 600 - elapsed));
      }
      toast.success('Page refreshed');
    }
    isLoading.value = false;
  }
};

// Institutional working hours calculation (Mon-Fri 8am-5pm, skips weekends and holidays)
const updateLiveWorkingDurations = () => {
  const result = {};
  const activeList = queuesData.value.active || [];
  activeList.forEach(t => {
    const start = t.assignment?.dispatched_at || t.project_actual_start || t.assignment?.implementation_date || t.assignment?.assigned_at;
    if (start) {
      const duration = calculateWorkingHoursElapsed(start, new Date(), t.overtime_hours);
      result[t.id] = duration.formatted;
    } else {
      result[t.id] = 'Scheduled';
    }
  });
  liveWorkingDurations.value = result;
};

const isTicketHighlighted = (ticket) => {
  const target = route.query.ticket || route.query.ticketId || route.query.highlight;
  if (!target || !ticket) return false;
  const targetStr = String(target).toLowerCase().trim().replace(/^#/, '');
  const idStr = String(ticket.id || '').toLowerCase().trim().replace(/^#/, '');
  const ticketIdStr = String(ticket.ticketId || '').toLowerCase().trim().replace(/^#/, '');
  return targetStr === idStr || targetStr === ticketIdStr;
};

const checkRouteQueryTicket = () => {
  const targetId = route.query.ticket || route.query.ticketId || route.query.highlight;
  if (!targetId || handledRouteQueryTicketId === String(targetId)) return;
  const allTickets = Object.values(queuesData.value).flat();
  if (allTickets.length === 0) {
    if (!isLoading.value) {
      fetchAllQueues();
    }
    return;
  }

  const targetStr = String(targetId).toLowerCase().trim().replace(/^#/, '');
  const match = allTickets.find(t => {
    const idStr = String(t.id || '').toLowerCase().trim().replace(/^#/, '');
    const ticketIdStr = String(t.ticketId || '').toLowerCase().trim().replace(/^#/, '');
    return idStr === targetStr || ticketIdStr === targetStr;
  });

  if (match) {
    handledRouteQueryTicketId = String(targetId);
    selectedTicketForModal.value = match;
    if (selectedScheduleDateFilter.value !== SCHEDULE_DATE_FILTER.ALL) {
      selectedScheduleDateFilter.value = SCHEDULE_DATE_FILTER.ALL;
    }

    const isBorrowing = Boolean(match.is_borrowing || isBorrowingService(match));
    if (isBorrowing) {
      selectedCategory.value = 'borrowing';
      if (borrowingPendingTickets.value.some(t => String(t.id) === String(match.id))) {
        activeTab.value = 'pending';
      } else if (borrowingDelayedTickets.value.some(t => String(t.id) === String(match.id))) {
        activeTab.value = 'delayed';
      } else if (borrowingApprovedTickets.value.some(t => String(t.id) === String(match.id))) {
        activeTab.value = isPendingOnlyMode.value ? 'pending' : 'approved';
      } else if (borrowingAssignedTickets.value.some(t => String(t.id) === String(match.id))) {
        activeTab.value = isPendingOnlyMode.value ? 'pending' : 'assigned';
      } else if (borrowingReturnTickets.value.some(t => String(t.id) === String(match.id))) {
        activeTab.value = isPendingOnlyMode.value ? 'pending' : 'return';
      }
    } else {
      selectedCategory.value = 'job';
      if (queuesData.value.pending?.some(t => String(t.id) === String(match.id))) {
        if (hasOcularInspectionCompleted(match)) {
          activeTab.value = 'pending';
        } else if (isTicketUnderInspection(match)) {
          activeTab.value = 'under_inspection';
        } else {
          activeTab.value = 'new';
        }
      } else if (queuesData.value.delayed?.some(t => String(t.id) === String(match.id))) {
        activeTab.value = 'delayed';
      } else if (queuesData.value.active?.some(t => String(t.id) === String(match.id))) {
        activeTab.value = isPendingOnlyMode.value ? 'pending' : 'active';
      } else if (queuesData.value.dispatched?.some(t => String(t.id) === String(match.id))) {
        activeTab.value = isPendingOnlyMode.value ? 'pending' : 'dispatched';
      } else if (queuesData.value.approved?.some(t => String(t.id) === String(match.id))) {
        activeTab.value = isPendingOnlyMode.value ? 'pending' : 'approved';
      }
    }

    clearRouteQueryTicket();
    setTimeout(() => {
      const el = document.getElementById('ticket-' + match.id) || document.getElementById('mob-ticket-' + match.id);
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }, 250);
  } else {
    // Fallback: If not in current queue cache, fetch ticket directly to guarantee modal opens
    fetchTicket(targetId)
      .then(res => {
        const rawTicket = res.data?.data?.ticket;
        if (rawTicket) {
          const mapped = mapTicket(rawTicket);
          handledRouteQueryTicketId = String(targetId);
          openDetailsModal(mapped);
          if (mapped.status === 'pending') {
            if (!queuesData.value.pending.some(t => String(t.id) === String(mapped.id))) {
              queuesData.value.pending.unshift(mapped);
              queueCounts.value.pending = queuesData.value.pending.length;
            }
            activeTab.value = hasOcularInspectionCompleted(mapped) ? 'pending' : (isTicketUnderInspection(mapped) ? 'under_inspection' : 'new');
            selectedCategory.value = (mapped.is_borrowing || isBorrowingService(mapped)) ? 'borrowing' : 'job';
          }
          clearRouteQueryTicket();
        } else {
          searchQuery.value = String(targetId);
        }
      })
      .catch(() => {
        searchQuery.value = String(targetId);
      });
  }
};

watch(() => [route.query.ticket, route.query.ticketId, route.query.highlight, route.query._t], ([newTicket, newTicketId, newHighlight]) => {
  if (newTicket || newTicketId || newHighlight) {
    handledRouteQueryTicketId = null;
    const allTickets = Object.values(queuesData.value).flat();
    if (allTickets.length === 0) {
      fetchAllQueues();
    } else {
      checkRouteQueryTicket();
    }
  }
});

const downloadAttachment = async (att) => {
  try {
    const response = await fetchAttachmentBlob(att.id);
    const url = window.URL.createObjectURL(new Blob([response.data], { type: att.file_type || 'application/octet-stream' }));
    if (att.file_type && att.file_type.startsWith('image/')) {
      window.open(url, '_blank', 'noopener,noreferrer');
      setTimeout(() => window.URL.revokeObjectURL(url), 60000);
    } else {
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', att.file_name || 'attachment');
      document.body.appendChild(link);
      link.click();
      link.remove();
      setTimeout(() => window.URL.revokeObjectURL(url), 1000);
    }
  } catch (error) {
    console.error('Failed to download attachment', error);
    toast.error('Failed to download attachment.');
  }
};

const openDetailsModal = async (ticket) => {
  if (!ticket) return;
  selectedTicketForModal.value = ticket;

  // For borrowing requests, if borrowing particulars (item name or schedule) aren't fully populated yet, fetch single ticket
  if (isBorrowingService(ticket) && (!ticket.borrowing || !ticket.borrowing.item_name_requested)) {
    try {
      const res = await fetchTicket(ticket.id || ticket.ticketId);
      const freshTicket = res.data?.data?.ticket || res.data?.data;
      if (freshTicket && selectedTicketForModal.value && String(selectedTicketForModal.value.id || selectedTicketForModal.value.ticketId) === String(ticket.id || ticket.ticketId)) {
        const mapped = mapTicket(freshTicket);
        selectedTicketForModal.value = {
          ...selectedTicketForModal.value,
          ...mapped,
        };
      }
    } catch (err) {
      console.warn('Failed to fetch full ticket for borrowing modal:', err);
    }
  }
};

const isApprovingBorrowingTicket = computed(() => {
  return selectedCategory.value === 'borrowing' || Boolean(ticketToApprove.value?.is_borrowing || isBorrowingService(ticketToApprove.value));
});

const initiateApproval = (ticket) => {
  if (isDirector.value && !ticket?.is_escalated_to_director) {
    toast.warning("This request has not been submitted for Director approval.");
    return;
  }
  if (!isDirector.value && isFgmu.value) {
    toast.warning("FGMU requests require Director approval. Please use 'Request Director Approval'.");
    return;
  }
  if (!isDirector.value && ticket?.is_escalated_to_director) {
    toast.warning("This ticket has been submitted and is awaiting the Director's executive approval.");
    return;
  }
  if (!canRequestApprovalOrDirectApprove(ticket)) {
    promptOcularRequirement(ticket);
    return;
  }
  ticketToApprove.value = ticket;
  const isBorrowing = selectedCategory.value === 'borrowing' || Boolean(ticket?.is_borrowing || isBorrowingService(ticket));
  isEmergencyApproval.value = isBorrowing ? false : Boolean(ticket?.is_emergency || ticket?.urgency === 'Emergency' || ticket?.urgency === 'High');
  showConfirmModal.value = true;
};

const closeConfirmModal = () => {
  showConfirmModal.value = false;
  ticketToApprove.value = null;
  isEmergencyApproval.value = false;
};

// Recategorize Modal Handlers
const showRecategorizeModal = ref(false);
const ticketToRecategorize = ref(null);

const openRecategorizeModal = (ticket) => {
  ticketToRecategorize.value = ticket;
  showRecategorizeModal.value = true;
};

const closeRecategorizeModal = () => {
  showRecategorizeModal.value = false;
  ticketToRecategorize.value = null;
};

const handleTicketRecategorized = ({ ticketId, newService, reason, data }) => {
  // Update local pending queue item immediately
  const ticket = queuesData.value.pending.find((t) => String(t.id) === String(ticketId));
  if (ticket) {
    ticket.service = newService;
    ticket.service_type = newService;
    ticket.title = newService;
    ticket.is_recategorized = true;
    ticket.original_service_type = ticket.original_service_type || data?.original_service_type;
    ticket.recategorization_reason = reason;
  }
  if (selectedTicketForModal.value && String(selectedTicketForModal.value.id) === String(ticketId)) {
    selectedTicketForModal.value.service = newService;
    selectedTicketForModal.value.service_type = newService;
    selectedTicketForModal.value.title = newService;
    selectedTicketForModal.value.is_recategorized = true;
    selectedTicketForModal.value.original_service_type = selectedTicketForModal.value.original_service_type || data?.original_service_type;
    selectedTicketForModal.value.recategorization_reason = reason;
  }
  fetchAllQueues();
};

const confirmApproval = async () => {
  if (ticketToApprove.value) {
    const isBorrowing = selectedCategory.value === 'borrowing' || Boolean(ticketToApprove.value?.is_borrowing || isBorrowingService(ticketToApprove.value));
    const finalEmergency = isBorrowing ? false : Boolean(isEmergencyApproval.value);
    try {
      if (isBorrowing) {
        await directorApproveBorrowing(ticketToApprove.value.id || ticketToApprove.value.ticketId);
        toast.success(`Approved borrowing request #${ticketToApprove.value.ticketId}`);
      } else {
        await approveTicket(ticketToApprove.value.id, {
          is_emergency: finalEmergency ? 1 : 0,
        });
        toast.success(`Approved ticket #${ticketToApprove.value.ticketId}${finalEmergency ? ' (Emergency Priority)' : ''}`);
      }
      closeConfirmModal();
      fetchAllQueues();
    } catch (_error) {
      toast.error('Failed to approve request');
    }
  }
};

const openDeclineModal = (ticket) => {
  ticketToDecline.value = ticket;
  declineReasonInput.value = '';
};

const confirmDecline = async () => {
  if (ticketToDecline.value && declineReasonInput.value.trim()) {
    const isBorrowing = selectedCategory.value === 'borrowing' || Boolean(ticketToDecline.value?.is_borrowing || isBorrowingService(ticketToDecline.value));
    try {
      if (isBorrowing) {
        await directorRejectBorrowing(ticketToDecline.value.id || ticketToDecline.value.ticketId, declineReasonInput.value.trim());
        toast.error(`Declined borrowing request #${ticketToDecline.value.ticketId}`);
      } else {
        await declineTicket(ticketToDecline.value.id, declineReasonInput.value.trim());
        toast.error(`Declined ticket #${ticketToDecline.value.ticketId}`);
      }
      ticketToDecline.value = null;
      fetchAllQueues();
    } catch (_error) {
      toast.error('Failed to decline request');
    }
  }
};

const openDelayModal = (ticket) => {
  ticketToDelay.value = ticket;
  selectedDelayPreset.value = delayPresets[0];
  delayNotesInput.value = '';
};

const closeDelayModal = () => {
  ticketToDelay.value = null;
  selectedDelayPreset.value = '';
  delayNotesInput.value = '';
  isSubmittingDelay.value = false;
};

const submitDelayApproval = async () => {
  if (!ticketToDelay.value) return;
  const reason = selectedDelayPreset.value === 'Other / Custom Reason'
    ? delayNotesInput.value.trim()
    : (delayNotesInput.value.trim() ? `${selectedDelayPreset.value}: ${delayNotesInput.value.trim()}` : selectedDelayPreset.value);

  if (!reason) {
    toast.warning('Please select or specify a reason for the delay.');
    return;
  }

  isSubmittingDelay.value = true;
  try {
    await delayTicketApproval(ticketToDelay.value.id, reason);
    toast.warning(`Ticket #${ticketToDelay.value.ticketId || ticketToDelay.value.id} marked as Approval Delayed.`);
    closeDelayModal();
    fetchAllQueues();
  } catch (error) {
    const msg = error.response?.data?.messages?.error || error.response?.data?.message || 'Failed to delay approval';
    toast.error(msg);
  } finally {
    isSubmittingDelay.value = false;
  }
};

// Escalation to Director Modal State
const showEscalateModal = ref(false);
const ticketToEscalate = ref(null);
const selectedEscalationPreset = ref('');
const escalateReasonInput = ref('');
const isSubmittingEscalate = ref(false);

const fgmuEscalationPresets = [
  'Reviewed and recommended for Director approval',
  'Scope of work and requirements verified',
  'Heavy structural repairs requiring executive budget',
  'High-cost procurement / specialized equipment',
  'Campus-wide disruption / safety hazard',
  'Important VIP / institutional event requirement',
  'Other / Custom Justification'
];

const fgmuBorrowingEscalationPresets = [
  'Reviewed and recommended for Director approval',
  'High-value tools/equipment borrowing authorization',
  'Official university event / institutional borrowing requirement',
  'Multi-day / specialized equipment checkout',
  'Other / Custom Justification'
];

const leauEscalationPresets = [
  'High-cost procurement / specialized landscaping equipment',
  'Large-scale campus grounds overhaul requiring executive budget',
  'Campus-wide safety hazard (e.g. hazardous trees/storm damage)',
  'Major institutional / VIP event preparation',
  'Reviewed and recommended for Director approval',
  'Other / Custom Justification'
];

const escalationPresets = computed(() => {
  const isBorrowing = selectedCategory.value === 'borrowing' || Boolean(ticketToEscalate.value?.is_borrowing || isBorrowingService(ticketToEscalate.value));
  if (isBorrowing) return fgmuBorrowingEscalationPresets;
  return isFgmu.value ? fgmuEscalationPresets : leauEscalationPresets;
});

const openEscalateModal = (ticket) => {
  if (!canRequestApprovalOrDirectApprove(ticket)) {
    promptOcularRequirement(ticket);
    return;
  }
  ticketToEscalate.value = ticket;
  if (isFgmu.value) {
    selectedEscalationPreset.value = 'Reviewed and recommended for Director approval.';
    escalateReasonInput.value = 'Reviewed and recommended for Director approval.';
  } else {
    const isBorrowing = selectedCategory.value === 'borrowing' || Boolean(ticket?.is_borrowing || isBorrowingService(ticket));
    const presets = isBorrowing
      ? fgmuBorrowingEscalationPresets
      : leauEscalationPresets;
    selectedEscalationPreset.value = presets[0];
    escalateReasonInput.value = presets[0];
  }
  showEscalateModal.value = true;
};

const closeEscalateModal = () => {
  showEscalateModal.value = false;
  ticketToEscalate.value = null;
  selectedEscalationPreset.value = '';
  escalateReasonInput.value = '';
  isSubmittingEscalate.value = false;
};

const submitEscalation = async () => {
  if (!ticketToEscalate.value) return;
  if (!isFgmu.value && !escalateReasonInput.value.trim()) return;

  const reason = isFgmu.value
    ? (escalateReasonInput.value?.trim() || 'Reviewed and recommended for Director approval.')
    : escalateReasonInput.value.trim();

  isSubmittingEscalate.value = true;
  try {
    await escalateTicketToDirector(ticketToEscalate.value.id, reason);
    toast.success(`Ticket #${ticketToEscalate.value.ticketId || ticketToEscalate.value.id} submitted for Director approval.`);
    closeEscalateModal();
    if (selectedTicketForModal.value) closeDetailsModal();
    fetchAllQueues();
  } catch (error) {
    const msg = error.response?.data?.messages?.error || error.response?.data?.message || 'Failed to submit request for Director approval';
    toast.error(msg);
  } finally {
    isSubmittingEscalate.value = false;
  }
};

// De-escalate / Return to Unit Head Modal State
const showDeescalateModal = ref(false);
const ticketToDeescalate = ref(null);
const deescalateNotesInput = ref('');
const isSubmittingDeescalate = ref(false);

const openDeescalateModal = (ticket) => {
  ticketToDeescalate.value = ticket;
  deescalateNotesInput.value = '';
  showDeescalateModal.value = true;
};

const closeDeescalateModal = () => {
  showDeescalateModal.value = false;
  ticketToDeescalate.value = null;
  deescalateNotesInput.value = '';
  isSubmittingDeescalate.value = false;
};

const submitDeescalation = async () => {
  if (!ticketToDeescalate.value) return;
  isSubmittingDeescalate.value = true;
  try {
    await deescalateTicketFromDirector(ticketToDeescalate.value.id, deescalateNotesInput.value.trim());
    const actionName = isDirector.value ? 'returned to Unit Head' : 'recalled to Unit Head queue';
    toast.success(`Ticket #${ticketToDeescalate.value.ticketId || ticketToDeescalate.value.id} ${actionName}.`);
    closeDeescalateModal();
    if (selectedTicketForModal.value) closeDetailsModal();
    fetchAllQueues();
  } catch (error) {
    const msg = error.response?.data?.messages?.error || error.response?.data?.message || 'Failed to return ticket';
    toast.error(msg);
  } finally {
    isSubmittingDeescalate.value = false;
  }
};

const openExtensionModal = (ticket) => {
  ticketToExtend.value = ticket;
  showExtensionModal.value = true;
};

const handleTicketExtended = () => {
  toast.success(`Extension granted for ticket #${ticketToExtend.value?.id}`);
  fetchAllQueues();
};

const openNotationModal = (ticket) => {
  ticketForNotation.value = ticket;
  showNotationModal.value = true;
};

const handleNotationSaved = () => {
  fetchAllQueues();
};

const openRescheduleModal = (ticket) => {
  ticketForReschedule.value = ticket;
  showRescheduleModal.value = true;
};

const handleRescheduleSaved = () => {
  fetchAllQueues();
};

let lastFocusRefreshAt = 0;
const handleFocusOrVisibility = () => {
  if (typeof document !== 'undefined' && document.visibilityState === 'visible') {
    const now = Date.now();
    if (now - lastFocusRefreshAt < 3000) return;
    const isInteracting = !!(showConfirmModal.value || ticketToDecline.value || ticketToDelay.value || selectedTicketForModal.value || showExtensionModal.value || showEscalateModal.value || showDeescalateModal.value || showNotationModal.value || showOcularInspectionModal.value || showOcularMaterialsModal.value || showRescheduleModal.value || showSetForInspectionModal.value);
    if (!isInteracting) {
      lastFocusRefreshAt = now;
      fetchAllQueues();
    }
  }
};

onMounted(() => {
  fetchAllQueues();
  pollingInterval = setInterval(() => {
    if (document.hidden) return;
    const isInteracting = !!(showConfirmModal.value || ticketToDecline.value || ticketToDelay.value || selectedTicketForModal.value || showExtensionModal.value || showEscalateModal.value || showDeescalateModal.value || showNotationModal.value || showOcularInspectionModal.value || showOcularMaterialsModal.value || showRescheduleModal.value || showSetForInspectionModal.value);
    if (!isInteracting) {
      fetchAllQueues();
    }
  }, 45000);

  durationInterval = setInterval(updateLiveWorkingDurations, 60000);
  window.addEventListener('focus', handleFocusOrVisibility);
  document.addEventListener('visibilitychange', handleFocusOrVisibility);
});

onUnmounted(() => {
  window.removeEventListener('focus', handleFocusOrVisibility);
  document.removeEventListener('visibilitychange', handleFocusOrVisibility);
  if (pollingInterval) clearInterval(pollingInterval);
  if (durationInterval) clearInterval(durationInterval);
});
</script>

<style scoped>
.animate-fade-in {
  animation: fadeIn 0.4s cubic-bezier(0.16, 1, 0.3, 1) forwards;
}

@keyframes fadeIn {
  from { opacity: 0; transform: translateY(10px); }
  to { opacity: 1; transform: translateY(0); }
}

.custom-scrollbar::-webkit-scrollbar {
  width: 6px;
}
.custom-scrollbar::-webkit-scrollbar-track {
  background: transparent;
}
.custom-scrollbar::-webkit-scrollbar-thumb {
  background: #cbd5e1;
  border-radius: 4px;
}

.theme-unit-leau {
  --color-emerald-50: var(--color-amber-50, #fffbeb);
  --color-emerald-100: var(--color-amber-100, #fef3c7);
  --color-emerald-200: var(--color-amber-200, #fde68a);
  --color-emerald-300: var(--color-amber-300, #fcd34d);
  --color-emerald-400: var(--color-amber-400, #fbbf24);
  --color-emerald-500: var(--color-amber-500, #f59e0b);
  --color-emerald-600: var(--color-amber-600, #d97706);
  --color-emerald-700: var(--color-amber-700, #b45309);
  --color-emerald-800: var(--color-amber-800, #92400e);
  --color-emerald-900: var(--color-amber-900, #78350f);
  --color-emerald-950: var(--color-amber-950, #451a03);
}

</style>
