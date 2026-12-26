<template>
  <div class="space-y-4 animate-fade-in relative pb-12">

    <ActiveTicketsToolbar
      :active-tab="activeTab"
      :awaiting-rating-tickets="awaitingRatingTickets"
      :borrowed-count="borrowedCount"
      :collab-active-count="collabActiveCount"
      :current-page="currentPage"
      :current-tab-total-count="currentTabTotalCount"
      :emergency-count="emergencyCount"
      :has-borrowing="hasBorrowing"
      :in-progress-tickets="inProgressTickets"
      :is-collab-active-tab="isCollabActiveTab"
      :is-leau-borrowed="isLeauBorrowed"
      :loading="loading"
      :search-query="searchQuery"
      :selected-service-filter="selectedServiceFilter"
      :theme-accent-bg="themeAccentBg"
      :theme-accent-shadow="themeAccentShadow"
      :theme-focus-border="themeFocusBorder"
      :theme-focus-ring="themeFocusRing"
      :theme-rating-tab-bg="themeRatingTabBg"
      :theme-rating-tab-shadow="themeRatingTabShadow"
      :unique-services="uniqueServices"
      :urgency-filter="urgencyFilter"
      :refresh-active-all="refreshActiveAll"
      :set-urgency-filter="setUrgencyFilter"
      :switch-tab="switchTab"
      @update:search-query="searchQuery = $event"
      @update:selected-service-filter="selectedServiceFilter = $event"
      @reset-page="currentPage = 1"
    />


    <!-- ═══ Borrowed Requests Pane (picked up + overdue) ═══ -->
    <div v-if="isLeauBorrowed">
      <BorrowingWorkspace
        initial-tab="borrowed"
        :unit-code="props.unitCode"
        :show-tabs="false"
        :status-filter="['picked_up', 'overdue']"
        layout="table"
        :key="'active-borrowed-' + borrowedRefreshKey"
        @view-details="handleBorrowingViewDetails"
      />
    </div>

    <!-- ═══ Collab Active Pane (shares the toolbar search + action handlers above) ═══ -->
    <div v-if="isCollabActiveTab">
      <CollabTicketsWorkspace
        :unit-code="props.unitCode"
        mode="active"
        direction="all"
        :show-dispatch-action="false"
        :hide-toolbar="true"
        :search-text="searchQuery"
        :urgency-filter="urgencyFilter"
        :emit-actions="true"
        :emit-details="true"
        :key="'active-collab-' + collabActiveRefreshKey"
        @updated="onCollabActiveUpdated"
        @open-details="openCollabDetails"
        @collab-action="handleCollabAction"
      />
    </div>


    <ActiveTicketsList
      v-if="!isLeauBorrowed && !isCollabActiveTab"
      :active-tab="activeTab"
      :active-tab-tickets="activeTabTickets"
      :current-page="currentPage"
      :filtered-tickets="filteredTickets"
      :is-collab-active-tab="isCollabActiveTab"
      :is-leau-borrowed="isLeauBorrowed"
      :live-durations="liveDurations"
      :loading="loading"
      :paginated-tickets="paginatedTickets"
      :pagination-range="paginationRange"
      :theme-accent-bg="themeAccentBg"
      :theme-bar-color="themeBarColor"
      :theme-elapsed-badge="themeElapsedBadge"
      :theme-hover-row="themeHoverRow"
      :theme-mono-badge="themeMonoBadge"
      :total-pages="totalPages"
      :change-page="changePage"
      :compute-live-duration="computeLiveDuration"
      :format-completed-date="formatCompletedDate"
      :format-number="formatNumber"
      :get-initials="getInitials"
      :handle-direct-regenerate="handleDirectRegenerate"
      :is-ticket-highlighted="isTicketHighlighted"
      :open-adjust-modal="openAdjustModal"
      :open-details-modal="openDetailsModal"
      :open-extension-modal="openExtensionModal"
      :open-job-order-document="openJobOrderDocument"
      :open-material-completion-modal="openMaterialCompletionModal"
      :open-notation-modal="openNotationModal"
      :open-receipt-modal="openReceiptModal"
    />

    <ActiveTicketDetailsModal
      :selected-ticket-for-modal="selectedTicketForModal"
      :borrow-return-target="borrowReturnTarget"
      v-model:borrow-return-form="borrowReturnForm"
      :borrow-return-loading="borrowReturnLoading"
      :unit-code="unitCode"
      :is-modal-borrowing="isModalBorrowing"
      :live-durations="liveDurations"
      :modal-borrowing-pickup-date="modalBorrowingPickupDate"
      :modal-borrowing-status="modalBorrowingStatus"
      :modal-borrowing-status-label="modalBorrowingStatusLabel"
      :theme-accent-bg="themeAccentBg"
      :theme-attachment-hover="themeAttachmentHover"
      :theme-attachment-icon-bg="themeAttachmentIconBg"
      :theme-bar-color="themeBarColor"
      :theme-mono-badge="themeMonoBadge"
      :theme-status-badge="themeStatusBadge"
      :can-dispatch-collab-workers="canDispatchCollabWorkers"
      :compute-live-duration="computeLiveDuration"
      :do-borrow-return="doBorrowReturn"
      :download-attachment="downloadAttachment"
      :format-date="formatDate"
      :get-assigned-workers="getAssignedWorkers"
      :get-collab-units-with-workers="getCollabUnitsWithWorkers"
      :get-ticket-start-time="getTicketStartTime"
      :get-total-collab-workers="getTotalCollabWorkers"
      :get-worker-initials="getWorkerInitials"
      :go-to-dispatch-workers="goToDispatchWorkers"
      :handle-direct-regenerate="handleDirectRegenerate"
      :is-borrowing-service="isBorrowingService"
      :is-collab-ticket="isCollabTicket"
      :open-adjust-modal="openAdjustModal"
      :open-borrow-return-modal="openBorrowReturnModal"
      :open-extension-modal="openExtensionModal"
      :open-job-order-document="openJobOrderDocument"
      :open-material-completion-modal="openMaterialCompletionModal"
      :open-notation-modal="openNotationModal"
      :open-receipt-modal="openReceiptModal"
      @close="selectedTicketForModal = null"
      @close-borrow-return="borrowReturnTarget = null"
    />

    <!-- ═══ Operational Action Modals ═══ -->
    <!-- Ticket Extension Modal -->
    <TicketExtensionModal
      :is-open="showExtensionModal"
      :ticket="ticketToExtend"
      :unit-code="unitCode"
      @close="showExtensionModal = false"
      @extended="handleTicketExtended"
    />

    <!-- Material Completion Modal -->
    <CompleteJobMaterialModal
      :is-open="showMaterialModal"
      :ticket="selectedTicketForCompletion"
      @close="showMaterialModal = false"
      @completed="handleJobCompleted"
    />

    <!-- Adjust Ongoing Materials Modal -->
    <AdjustOngoingMaterialsModal
      :is-open="showAdjustModal"
      :ticket="selectedTicketForAdjust"
      :unit-code="unitCode"
      @close="showAdjustModal = false"
      @updated="handleMaterialsAdjusted"
    />

    <!-- Material Receipt Modal -->
    <MaterialReceiptModal
      :is-open="showReceiptModal"
      :ticket="receiptTicket"
      :unit-code="unitCode"
      @close="showReceiptModal = false"
    />

    <!-- Notation / End-User Update Modal -->
    <TicketNotationModal
      :is-open="showNotationModal"
      :ticket="ticketForNotation"
      :unit-code="unitCode"
      @close="showNotationModal = false"
      @saved="handleNotationSaved"
    />

    <!-- Document Viewer Modal for Job Order & Attachments -->
    <DocumentViewerModal
      :is-open="viewerModal.isOpen"
      :title="viewerModal.title"
      :file-name="viewerModal.fileName"
      :file-blob="viewerModal.fileBlob"
      :allow-regenerate="viewerModal.allowRegenerate"
      :is-regenerating="viewerModal.isRegenerating"
      @regenerate="handleRegenerateJobOrder"
      @close="viewerModal.isOpen = false"
    />

  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted, onUnmounted, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { fetchActiveTickets as fetchActiveTicketsApi, fetchTicket } from '@/api/tickets';
import { fetchAttachmentBlob, uploadTicketAttachments } from '@/api/attachments';
import { toast } from '@/utils/toast';
import CompleteJobMaterialModal from '@/components/CompleteJobMaterialModal.vue';
import ActiveTicketsToolbar from './active/ActiveTicketsToolbar.vue';
import ActiveTicketsList from './active/ActiveTicketsList.vue';
import ActiveTicketDetailsModal from './active/ActiveTicketDetailsModal.vue';
import AdjustOngoingMaterialsModal from '@/components/AdjustOngoingMaterialsModal.vue';
import MaterialReceiptModal from '@/components/MaterialReceiptModal.vue';
import TicketExtensionModal from '@/components/TicketExtensionModal.vue';
import TicketNotationModal from '@/components/TicketNotationModal.vue';
import DocumentViewerModal from '@/components/DocumentViewerModal.vue';
import BorrowingWorkspace from '@/components/dispatch/BorrowingWorkspace.vue';
import CollabTicketsWorkspace from '@/components/dispatch/CollabTicketsWorkspace.vue';
import { fetchCollabTickets, getTicketCollaborations } from '@/api/collaborations';
import { getBorrowingQueue, recordBorrowingReturn } from '@/api/borrowing';
import { isBorrowingService, borrowingStatusLabel } from '@/utils/borrowing';
// fgmuDocxGenerator is dynamically imported inside click handlers to keep vendor-docx lazy
import { calculateWorkingHoursElapsed, parseDateLocal } from '@/utils/workCalendar';
import { getAssignedWorkers, getWorkerInitials } from '@/utils/ticketPersonnelHelper';

const route = useRoute();
const router = useRouter();

const props = defineProps({
  unitCode: {
    type: String,
    required: true
  },
  unitTitle: {
    type: String,
    default: ''
  }
});

// State
const rawTickets = ref([]);
const loading = ref(false);
const activeTab = ref('in_progress'); // 'in_progress' | 'borrowed' (LEAU) | 'awaiting_rating'
const searchQuery = ref('');
const urgencyFilter = ref('all');
const selectedServiceFilter = ref('');
const currentPage = ref(1);
const pageSize = ref(10);

// Borrowed-items tab (picked up + overdue), embedded between In Progress
// and Awaiting Requestor Rating. Available for LEAU & FGMU.
const borrowedCount = ref(0);
const borrowedRefreshKey = ref(0);
const hasBorrowing = computed(() => ['LEAU', 'FGMU'].includes(String(props.unitCode || '').toUpperCase()));
const isLeauBorrowed = computed(() => hasBorrowing.value && activeTab.value === 'borrowed');

// Collab Active tab — joint execution between FGMU and LEAU.
// Only the requesting unit can complete; counterpart dispatch is read-only here.
const collabActiveCount = ref(0);
// Live-collab ticket ids — these live ONLY in the Collab tab, never in job tabs.
const collabActiveIds = ref(new Set());
const collabActiveRefreshKey = ref(0);
const isCollabActiveTab = computed(() => activeTab.value === 'collab');

const switchTab = (tab) => {
  const next = String(tab || '');
  if ((next === 'borrowed' || next === 'borrowing') && !hasBorrowing.value) return;
  activeTab.value = (next === 'borrowed' || next === 'borrowing')
    ? 'borrowed'
    : next === 'collab'
      ? 'collab'
      : (next === 'awaiting_rating' ? 'awaiting_rating' : 'in_progress');
  currentPage.value = 1;
  urgencyFilter.value = 'all';
  selectedServiceFilter.value = '';
  selectedTicketForModal.value = null;
  const nextQuery = { ...route.query };
  delete nextQuery.ticketId;
  delete nextQuery.highlight;
  delete nextQuery._t;
  if (activeTab.value === 'borrowed' || activeTab.value === 'collab') {
    nextQuery.tab = activeTab.value;
  } else {
    delete nextQuery.tab;
  }
  router.replace({ path: route.path, query: nextQuery }).catch(() => {});
  if (activeTab.value === 'borrowed') {
    borrowedRefreshKey.value += 1;
    fetchBorrowingCount();
  }
  if (activeTab.value === 'collab') {
    collabActiveRefreshKey.value += 1;
    fetchCollabActiveCount();
  }
};

const collabActiveTickets = ref([]);

const fetchCollabActiveCount = async () => {
  try {
    const res = await fetchCollabTickets({ direction: 'all', stage: 'active' });
    const list = res.data?.data?.tickets || [];
    collabActiveTickets.value = Array.isArray(list) ? list : [];
    collabActiveCount.value = res.data?.data?.count ?? collabActiveTickets.value.length;
    collabActiveIds.value = new Set(
      collabActiveTickets.value
        .filter(t => ['pending', 'accepted'].includes(String(t.collaboration_status || '')))
        .map(t => String(t.id))
    );
  } catch {
    collabActiveTickets.value = [];
    collabActiveCount.value = 0;
    collabActiveIds.value = new Set();
  }
};

const onCollabActiveUpdated = async () => {
  collabActiveRefreshKey.value += 1;
  await fetchCollabActiveCount();
  await fetchActiveTickets();
};

const refreshActiveAll = async () => {
  const start = Date.now();
  loading.value = true;
  try {
    collabActiveRefreshKey.value += 1;
    await Promise.all([fetchActiveTickets(), fetchCollabActiveCount()]);
  } finally {
    const elapsed = Date.now() - start;
    if (elapsed < 600) {
      await new Promise(r => setTimeout(r, 600 - elapsed));
    }
    loading.value = false;
    toast.success('Page refreshed');
  }
};

const fetchBorrowingCount = async () => {
  if (!hasBorrowing.value) return;
  try {
    const unit = String(props.unitCode || 'LEAU').toLowerCase();
    const res = await getBorrowingQueue({ per_page: 500 }, unit);
    const list = res.data?.data?.borrowing_requests || [];
    borrowedCount.value = list.filter(r => ['picked_up', 'overdue'].includes(String(r.status))).length;
  } catch {
    borrowedCount.value = 0;
  }
};

// Modal state
const selectedTicketForModal = ref(null);
const showExtensionModal = ref(false);
const ticketToExtend = ref(null);
const showMaterialModal = ref(false);
const selectedTicketForCompletion = ref(null);
const showAdjustModal = ref(false);
const selectedTicketForAdjust = ref(null);
const showReceiptModal = ref(false);
const receiptTicket = ref(null);
// Full-info modal is shared by job tickets and borrowed requests —
// isModalBorrowing switches title, badges, sections, and footer actions.
const isModalBorrowing = computed(() => {
  const t = selectedTicketForModal.value;
  if (!t) return false;
  return isBorrowingService(t);
});
const modalBorrowingStatus = computed(() => {
  const t = selectedTicketForModal.value;
  return String(t?.borrowing?.status || t?.status || '').toLowerCase();
});
const modalBorrowingStatusLabel = computed(() => borrowingStatusLabel(selectedTicketForModal.value?.borrowing?.status || selectedTicketForModal.value?.status));
const modalBorrowingPickupDate = computed(() => {
  const t = selectedTicketForModal.value;
  return t?.borrowing?.picked_up_at || t?.borrowing?.date_needed || t?.borrowing?.expected_return_date || getTicketStartTime(t);
});
// Borrowed-request return flow (mirrors BorrowingWorkspace return modal).
const borrowReturnTarget = ref(null);
const borrowReturnForm = ref({ condition: 'good', notes: '' });
const borrowReturnLoading = ref(false);
// Collab-tab action buttons reuse this workspace's own handlers (extension,
// materials, completion, job order) so both tabs share one behavior.
// The collab row is resolved to its full ticket record first.
const resolveCollabFullTicket = async (collabTicket) => {
  const target = String(collabTicket?.id || '').toLowerCase().trim();
  const local = rawTickets.value.find(t =>
    String(t.id || t.ticketId || '').toLowerCase().trim() === target
  );
  if (local) return local;
  const res = await fetchTicket(collabTicket.id);
  const raw = res.data?.data?.ticket || res.data?.data;
  return raw ? mapTicket(raw) : null;
};

const handleCollabAction = async ({ action, ticket } = {}) => {
  if (!ticket) return;
  if (action === 'details') {
    openCollabDetails(ticket);
    return;
  }
  let full = null;
  try {
    full = await resolveCollabFullTicket(ticket);
  } catch (err) {
    console.error('Failed to resolve collab ticket:', err);
  }
  if (!full) {
    toast.error('Failed to load ticket details.');
    return;
  }
  if (action === 'job-order') openJobOrderDocument(full);
  else if (action === 'regen') handleDirectRegenerate(full);
  else if (action === 'extend') openExtensionModal(full);
  else if (action === 'materials') openAdjustModal(full);
  else if (action === 'complete') openMaterialCompletionModal(full);
};

// Document Viewer state
const viewerModal = reactive({
  isOpen: false,
  title: '',
  fileName: '',
  fileBlob: null,
  allowRegenerate: false,
  isRegenerating: false,
});

const activeJobOrderTicket = ref(null);

// Live durations tick
const liveDurations = reactive({});
let durationRefreshTimer = null;

// Unit Theme Computeds
const isLEAU = computed(() => props.unitCode?.toUpperCase() === 'LEAU');

const themeAccentBg = computed(() => {
  return isLEAU.value ? 'bg-amber-600 hover:bg-amber-700' : 'bg-emerald-600 hover:bg-emerald-700';
});

const themeAccentShadow = computed(() => {
  return isLEAU.value ? 'shadow-amber-600/25' : 'shadow-emerald-600/25';
});

const themeRatingTabBg = computed(() => {
  return isLEAU.value ? 'bg-amber-600 hover:bg-amber-700' : 'bg-emerald-700 hover:bg-emerald-800';
});

const themeRatingTabShadow = computed(() => {
  return isLEAU.value ? 'shadow-amber-600/25' : 'shadow-emerald-700/25';
});

const themeBarColor = computed(() => {
  return isLEAU.value ? 'bg-amber-500' : 'bg-emerald-500';
});

const themeMonoBadge = computed(() => 'bg-slate-100 text-slate-900 border-slate-300 group-hover:border-slate-400 group-hover:bg-slate-200/90');

const themeStatusBadge = computed(() => {
  return isLEAU.value ? 'bg-amber-50 text-amber-700 border-amber-200' : 'bg-emerald-50 text-emerald-700 border-emerald-200';
});

const themeElapsedBadge = computed(() => {
  return isLEAU.value
    ? 'bg-amber-50 text-amber-800 border-amber-200'
    : 'bg-emerald-50 text-emerald-800 border-emerald-200';
});

const themeFocusRing = computed(() => {
  return isLEAU.value ? 'focus:ring-amber-500/30 focus:border-amber-500' : 'focus:ring-emerald-500/30 focus:border-emerald-500';
});

const themeFocusBorder = computed(() => {
  return isLEAU.value ? 'focus:border-amber-500' : 'focus:border-emerald-500';
});

const themeHoverRow = computed(() => {
  return isLEAU.value ? 'hover:bg-amber-50/20' : 'hover:bg-emerald-50/20';
});

const themeAttachmentHover = computed(() => {
  return isLEAU.value ? 'hover:border-amber-500 hover:bg-amber-50/40' : 'hover:border-emerald-500 hover:bg-emerald-50/40';
});

const themeAttachmentIconBg = computed(() => {
  return isLEAU.value ? 'bg-amber-50 text-amber-700' : 'bg-emerald-50 text-emerald-700';
});

// In Progress tickets: actually started (step 5), not resolved, not closed, not archived.
// Awaiting-start tickets (step 4) live on the Scheduled page — including its
// collab tab — even though the API returns them with status 'processing'.
// Live collab tickets live ONLY in the Collab tab.
// Borrowing tickets live ONLY in the Borrowed Requests tab (BorrowingWorkspace)
// and must never leak into the regular job In Progress list.
const inProgressTickets = computed(() => {
  return rawTickets.value.filter(t => {
    const isArchived = t.is_archived == 1 || t.is_archived === true || t.is_archived === '1';
    if (isArchived) return false;
    if (isBorrowingService(t)) return false;
    const isResolved = t.current_step == 6 || t.status === 'resolved' || t.status === 'closed';
    if (isResolved) return false;
    if (t.current_step == 4) return false;
    if (collabActiveIds.value.has(String(t.id))) return false;
    return t.current_step == 5 || t.status === 'processing';
  });
});

// Awaiting Requestor Rating tickets: step 6 / status === 'resolved', not archived
// (borrowing returns auto-archive with no rating — never show here).
const awaitingRatingTickets = computed(() => {
  return rawTickets.value.filter(t => {
    const isArchived = t.is_archived == 1 || t.is_archived === true || t.is_archived === '1';
    if (isArchived) return false;
    if (isBorrowingService(t)) return false;
    return t.current_step == 6 || t.status === 'resolved' || (t.status_label || '').toLowerCase().includes('rating');
  });
});

// Active tab tickets pointer
const activeTabTickets = computed(() => {
  return activeTab.value === 'awaiting_rating' ? awaitingRatingTickets.value : inProgressTickets.value;
});

// Backward-compatibility alias
const collabActiveEmergencyCount = computed(() => {
  return collabActiveTickets.value.filter(t => !!t.is_emergency).length;
});

const emergencyCount = computed(() => {
  if (isCollabActiveTab.value) {
    return collabActiveEmergencyCount.value;
  }
  return activeTabTickets.value.filter(t => !!t.is_emergency).length;
});

const currentTabTotalCount = computed(() => {
  if (isCollabActiveTab.value) {
    return collabActiveCount.value;
  }
  return activeTabTickets.value.length;
});

const uniqueServices = computed(() => {
  const set = new Set();
  activeTabTickets.value.forEach(t => {
    const s = t.service || t.type;
    if (s) set.add(s);
  });
  return Array.from(set).sort();
});

const filteredTickets = computed(() => {
  let list = activeTabTickets.value;

  // Urgency filter
  if (urgencyFilter.value === 'emergency') {
    list = list.filter(t => !!t.is_emergency);
  } else if (urgencyFilter.value === 'standard') {
    list = list.filter(t => !t.is_emergency);
  }

  // Service filter
  if (selectedServiceFilter.value) {
    list = list.filter(t => (t.service || t.type) === selectedServiceFilter.value);
  }

  // Search query
  if (searchQuery.value.trim()) {
    const q = searchQuery.value.toLowerCase().trim();
    list = list.filter(t => {
      const idMatch = String(t.id).includes(q);
      const reqMatch = (t.requester || '').toLowerCase().includes(q);
      const titleMatch = (t.title || t.job_description || '').toLowerCase().includes(q);
      const serviceMatch = (t.service || t.type || '').toLowerCase().includes(q);
      const workerMatch = (t.assignment?.personnel_name || '').toLowerCase().includes(q);
      const roomMatch = (t.office_room || t.location || '').toLowerCase().includes(q);
      return idMatch || reqMatch || titleMatch || serviceMatch || workerMatch || roomMatch;
    });
  }

  return list;
});

const totalPages = computed(() => {
  return Math.ceil(filteredTickets.value.length / pageSize.value) || 1;
});

const paginatedTickets = computed(() => {
  const start = (currentPage.value - 1) * pageSize.value;
  return filteredTickets.value.slice(start, start + pageSize.value);
});

const paginationRange = computed(() => {
  if (filteredTickets.value.length === 0) return { start: 0, end: 0 };
  const start = (currentPage.value - 1) * pageSize.value + 1;
  const end = Math.min(currentPage.value * pageSize.value, filteredTickets.value.length);
  return { start, end };
});

const setUrgencyFilter = (val) => {
  urgencyFilter.value = val;
  currentPage.value = 1;
};

const changePage = (page) => {
  if (page >= 1 && page <= totalPages.value) {
    currentPage.value = page;
  }
};

const formatNumber = (val) => {
  return Number(val || 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
};

const formatCompletedDate = (dateStr) => {
  if (!dateStr) return 'Recently';
  return formatDate(dateStr);
};

const openReceiptModal = (ticket) => {
  receiptTicket.value = ticket;
  showReceiptModal.value = true;
};

const getInitials = (name) => {
  if (!name || name === '??') return 'U';
  const parts = name.trim().split(' ').filter(Boolean);
  if (parts.length >= 2) {
    return (parts[0][0] + parts[1][0]).toUpperCase();
  }
  return name.substring(0, 2).toUpperCase();
};

const formatDate = (dateStr) => {
  if (!dateStr) return 'N/A';
  const parsed = parseDateLocal(dateStr);
  if (!parsed || isNaN(parsed.getTime())) return dateStr;
  if (/^\d{4}-\d{2}-\d{2}$/.test(String(dateStr).trim())) {
    return parsed.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  }
  return parsed.toLocaleString('en-US', { month: 'short', day: 'numeric', year: 'numeric', hour: 'numeric', minute: '2-digit' });
};

const getTicketStartTime = (ticket) => {
  if (!ticket) return null;
  return ticket.assignment?.dispatched_at || ticket.project_actual_start || ticket.assignment?.implementation_date || ticket.assignment?.assigned_at;
};

const computeLiveDuration = (assignment, overtimeHours = 0) => {
  if (!assignment) return null;
  const startRaw = assignment.dispatched_at || assignment.implementation_date || assignment.assigned_at;
  if (!startRaw) return null;
  const dur = calculateWorkingHoursElapsed(startRaw, new Date(), overtimeHours);
  return dur.formatted;
};

const refreshDurations = () => {
  for (const ticket of inProgressTickets.value) {
    const dur = computeLiveDuration(ticket.assignment, ticket.overtime_hours);
    if (dur) {
      liveDurations[ticket.id] = dur;
    }
  }
};

const mapTicket = (input) => {
  const t = input?.ticket || input || {};
  const requesterName = t.requester 
    || t.requestedBy
    || t.requested_by
    || t.details?.requesting_personnel
    || t.details?.end_user
    || (t.user ? `${t.user.first_name || ''} ${t.user.last_name || ''}`.trim() : '')
    || (t.first_name || t.last_name ? `${t.first_name || ''} ${t.last_name || ''}`.trim() : '')
    || 'End User';

  const assignmentObj = t.assignment || (Array.isArray(t.assignments) && t.assignments[0]) || null;
  const assignmentsArr = Array.isArray(t.assignments) ? t.assignments : (assignmentObj ? [assignmentObj] : []);
  const workingDaysVal = t.working_days || t.project_working_days || assignmentObj?.working_days || t.workingDays || null;
  const implDate = assignmentObj?.implementation_date || t.implementation_date || t.implementationDate || t.project_target_date || null;

  return {
    ...t,
    id: t.id,
    ticketId: t.id,
    title: t.title || t.project_title || t.job_description || t.description || 'Service Request',
    service: t.service || t.service_type || t.type || 'General',
    service_type: t.service_type || t.service || 'General',
    type: t.service || t.service_type || t.title || t.type || 'Service Request',
    location: t.location || t.college_building || t.details?.college_building || 'Campus Facility',
    college_building: t.details?.college_building || t.college_building || t.location || 'Campus Facility',
    office_room: t.details?.office_room || t.office_room || 'N/A',
    source_of_fund: t.details?.source_of_fund || t.source_of_fund || 'N/A',
    contact_number: t.contact_number || t.requester_contact || t.details?.contact_number || t.details?.contact_no || t.user?.contact_number || 'N/A',
    requester: requesterName,
    requestedBy: requesterName,
    email: t.email || t.user?.email || '',
    status: t.status,
    is_emergency: !!(t.is_emergency || t.urgency === 'High' || t.urgency === 'Emergency'),
    job_description: t.description || t.job_description || t.title || '',
    attachments: t.attachments || [],
    submitted_at: t.submitted_at || t.created_at,
    reviewed_at: t.reviewed_at || t.approved_at,
    assignment: assignmentObj,
    assignments: assignmentsArr,
    assignedWorker: assignmentObj?.personnel_name || t.assignedWorker || null,
    assignedProfession: assignmentObj?.specialty || assignmentObj?.profession || t.assignedProfession || null,
    working_days: workingDaysVal,
    workingDays: workingDaysVal,
    implementation_date: implDate,
    implementationDate: implDate,
    feedback: t.feedback || null,
    details: t.details || null,
    materials: Array.isArray(t.materials) ? t.materials : [],
    total_material_cost: Number(t.total_material_cost || 0),
    is_labor_only: !!(t.is_labor_only == 1 || t.is_labor_only === true || t.is_labor_only === '1'),
    materials_stage: t.materials_stage || 'none',
  };
};

const fetchActiveTickets = async () => {
  loading.value = true;
  try {
    const res = await fetchActiveTicketsApi(props.unitCode);
    const rawData = res.data?.data?.tickets || res.data?.data || [];
    rawTickets.value = Array.isArray(rawData) ? rawData.map(mapTicket) : [];
    refreshDurations();
  } catch (err) {
    console.error(`Failed to load ${props.unitCode} active tickets:`, err);
    toast.error('Failed to load active tickets.');
  } finally {
    loading.value = false;
  }
};

const openDetailsModal = async (ticket) => {
  if (!ticket) return;
  selectedTicketForModal.value = ticket;

  if (isBorrowingService(ticket) && (!ticket.borrowing || !ticket.borrowing.item_name_requested)) {
    try {
      const res = await fetchTicket(ticket.id);
      const freshTicket = res.data?.data?.ticket || res.data?.data;
      if (freshTicket && selectedTicketForModal.value && String(selectedTicketForModal.value.id) === String(ticket.id)) {
        selectedTicketForModal.value = {
          ...selectedTicketForModal.value,
          ...freshTicket,
          borrowing: isBorrowingService(freshTicket) ? (freshTicket.borrowing || null) : null,
        };
      }
    } catch (err) {
      console.warn('Could not refresh borrowing ticket details for modal:', err);
    }
  }

  if (isCollabTicket(ticket)) {
    try {
      const res = await getTicketCollaborations(ticket.id);
      const payload = res.data?.data;
      if (payload) {
        const rawList = Array.isArray(payload) ? payload : (payload.collaborations || []);
        const assigns = Array.isArray(payload.assignments) ? payload.assignments : [];
        if (selectedTicketForModal.value && String(selectedTicketForModal.value.id) === String(ticket.id)) {
          selectedTicketForModal.value = {
            ...selectedTicketForModal.value,
            is_collab: true,
            collaborations: rawList,
            collab_assignments: assigns,
          };
        }
      }
    } catch (_err) {
      // Non-blocking
    }
  }
};

const isCollabTicket = (ticket) => {
  if (!ticket) return false;
  if (ticket.is_collab) return true;
  if (collabActiveIds.value?.has(String(ticket.id))) return true;
  if (isCollabActiveTab.value) return true;
  if (ticket.collaborating_unit_code || ticket.collaborating_unit_id) return true;
  if (Array.isArray(ticket.collaborations) && ticket.collaborations.length > 0) return true;
  return false;
};

const getUnitTheme = (unitCode) => {
  const code = String(unitCode || '').toUpperCase().trim();
  if (code === 'LEAU') {
    return {
      containerClass: 'bg-emerald-50/40 border-emerald-200/80',
      borderClass: 'border-emerald-100',
      badgeClass: 'bg-emerald-50 text-emerald-800 border-emerald-300',
      avatarClass: 'bg-emerald-50 text-emerald-700 border-emerald-200',
      specBadgeClass: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    };
  }
  if (code === 'SSU') {
    return {
      containerClass: 'bg-indigo-50/40 border-indigo-200/80',
      borderClass: 'border-indigo-100',
      badgeClass: 'bg-indigo-50 text-indigo-800 border-indigo-300',
      avatarClass: 'bg-indigo-50 text-indigo-700 border-indigo-200',
      specBadgeClass: 'bg-indigo-50 text-indigo-700 border-indigo-200',
    };
  }
  return {
    containerClass: 'bg-amber-50/40 border-amber-200/80',
    borderClass: 'border-amber-100',
    badgeClass: 'bg-amber-50 text-amber-800 border-amber-300',
    avatarClass: 'bg-amber-50 text-amber-700 border-amber-200',
    specBadgeClass: 'bg-amber-50 text-amber-700 border-amber-200',
  };
};

const getUnitFullName = (unitCode) => {
  const code = String(unitCode || '').toUpperCase().trim();
  if (code === 'LEAU') return 'Landscaping & Environmental Aesthetics Unit';
  if (code === 'SSU') return 'Security Services Unit';
  return 'Facilities & Grounds Management Unit';
};

const getCollabUnitsWithWorkers = (ticket) => {
  if (!ticket) return [];

  // 1. Determine primary / requesting unit
  const primaryCode = String(
    ticket.requesting_unit_code ||
    ticket.unit_code ||
    (ticket.unit_id === 2 ? 'LEAU' : ticket.unit_id === 3 ? 'SSU' : 'FGMU')
  ).toUpperCase();

  // 2. Determine collaborating unit(s)
  const collabCodes = new Set();
  if (ticket.collaborating_unit_code) {
    collabCodes.add(String(ticket.collaborating_unit_code).toUpperCase());
  }
  if (Array.isArray(ticket.collaborations)) {
    ticket.collaborations.forEach((c) => {
      const code = c.collaborating_unit_code || (c.collaborating_unit_id === 2 ? 'LEAU' : c.collaborating_unit_id === 3 ? 'SSU' : 'FGMU');
      if (code) collabCodes.add(String(code).toUpperCase());
    });
  }

  // If no collab unit was explicitly found yet, infer counterpart
  if (collabCodes.size === 0) {
    const myCode = String(props.unitCode || '').toUpperCase();
    if (myCode && myCode !== primaryCode) {
      collabCodes.add(myCode);
    } else {
      collabCodes.add(primaryCode === 'FGMU' ? 'LEAU' : 'FGMU');
    }
  }

  // 3. Gather all workers
  const allWorkers = [];

  // From nested collab.personnel
  if (Array.isArray(ticket.collaborations)) {
    ticket.collaborations.forEach((c) => {
      const cCode = String(c.collaborating_unit_code || (c.collaborating_unit_id === 2 ? 'LEAU' : c.collaborating_unit_id === 3 ? 'SSU' : 'FGMU')).toUpperCase();
      if (Array.isArray(c.personnel)) {
        c.personnel.forEach((p) => {
          allWorkers.push({
            id: p.personnel_id || p.id,
            name: p.name || p.worker_name,
            profession: p.specialty || p.profession || 'Personnel',
            contact: p.contact || p.contact_number || '',
            unit_code: String(p.unit_code || cCode).toUpperCase(),
          });
        });
      }
    });
  }

  // From my_unit_assignments
  if (Array.isArray(ticket.my_unit_assignments)) {
    const myCode = String(props.unitCode || '').toUpperCase();
    ticket.my_unit_assignments.forEach((a) => {
      allWorkers.push({
        id: a.personnel_id || a.id,
        name: a.worker_name || a.personnel_name || a.name,
        profession: a.worker_specialty || a.specialty || 'Personnel',
        contact: a.personnel_contact || a.contact || '',
        unit_code: String(a.worker_unit_code || myCode).toUpperCase(),
      });
    });
  }

  // From other_unit_assignments
  if (Array.isArray(ticket.other_unit_assignments)) {
    const firstCollabCode = Array.from(collabCodes)[0] || '';
    ticket.other_unit_assignments.forEach((a) => {
      allWorkers.push({
        id: a.personnel_id || a.id,
        name: a.worker_name || a.personnel_name || a.name,
        profession: a.worker_specialty || a.specialty || 'Personnel',
        contact: a.personnel_contact || a.contact || '',
        unit_code: String(a.worker_unit_code || firstCollabCode).toUpperCase(),
      });
    });
  }

  // From ticket.assignments or ticket.collab_assignments
  const rawAssigns = Array.isArray(ticket.collab_assignments) && ticket.collab_assignments.length > 0
    ? ticket.collab_assignments
    : Array.isArray(ticket.assignments) ? ticket.assignments : [];

  rawAssigns.forEach((a) => {
    const uCode = String(a.worker_unit_code || a.unit_code || '').toUpperCase();
    allWorkers.push({
      id: a.personnel_id || a.id,
      name: a.worker_name || a.personnel_name || a.name,
      profession: a.worker_specialty || a.specialty || a.profession || 'Personnel',
      contact: a.personnel_contact || a.contact || '',
      unit_code: uCode,
    });
  });

  // Also include standard extracted workers
  const standardWorkers = getAssignedWorkers(ticket);
  standardWorkers.forEach((w) => {
    allWorkers.push({
      id: w.id,
      name: w.name,
      profession: w.profession,
      contact: w.contact,
      unit_code: String(w.unit_code || '').toUpperCase(),
    });
  });

  // 4. Structure by units: Primary Unit first, then Collaborating Unit(s)
  const orderedCodes = [primaryCode, ...Array.from(collabCodes).filter(c => c !== primaryCode)];

  return orderedCodes.map((code) => {
    const isPrimary = code === primaryCode;
    const isMyUnit = String(props.unitCode || '').toUpperCase() === code;
    
    // Filter and deduplicate workers for this unit
    const seen = new Set();
    const unitWorkers = [];

    allWorkers.forEach((w) => {
      if (!w || !w.name) return;
      const cleanName = String(w.name).trim();
      const lowerKey = cleanName.toLowerCase();
      if (seen.has(lowerKey)) return;

      let belongs = false;
      if (w.unit_code) {
        belongs = (w.unit_code === code);
      } else if (isPrimary) {
        // Untagged workers default to primary requesting unit
        belongs = true;
      }

      if (belongs) {
        seen.add(lowerKey);
        unitWorkers.push({
          ...w,
          name: cleanName,
        });
      }
    });

    return {
      code,
      name: getUnitFullName(code),
      isPrimary,
      isMyUnit,
      roleLabel: isPrimary ? 'Primary Requesting Unit' : 'Collaborating Sub-Unit',
      theme: getUnitTheme(code),
      workers: unitWorkers,
      count: unitWorkers.length,
      hasDispatched: unitWorkers.length > 0,
    };
  });
};

const getTotalCollabWorkers = (ticket) => {
  const groups = getCollabUnitsWithWorkers(ticket);
  return groups.reduce((acc, g) => acc + g.workers.length, 0);
};

const canDispatchCollabWorkers = (ticket) => {
  if (!ticket) return false;
  const myCode = String(props.unitCode || '').toUpperCase();
  const groups = getCollabUnitsWithWorkers(ticket);
  const myGroup = groups.find(g => g.code === myCode);
  return myGroup && myGroup.workers.length === 0;
};

const goToDispatchWorkers = (ticket) => {
  if (!ticket) return;
  const tId = ticket.id;
  selectedTicketForModal.value = null;
  router.push(`/admin/${props.unitCode.toLowerCase()}/assign-workers?ticket=${tId}&collab=1`);
};

// Collab-tab rows reuse this workspace's rich details modal (personnel
// banner, job order docs, attachments) so both tabs share one design.
// Collab tickets stay in rawTickets — only the Job Schedules list excludes
// them — so resolve the full mapped row locally, refreshing from the server.
const openCollabDetails = async (collabTicket) => {
  const target = String(collabTicket?.id || '').toLowerCase().trim();
  const local = rawTickets.value.find(t =>
    String(t.id || t.ticketId || '').toLowerCase().trim() === target
  );
  
  const baseTicket = {
    ...(local || {}),
    ...(collabTicket || {}),
    is_collab: true,
  };
  selectedTicketForModal.value = baseTicket;

  try {
    const [ticketRes, collabRes] = await Promise.allSettled([
      fetchTicket(collabTicket.id),
      getTicketCollaborations(collabTicket.id),
    ]);

    let mapped = baseTicket;
    if (ticketRes.status === 'fulfilled') {
      const raw = ticketRes.value.data?.data?.ticket || ticketRes.value.data?.data;
      if (raw) {
        mapped = { ...baseTicket, ...mapTicket(raw) };
      }
    }

    let collabRecords = collabTicket.collaborations || [];
    let collabAssignments = collabTicket.assignments || [];

    if (collabRes.status === 'fulfilled') {
      const payload = collabRes.value.data?.data;
      if (payload) {
        const rawList = Array.isArray(payload)
          ? payload
          : (payload.collaborations || payload.data || []);
        if (Array.isArray(rawList) && rawList.length > 0) {
          collabRecords = rawList;
        }
        if (Array.isArray(payload.assignments) && payload.assignments.length > 0) {
          collabAssignments = payload.assignments;
        }
      }
    }

    const myCode = String(props.unitCode || '').toUpperCase();
    const reqCode = String(collabTicket.requesting_unit_code || mapped.requesting_unit_code || mapped.unit_code || '').toUpperCase();
    const isRequesting = collabTicket.is_requesting_unit ?? (reqCode ? reqCode === myCode : true);

    selectedTicketForModal.value = {
      ...baseTicket,
      ...mapped,
      is_collab: true,
      is_requesting_unit: isRequesting,
      requesting_unit_code: collabTicket.requesting_unit_code || mapped.requesting_unit_code || mapped.unit_code,
      collaborating_unit_code: collabTicket.collaborating_unit_code || mapped.collaborating_unit_code,
      scope_of_work: collabTicket.scope_of_work || mapped.scope_of_work || collabTicket.collaboration_reason,
      collaborations: collabRecords,
      collab_assignments: collabAssignments,
      assignments: collabAssignments.length > 0 ? collabAssignments : (mapped.assignments || collabTicket.assignments || []),
      my_unit_assignments: collabTicket.my_unit_assignments || [],
      other_unit_assignments: collabTicket.other_unit_assignments || [],
    };
  } catch (err) {
    console.error('Failed to refresh collab ticket details:', err);
  }
};

const handleBorrowingViewDetails = (req) => {
  if (!req) return;
  const mapped = {
    ...req,
    id: req.ticket_id || req.id,
    ticket_id: req.ticket_id || req.id,
    ticketId: req.ticket_id || req.id,
    is_borrowing: true,
    service: req.service || 'Borrowing of Facilities/Equipment',
    service_type: req.service_type || 'Borrowing of Facilities/Equipment',
    type: req.type || 'Borrowing of Facilities/Equipment',
    title: req.purpose_project || `Borrowing - ${req.item_name_requested}`,
    requester: req.borrower_name,
    requestedBy: req.borrower_name,
    contact_number: req.borrower_contact,
    email: req.borrower_email || req.email || '',
    location: req.department_college || 'Main Campus',
    college_building: req.department_college || 'Main Campus',
    office_room: req.borrower_id_number ? `ID: ${req.borrower_id_number}` : 'N/A',
    status: req.status,
    implementation_date: req.date_needed,
    assignment: {
      implementation_date: req.date_needed,
    },
    job_description: req.purpose_project || `Borrowing of ${req.item_name_requested}`,
    borrowing: {
      ...req,
      item_name_requested: req.item_name_requested,
      item_model_requested: req.item_model_requested,
      quantity_needed: req.quantity_needed,
      assigned_quantity: req.assigned_quantity || req.quantity_needed,
      purpose_project: req.purpose_project,
      date_needed: req.date_needed,
      expected_return_date: req.expected_return_date,
      borrower_name: req.borrower_name,
      borrower_type: req.borrower_type,
      borrower_id_number: req.borrower_id_number,
      borrower_contact: req.borrower_contact,
      department_college: req.department_college,
      status: req.status,
    }
  };
  openDetailsModal(mapped);
};

const openBorrowReturnModal = (ticket) => {
  if (!ticket) return;
  borrowReturnTarget.value = ticket;
  borrowReturnForm.value = { condition: 'good', notes: '' };
};

const doBorrowReturn = async () => {
  if (!borrowReturnTarget.value) return;
  const tid = borrowReturnTarget.value.ticket_id || borrowReturnTarget.value.id;
  borrowReturnLoading.value = true;
  try {
    await recordBorrowingReturn(tid, {
      return_condition: borrowReturnForm.value.condition,
      return_notes: borrowReturnForm.value.notes,
    });
    toast.success(`#${tid} returned and archived (no rating required).`);
    borrowReturnTarget.value = null;
    selectedTicketForModal.value = null;
    borrowedRefreshKey.value += 1;
    await Promise.all([fetchBorrowingCount(), fetchActiveTickets()]);
  } catch (e) {
    toast.error(e.response?.data?.message || 'Failed to record return.');
  } finally {
    borrowReturnLoading.value = false;
  }
};

const openExtensionModal = (ticket) => {
  ticketToExtend.value = ticket;
  showExtensionModal.value = true;
};

const handleTicketExtended = () => {
  toast.success(`Extension granted for ticket #${ticketToExtend.value?.id}`);
  fetchActiveTickets();
};

// Notation modal state & handler
const showNotationModal = ref(false);
const ticketForNotation = ref(null);

const openNotationModal = (ticket) => {
  ticketForNotation.value = ticket;
  showNotationModal.value = true;
};

const handleNotationSaved = (result) => {
  toast.success(`Update/notation saved for Ticket #${result.ticketId}`);
  const idx = rawTickets.value.findIndex(t => t.id === result.ticketId);
  if (idx !== -1) {
    rawTickets.value[idx].staff_notation = result.notation;
    rawTickets.value[idx].notation = result.notation;
  }
  fetchActiveTickets();
};

const openMaterialCompletionModal = (ticket) => {
  selectedTicketForCompletion.value = ticket;
  showMaterialModal.value = true;
};

const openAdjustModal = (ticket) => {
  selectedTicketForAdjust.value = ticket;
  showAdjustModal.value = true;
};

const handleMaterialsAdjusted = () => {
  toast.success('Materials successfully updated for ticket #' + (selectedTicketForAdjust.value?.id || ''));
  fetchActiveTickets();
};

const handleJobCompleted = (result) => {
  const completedTicket = selectedTicketForCompletion.value;
  receiptTicket.value = {
    ...completedTicket,
    materials: result.materials || [],
    total_material_cost: result.totalCost || 0,
    completed_at: new Date().toISOString(),
    current_step: 6,
    status: 'resolved',
  };

  // Switch to Awaiting Requestor Rating tab so completed ticket is immediately visible.
  // Refresh collab ids too so the finished ticket drops out of the Collab tab.
  activeTab.value = 'awaiting_rating';
  fetchActiveTickets();
  fetchCollabActiveCount();
  showReceiptModal.value = true;
};

const openJobOrderDocument = async (ticket) => {
  if (!ticket) return;
  activeJobOrderTicket.value = ticket;
  try {
    const ticketId = ticket.ticketId || ticket.id;
    const unit = props.unitCode?.toUpperCase() || ticket.unit_code || 'FGMU';
    viewerModal.title = `${unit} Job Order (Job Request Form) - #${ticketId}`;
    viewerModal.fileName = `${unit}_Job_Order_#${ticketId}.docx`;
    viewerModal.fileBlob = null;
    viewerModal.allowRegenerate = true;
    viewerModal.isRegenerating = false;
    viewerModal.isOpen = true;

    // Fetch fresh ticket data from server to ensure latest assignments & details
    let freshTicket = ticket;
    try {
      const res = await fetchTicket(ticketId);
      const raw = res.data?.data?.ticket || res.data?.data;
      if (raw) {
        freshTicket = mapTicket(raw);
        activeJobOrderTicket.value = freshTicket;
      }
    } catch (e) {
      console.warn('Using in-memory ticket data:', e);
    }

    const ticketData = {
      ...freshTicket,
      unit_code: unit,
      unit: unit,
      ticketRef: freshTicket.ticket_number || freshTicket.reference_number || `${unit}-TIC-${ticketId}`,
    };

    const { generateFgmuJobRequestFormDocxBlob } = await import('@/utils/fgmuDocxGenerator');
    const docxBlob = await generateFgmuJobRequestFormDocxBlob(ticketData, freshTicket.feedback);
    viewerModal.fileBlob = docxBlob;
  } catch (err) {
    console.error('Failed to generate Job Order document:', err);
    viewerModal.isOpen = false;
    toast.error('Failed to generate Job Order document: ' + (err.message || 'Template error'));
  }
};

const handleRegenerateJobOrder = async () => {
  if (!activeJobOrderTicket.value) return;
  viewerModal.isRegenerating = true;
  // Clear fileBlob so viewer shows active generation rather than stale document
  viewerModal.fileBlob = null;

  try {
    toast.info('Re-injecting ticket data and generating new Job Order document...');
    const ticket = activeJobOrderTicket.value;
    const ticketId = ticket.ticketId || ticket.id;
    const unit = props.unitCode?.toUpperCase() || ticket.unit_code || 'FGMU';

    // 1. Fetch fresh ticket details directly from server to capture all recent modifications
    let freshTicket = ticket;
    try {
      const res = await fetchTicket(ticketId);
      const raw = res.data?.data?.ticket || res.data?.data;
      if (raw) {
        freshTicket = mapTicket(raw);
        activeJobOrderTicket.value = freshTicket;
      }
    } catch (fetchErr) {
      console.warn('Could not fetch single ticket, falling back to cached list:', fetchErr);
      freshTicket = rawTickets.value.find(t => (t.id === ticketId || t.ticketId === ticketId)) || ticket;
    }

    const ticketData = {
      ...freshTicket,
      unit_code: unit,
      unit: unit,
      ticketRef: freshTicket.ticket_number || freshTicket.reference_number || `${unit}-TIC-${ticketId}`,
      regenerated_at: new Date().toISOString()
    };

    // 2. Generate brand-new document Blob with re-injected data
    const { generateFgmuJobRequestFormDocxBlob } = await import('@/utils/fgmuDocxGenerator');
    const docxBlob = await generateFgmuJobRequestFormDocxBlob(ticketData, freshTicket.feedback);

    // 3. Upload new document as permanent ticket attachment on the server (replacing old versions)
    try {
      const formData = new FormData();
      formData.append('attachments[]', docxBlob, `${unit}_Job_Order_#${ticketId}.docx`);
      await uploadTicketAttachments(ticketId, formData, {
        headers: { 'Content-Type': undefined }
      });

      // Re-fetch ticket to update attachments array and all synchronized fields
      const refreshRes = await fetchTicket(ticketId);
      const refreshRaw = refreshRes.data?.data?.ticket || refreshRes.data?.data;
      if (refreshRaw) {
        freshTicket = mapTicket(refreshRaw);
        activeJobOrderTicket.value = freshTicket;
      }
    } catch (attachErr) {
      console.warn('Could not save regenerated attachment to backend:', attachErr);
    }

    // 4. Update modal state and workspace tickets list
    if (selectedTicketForModal.value && (selectedTicketForModal.value.id === ticketId || selectedTicketForModal.value.ticketId === ticketId)) {
      selectedTicketForModal.value = freshTicket;
    }

    // Update rawTickets list in background
    const foundIdx = rawTickets.value.findIndex(t => (t.id === ticketId || t.ticketId === ticketId));
    if (foundIdx !== -1) {
      rawTickets.value[foundIdx] = freshTicket;
    }
    fetchActiveTickets().catch(() => {});

    // 5. Update viewer with new document
    viewerModal.fileBlob = docxBlob;
    toast.success('New Job Order document successfully re-generated with updated data!');
  } catch (err) {
    console.error('Failed to re-generate document:', err);
    toast.error('Failed to re-generate document: ' + (err.message || 'Unknown error'));
  } finally {
    viewerModal.isRegenerating = false;
  }
};

const handleDirectRegenerate = async (ticket) => {
  if (!ticket) return;
  const ticketId = ticket.ticketId || ticket.id;
  const unit = props.unitCode?.toUpperCase() || ticket.unit_code || 'FGMU';
  activeJobOrderTicket.value = ticket;
  viewerModal.title = `${unit} Job Order (Job Request Form) - #${ticketId}`;
  viewerModal.fileName = `${unit}_Job_Order_#${ticketId}.docx`;
  viewerModal.fileBlob = null;
  viewerModal.allowRegenerate = true;
  viewerModal.isRegenerating = true;
  viewerModal.isOpen = true;
  await handleRegenerateJobOrder();
};

const downloadAttachment = async (att) => {
  try {
    const response = await fetchAttachmentBlob(att.id);
    const mimeType = att.file_type || response.headers?.['content-type'] || 'application/octet-stream';
    const blob = new Blob([response.data], { type: mimeType });

    const fileNameLower = (att.file_name || '').toLowerCase();
    if (fileNameLower.endsWith('.pdf') || mimeType === 'application/pdf' || mimeType.startsWith('image/')) {
      viewerModal.title = att.file_name || 'Attachment Preview';
      viewerModal.fileName = att.file_name || 'attachment.pdf';
      viewerModal.fileBlob = blob;
      viewerModal.allowRegenerate = false;
      viewerModal.isOpen = true;
    } else {
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', att.file_name || 'attachment');
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    }
  } catch (error) {
    console.error('Failed to download attachment', error);
    toast.error('Failed to download attachment.');
  }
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
  if (!targetId || rawTickets.value.length === 0) return;
  const targetStr = String(targetId).toLowerCase().trim().replace(/^#/, '');
  const match = rawTickets.value.find(t => {
    const idStr = String(t.id || '').toLowerCase().trim().replace(/^#/, '');
    const ticketIdStr = String(t.ticketId || '').toLowerCase().trim().replace(/^#/, '');
    return idStr === targetStr || ticketIdStr === targetStr;
  });

  if (match) {
    if (match.current_step == 6 || match.status === 'resolved' || (match.status_label || '').toLowerCase().includes('rating')) {
      activeTab.value = 'awaiting_rating';
    } else {
      activeTab.value = 'in_progress';
    }
    selectedTicketForModal.value = match;
    const idx = filteredTickets.value.findIndex(t => String(t.id) === String(match.id));
    if (idx !== -1) {
      currentPage.value = Math.floor(idx / pageSize.value) + 1;
    }
    setTimeout(() => {
      const el = document.getElementById('ticket-' + match.id) || document.getElementById('mob-ticket-' + match.id);
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }, 250);
  }
};

watch(() => [route.query.ticket, route.query.ticketId, route.query.highlight, route.query._t], () => {
  checkRouteQueryTicket();
});

watch(() => route.query.tab, (v) => {
  const t = String(v || '').toLowerCase();
  const isBorrowing = (t === 'borrowed' || t === 'borrowing' || t === 'overdue') && hasBorrowing.value;
  const next = isBorrowing ? 'borrowed' : t === 'collab' ? 'collab' : null;
  if (next && next !== activeTab.value) {
    activeTab.value = next;
    currentPage.value = 1;
    if (next === 'borrowed') {
      borrowedRefreshKey.value += 1;
      fetchBorrowingCount();
    }
    if (next === 'collab') {
      collabActiveRefreshKey.value += 1;
      fetchCollabActiveCount();
    }
  } else if (!next && (activeTab.value === 'borrowed' || activeTab.value === 'collab')) {
    activeTab.value = 'in_progress';
    currentPage.value = 1;
  }
});

onMounted(async () => {
  const q = String(route.query.tab || '').toLowerCase();
  if (hasBorrowing.value && (q === 'borrowed' || q === 'borrowing' || q === 'overdue')) {
    activeTab.value = 'borrowed';
  } else if (q === 'collab') {
    activeTab.value = 'collab';
  }
  await Promise.all([fetchActiveTickets(), fetchBorrowingCount(), fetchCollabActiveCount()]);
  checkRouteQueryTicket();
  durationRefreshTimer = setInterval(refreshDurations, 60 * 1000);
});

onUnmounted(() => {
  if (durationRefreshTimer) {
    clearInterval(durationRefreshTimer);
  }
});
</script>

<style scoped>
.custom-scrollbar::-webkit-scrollbar { width: 6px; }
.custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
.custom-scrollbar::-webkit-scrollbar-thumb { background: #E2E8F0; border-radius: 10px; }

.animate-fade-in {
  animation: fadeIn 0.4s cubic-bezier(0.16, 1, 0.3, 1) forwards;
}

@keyframes fadeIn {
  from { opacity: 0; transform: translateY(12px); }
  to   { opacity: 1; transform: translateY(0); }
}

@keyframes scaleUp {
  from { opacity: 0; transform: scale(0.96); }
  to   { opacity: 1; transform: scale(1); }
}

.animate-scale-up {
  animation: scaleUp 0.25s cubic-bezier(0.16, 1, 0.3, 1) forwards;
}
</style>
