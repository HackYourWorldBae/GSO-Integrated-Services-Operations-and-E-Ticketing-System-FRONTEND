<template>
  <div class="space-y-4 animate-fade-in relative pb-12">

    <ScheduledTicketsToolbar
      :borrowing-awaiting-count="borrowingAwaitingCount"
      :collab-scheduled-count="collabScheduledCount"
      :current-page="currentPage"
      :current-tab-total-count="currentTabTotalCount"
      :emergency-count="emergencyCount"
      :has-borrowing="hasBorrowing"
      :is-l-e-a-u="isLEAU"
      :is-scheduled-collab="isScheduledCollab"
      :loading="loading"
      :schedule-date-counts="scheduleDateCounts"
      :schedule-date-filter="scheduleDateFilter"
      :scheduled-tab="scheduledTab"
      :scheduled-tickets="scheduledTickets"
      :search-query="searchQuery"
      :selected-service-filter="selectedServiceFilter"
      :theme-focus-border="themeFocusBorder"
      :theme-focus-ring="themeFocusRing"
      :unique-services="uniqueServices"
      :urgency-filter="urgencyFilter"
      :refresh-scheduled-all="refreshScheduledAll"
      :set-urgency-filter="setUrgencyFilter"
      :switch-scheduled-tab="switchScheduledTab"
      @update:search-query="searchQuery = $event"
      @update:selected-service-filter="selectedServiceFilter = $event"
      @update:schedule-date-filter="scheduleDateFilter = $event"
      @reset-page="currentPage = 1"
    />

    <!-- ═══ Borrowing Requests Pane (awaiting pickup) ═══ -->
    <div v-if="isLeauBorrowing">
      <BorrowingWorkspace
        initial-tab="awaiting"
        :unit-code="props.unitCode"
        :show-tabs="false"
        :hide-toolbar="true"
        :search-text="searchQuery"
        :status-filter="['ready_for_pickup', 'inventory_assigned']"
        layout="table"
        :key="'scheduled-borrowing-' + scheduledTabRefreshKey"
        @view-details="handleBorrowingViewDetails"
        @updated="onBorrowingUpdated"
      />
    </div>

    <!-- ═══ Collab Tickets Pane (shares the toolbar search + details modal above) ═══ -->
    <div v-if="isScheduledCollab">
      <CollabTicketsWorkspace
        :unit-code="props.unitCode"
        mode="scheduled"
        direction="all"
        :assign-route="`/admin/${props.unitCode.toLowerCase()}/assign-workers`"
        :show-dispatch-action="true"
        :hide-toolbar="true"
        :search-text="searchQuery"
        :urgency-filter="urgencyFilter"
        :schedule-date-filter="scheduleDateFilter"
        :emit-details="true"
        :key="'scheduled-collab-' + scheduledTabRefreshKey"
        @updated="onCollabUpdated"
        @tickets-loaded="syncCollabScheduledTickets"
        @reset-date-filter="setScheduleDateFilter(SCHEDULE_DATE_FILTER.ALL)"
        @open-details="openCollabDetails"
      />
    </div>


    <ScheduledTicketsList
      v-if="!isLeauBorrowing && !isScheduledCollab"
      :unit-code="unitCode"
      :active-matches-from-search="activeMatchesFromSearch"
      :current-page="currentPage"
      :filtered-tickets="filteredTickets"
      :is-leau-borrowing="isLeauBorrowing"
      :is-scheduled-collab="isScheduledCollab"
      :loading="loading"
      :paginated-tickets="paginatedTickets"
      :pagination-range="paginationRange"
      :schedule-date-filter="scheduleDateFilter"
      :scheduled-tickets="scheduledTickets"
      :theme-bar-color="themeBarColor"
      :theme-hover-row="themeHoverRow"
      :theme-mono-badge="themeMonoBadge"
      :total-pages="totalPages"
      :change-page="changePage"
      :format-date="formatDate"
      :get-initials="getInitials"
      :handle-direct-regenerate="handleDirectRegenerate"
      :initiate-start-early="initiateStartEarly"
      :is-borrowing-service="isBorrowingService"
      :is-ticket-highlighted="isTicketHighlighted"
      :open-details-modal="openDetailsModal"
      :open-job-order-document="openJobOrderDocument"
      :open-notation-modal="openNotationModal"
      :open-reschedule-modal="openRescheduleModal"
      :set-schedule-date-filter="setScheduleDateFilter"
      :switch-scheduled-tab="switchScheduledTab"
    />

    <ScheduledTicketDetailsModal
      :selected-ticket-for-modal="selectedTicketForModal"
      :unit-code="unitCode"
      :theme-attachment-hover="themeAttachmentHover"
      :theme-attachment-icon-bg="themeAttachmentIconBg"
      :theme-bar-color="themeBarColor"
      :theme-mono-badge="themeMonoBadge"
      :theme-status-badge="themeStatusBadge"
      :can-dispatch-collab-workers="canDispatchCollabWorkers"
      :download-attachment="downloadAttachment"
      :format-date="formatDate"
      :get-assigned-workers="getAssignedWorkers"
      :get-collab-units-with-workers="getCollabUnitsWithWorkers"
      :get-total-collab-workers="getTotalCollabWorkers"
      :get-worker-initials="getWorkerInitials"
      :go-to-dispatch-workers="goToDispatchWorkers"
      :handle-direct-regenerate="handleDirectRegenerate"
      :handle-modal-borrowing-pickup="handleModalBorrowingPickup"
      :handle-modal-start-early="handleModalStartEarly"
      :is-borrowing-service="isBorrowingService"
      :is-collab-ticket="isCollabTicket"
      :open-job-order-document="openJobOrderDocument"
      :open-notation-modal="openNotationModal"
      :open-reschedule-modal="openRescheduleModal"
      @close="selectedTicketForModal = null"
    />

    <!-- Confirm Modal for Start Early -->
    <ConfirmModal
      :is-open="showConfirmModal"
      title="Start Job Early?"
      message="This will mark the ticket as officially started today, transitioning it into active progress. Continue?"
      confirm-text="Yes, Start Now"
      cancel-text="Cancel"
      type="warning"
      @confirm="executeConfirmedAction"
      @cancel="closeConfirmModal"
    />

    <!-- Confirm Modal for Borrowing Pickup -->
    <ConfirmModal
      :is-open="showBorrowingPickupConfirm"
      :title="`Confirm Item Pickup — #${borrowingPickupTarget?.ticket_id || borrowingPickupTarget?.id || ''}`"
      message="Are you sure you want to mark this item as picked up by the borrower? This will transition the ticket to Borrowed Items."
      confirm-text="Yes, Mark Picked Up"
      cancel-text="Cancel"
      type="warning"
      :is-loading="borrowingPickupLoading"
      @confirm="executeBorrowingPickup"
      @cancel="closeBorrowingPickupConfirm"
    >
      <div v-if="borrowingPickupTarget" class="p-3.5 bg-slate-50 border border-slate-200/80 rounded-2xl text-xs space-y-2">
        <div class="flex items-center justify-between gap-2">
          <span class="text-slate-500 font-semibold">Borrower:</span>
          <span class="font-black text-slate-900 truncate text-right">
            {{ borrowingPickupTarget.borrower?.name || borrowingPickupTarget.borrower_name || borrowingPickupTarget.requester || '—' }}
          </span>
        </div>
        <div class="flex items-center justify-between gap-2">
          <span class="text-slate-500 font-semibold">Item Requested:</span>
          <span class="font-bold text-slate-800 text-right truncate">
            {{ borrowingPickupTarget.borrowing?.item_name_requested || borrowingPickupTarget.item_name_requested || borrowingPickupTarget.service || '—' }}
            <span v-if="borrowingPickupTarget.borrowing?.item_model_requested || borrowingPickupTarget.item_model_requested" class="text-slate-500 text-[11px]">
              ({{ borrowingPickupTarget.borrowing?.item_model_requested || borrowingPickupTarget.item_model_requested }})
            </span>
          </span>
        </div>
        <div class="flex items-center justify-between gap-2">
          <span class="text-slate-500 font-semibold">Quantity:</span>
          <span class="font-black text-amber-700 bg-amber-50 px-2 py-0.5 rounded-md border border-amber-200/60">
            {{ borrowingPickupTarget.borrowing?.assigned_quantity || borrowingPickupTarget.borrowing?.quantity_needed || borrowingPickupTarget.assigned_quantity || 1 }} unit(s)
          </span>
        </div>
        <div v-if="borrowingPickupTarget.borrowing?.expected_return_date || borrowingPickupTarget.expected_return_date" class="flex items-center justify-between gap-2">
          <span class="text-slate-500 font-semibold">Expected Return:</span>
          <span class="font-bold text-slate-700">
            {{ formatDate(borrowingPickupTarget.borrowing?.expected_return_date || borrowingPickupTarget.expected_return_date) }}
          </span>
        </div>
      </div>
    </ConfirmModal>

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

    <!-- Notation / End-User Update Modal -->
    <TicketNotationModal
      :is-open="showNotationModal"
      :ticket="ticketForNotation"
      :unit-code="props.unitCode"
      @close="showNotationModal = false"
      @saved="handleNotationSaved"
    />

    <!-- Reschedule / Duration Adjustment Modal -->
    <RescheduleTicketModal
      :is-open="showRescheduleModal"
      :ticket="ticketForReschedule"
      :unit-code="props.unitCode"
      @close="showRescheduleModal = false"
      @rescheduled="handleTicketRescheduled"
    />

  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted, watch } from 'vue';
import { useRouter, useRoute } from 'vue-router';
import { fetchActiveTickets, fetchTicket } from '@/api/tickets';
import { fetchAttachmentBlob, uploadTicketAttachments } from '@/api/attachments';
import { startJob } from '@/api/dispatch';
import { toast } from '@/utils/toast';
import ConfirmModal from '@/components/ConfirmModal.vue';
import ScheduledTicketsToolbar from './scheduled/ScheduledTicketsToolbar.vue';
import ScheduledTicketsList from './scheduled/ScheduledTicketsList.vue';
import ScheduledTicketDetailsModal from './scheduled/ScheduledTicketDetailsModal.vue';
import DocumentViewerModal from '@/components/DocumentViewerModal.vue';
import TicketNotationModal from '@/components/TicketNotationModal.vue';
import RescheduleTicketModal from '@/components/RescheduleTicketModal.vue';
import BorrowingWorkspace from '@/components/dispatch/BorrowingWorkspace.vue';
import CollabTicketsWorkspace from '@/components/dispatch/CollabTicketsWorkspace.vue';
import { fetchCollabTickets, getTicketCollaborations } from '@/api/collaborations';
import { getBorrowingQueue, recordBorrowingPickup } from '@/api/borrowing';
import { isBorrowingService } from '@/utils/borrowing';
// fgmuDocxGenerator is dynamically imported inside click handlers to keep vendor-docx lazy
import { parseDateLocal } from '@/utils/workCalendar';
import { getAssignedWorkers, getWorkerInitials } from '@/utils/ticketPersonnelHelper';
import {
  SCHEDULE_DATE_FILTER,
  countTicketsByScheduleDate,
  filterTicketsByScheduleDate,
} from '@/utils/scheduleDateFilter';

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

const router = useRouter();
const route = useRoute();

// State
const rawTickets = ref([]);
const loading = ref(false);
const searchQuery = ref('');
const urgencyFilter = ref('all');
const selectedServiceFilter = ref('');
const scheduleDateFilter = ref(SCHEDULE_DATE_FILTER.ALL);
const currentPage = ref(1);
const pageSize = ref(10);

// Modal state
const selectedTicketForModal = ref(null);
const showConfirmModal = ref(false);
const pendingTicketId = ref(null);
const showBorrowingPickupConfirm = ref(false);
const borrowingPickupTarget = ref(null);
const borrowingPickupLoading = ref(false);

// Notation & Reschedule modal state
const showNotationModal = ref(false);
const ticketForNotation = ref(null);
const showRescheduleModal = ref(false);
const ticketForReschedule = ref(null);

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
  fetchScheduledTickets();
};

const openRescheduleModal = (ticket) => {
  ticketForReschedule.value = ticket;
  showRescheduleModal.value = true;
};

const handleTicketRescheduled = (data) => {
  toast.success(`Schedule successfully updated for Ticket #${data.ticket_id || ticketForReschedule.value?.id}`);
  fetchScheduledTickets();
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

// Unit Theme Computeds
const isLEAU = computed(() => props.unitCode?.toUpperCase() === 'LEAU');
const hasBorrowing = computed(() => ['LEAU', 'FGMU'].includes(props.unitCode?.toUpperCase()));

// Inner stage tabs (director-style): job schedules vs borrowing vs collab.
const scheduledTab = ref('jobs');
const borrowingAwaitingCount = ref(0);
const collabScheduledCount = ref(0);
// Live-collab ticket ids — these live ONLY in the Collab tab, never in Job Schedules.
const collabScheduledIds = ref(new Set());
const scheduledTabRefreshKey = ref(0);
const isLeauBorrowing = computed(() => hasBorrowing.value && scheduledTab.value === 'borrowing');
const isScheduledCollab = computed(() => scheduledTab.value === 'collab');

const clearRouteQueryTicket = () => {
  if (route.query.ticketId || route.query.highlight || route.query._t) {
    const nextQuery = { ...route.query };
    delete nextQuery.ticketId;
    delete nextQuery.highlight;
    delete nextQuery._t;
    router.replace({ path: route.path, query: nextQuery }).catch(() => {});
  }
};

const switchScheduledTab = (tab) => {
  scheduledTab.value = tab === 'borrowing' ? 'borrowing' : tab === 'collab' ? 'collab' : 'jobs';
  currentPage.value = 1;
  if (scheduledTab.value === 'borrowing') {
    scheduleDateFilter.value = SCHEDULE_DATE_FILTER.ALL;
  }
  // Close any open ticket modal and drop consumed deep-link params so
  // switching tabs never re-triggers the details modal.
  selectedTicketForModal.value = null;
  const nextQuery = { ...route.query };
  delete nextQuery.ticketId;
  delete nextQuery.highlight;
  delete nextQuery._t;
  if (scheduledTab.value === 'borrowing' || scheduledTab.value === 'collab') {
    nextQuery.tab = scheduledTab.value;
  } else {
    delete nextQuery.tab;
  }
  router.replace({ path: route.path, query: nextQuery }).catch(() => {});
  if (scheduledTab.value === 'borrowing') {
    scheduledTabRefreshKey.value += 1;
    fetchBorrowingCount();
  }
  if (scheduledTab.value === 'collab') {
    scheduledTabRefreshKey.value += 1;
    fetchCollabScheduledCount();
  }
};

const collabScheduledTickets = ref([]);

const syncCollabScheduledTickets = (list, countOverride = null) => {
  const normalized = Array.isArray(list) ? list : [];
  collabScheduledTickets.value = normalized;
  collabScheduledCount.value = countOverride ?? normalized.length;
  collabScheduledIds.value = new Set(
    normalized
      .filter(t => ['pending', 'accepted'].includes(String(t.collaboration_status || '')))
      .map(t => String(t.id))
  );
};

const fetchCollabScheduledCount = async () => {
  try {
    const res = await fetchCollabTickets({ direction: 'all', stage: 'scheduled' });
    const list = res.data?.data?.tickets || [];
    syncCollabScheduledTickets(list, res.data?.data?.count);
  } catch {
    syncCollabScheduledTickets([], 0);
  }
};

const onCollabUpdated = async () => {
  scheduledTabRefreshKey.value += 1;
  await fetchCollabScheduledCount();
  await fetchScheduledTickets();
};

const refreshScheduledAll = async () => {
  const start = Date.now();
  loading.value = true;
  try {
    scheduledTabRefreshKey.value += 1;
    await Promise.all([fetchScheduledTickets(), fetchCollabScheduledCount(), fetchBorrowingCount()]);
  } finally {
    const elapsed = Date.now() - start;
    if (elapsed < 600) {
      await new Promise(r => setTimeout(r, 600 - elapsed));
    }
    loading.value = false;
    toast.success('Page refreshed');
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

const onBorrowingUpdated = async () => {
  await fetchBorrowingCount();
};

const openBorrowingPickupConfirm = (ticket) => {
  if (!ticket) return;
  borrowingPickupTarget.value = ticket;
  showBorrowingPickupConfirm.value = true;
};

const closeBorrowingPickupConfirm = () => {
  if (borrowingPickupLoading.value) return;
  showBorrowingPickupConfirm.value = false;
  borrowingPickupTarget.value = null;
};

const executeBorrowingPickup = async () => {
  if (!borrowingPickupTarget.value) return;
  const ticket = borrowingPickupTarget.value;
  const ticketId = ticket.ticket_id || ticket.id;
  borrowingPickupLoading.value = true;
  try {
    await recordBorrowingPickup(ticketId, {});
    toast.success(`#${ticketId} marked as picked up.`);
    showBorrowingPickupConfirm.value = false;
    borrowingPickupTarget.value = null;
    selectedTicketForModal.value = null;
    scheduledTabRefreshKey.value += 1;
    await fetchBorrowingCount();
  } catch (err) {
    toast.error(err.response?.data?.message || 'Failed to record pickup.');
  } finally {
    borrowingPickupLoading.value = false;
  }
};

const handleModalBorrowingPickup = (ticket) => {
  openBorrowingPickupConfirm(ticket);
};

const fetchBorrowingCount = async () => {
  if (!hasBorrowing.value) return;
  try {
    const unit = (props.unitCode || 'LEAU').toLowerCase();
    const res = await getBorrowingQueue({ per_page: 500 }, unit);
    const list = res.data?.data?.borrowing_requests || [];
    borrowingAwaitingCount.value = list.filter(r => r.status === 'ready_for_pickup' || r.status === 'inventory_assigned').length;
  } catch {
    borrowingAwaitingCount.value = 0;
  }
};

const themeBarColor = computed(() => {
  return isLEAU.value ? 'bg-amber-500' : 'bg-emerald-500';
});

const themeMonoBadge = computed(() => 'bg-slate-100 text-slate-900 border-slate-300 group-hover:border-slate-400 group-hover:bg-slate-200/90');

const themeStatusBadge = computed(() => {
  return isLEAU.value ? 'bg-amber-50 text-amber-700 border-amber-200' : 'bg-emerald-50 text-emerald-700 border-emerald-200';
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

// Scheduled tickets: step 4, excluding live collab tickets —
// those live ONLY in the Collab tab (same ticket list, one home).
// Borrowing tickets live ONLY in the Borrowing Requests tab (BorrowingWorkspace)
// and must never leak into the regular Job Schedules list.
const scheduledTickets = computed(() => {
  return rawTickets.value.filter(t => t.current_step == 4 && !collabScheduledIds.value.has(String(t.id)) && !isBorrowingService(t));
});

const collabScheduledEmergencyCount = computed(() => {
  return collabScheduledTickets.value.filter(t => !!t.is_emergency).length;
});

const emergencyCount = computed(() => {
  if (isScheduledCollab.value) {
    return collabScheduledEmergencyCount.value;
  }
  return scheduledTickets.value.filter(t => !!t.is_emergency).length;
});

const currentTabTotalCount = computed(() => {
  if (isScheduledCollab.value) {
    return collabScheduledCount.value;
  }
  return scheduledTickets.value.length;
});

const uniqueServices = computed(() => {
  const set = new Set();
  scheduledTickets.value.forEach(t => {
    const s = t.service || t.type;
    if (s) set.add(s);
  });
  return Array.from(set).sort();
});

const baseFilteredJobTickets = computed(() => {
  let list = scheduledTickets.value;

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

const baseFilteredCollabTickets = computed(() => {
  let list = collabScheduledTickets.value;

  if (urgencyFilter.value === 'emergency') {
    list = list.filter(t => !!t.is_emergency);
  } else if (urgencyFilter.value === 'standard') {
    list = list.filter(t => !t.is_emergency);
  }

  if (searchQuery.value.trim()) {
    const q = searchQuery.value.toLowerCase().trim();
    list = list.filter(t =>
      String(t.id).toLowerCase().includes(q) ||
      (t.title && t.title.toLowerCase().includes(q)) ||
      (t.service_type && String(t.service_type).toLowerCase().includes(q)) ||
      (t.requester && t.requester.toLowerCase().includes(q)) ||
      (t.location && String(t.location).toLowerCase().includes(q)) ||
      (t.scope_of_work && String(t.scope_of_work).toLowerCase().includes(q)) ||
      (t.requesting_unit_code && String(t.requesting_unit_code).toLowerCase().includes(q)) ||
      (t.collaborating_unit_code && String(t.collaborating_unit_code).toLowerCase().includes(q))
    );
  }

  return list;
});

const scheduleDateCounts = computed(() => {
  const sourceList = isScheduledCollab.value
    ? baseFilteredCollabTickets.value
    : baseFilteredJobTickets.value;
  return countTicketsByScheduleDate(sourceList);
});

const filteredTickets = computed(() => {
  return filterTicketsByScheduleDate(baseFilteredJobTickets.value, scheduleDateFilter.value);
});

const activeMatchesFromSearch = computed(() => {
  if (!searchQuery.value.trim() || scheduledTab.value !== 'jobs') return [];
  const q = searchQuery.value.toLowerCase().trim();
  return rawTickets.value.filter(t => {
    if (t.current_step == 4) return false;
    const idMatch = String(t.id).includes(q) || String(t.ticketId || '').includes(q);
    const titleMatch = (t.title || '').toLowerCase().includes(q);
    return idMatch || titleMatch;
  });
});

const totalPages = computed(() => {
  return Math.ceil(filteredTickets.value.length / pageSize.value) || 1;
});

watch(totalPages, (nextTotal) => {
  if (currentPage.value > nextTotal) {
    currentPage.value = nextTotal;
  }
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

const setScheduleDateFilter = (val) => {
  scheduleDateFilter.value = val;
  currentPage.value = 1;
};

const changePage = (page) => {
  if (page >= 1 && page <= totalPages.value) {
    currentPage.value = page;
  }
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
  const raw = String(dateStr).trim();
  if (!raw || raw.startsWith('0000')) return 'N/A';
  const parsed = parseDateLocal(dateStr);
  if (!parsed || isNaN(parsed.getTime())) return dateStr;
  if (/^\d{4}-\d{2}-\d{2}$/.test(raw)) {
    return parsed.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  }
  return parsed.toLocaleString('en-US', { month: 'short', day: 'numeric', year: 'numeric', hour: 'numeric', minute: '2-digit' });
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
  };
};

const fetchScheduledTickets = async () => {
  loading.value = true;
  try {
    const res = await fetchActiveTickets(props.unitCode);
    const rawData = res.data?.data?.tickets || res.data?.data || [];
    rawTickets.value = Array.isArray(rawData) ? rawData.map(mapTicket) : [];
  } catch (err) {
    console.error(`Failed to load ${props.unitCode} scheduled tickets:`, err);
    toast.error('Failed to load scheduled tickets.');
  } finally {
    loading.value = false;
  }
};

const isCollabTicket = (ticket) => {
  if (!ticket) return false;
  if (ticket.is_collab) return true;
  if (collabScheduledIds.value?.has(String(ticket.id))) return true;
  if (isScheduledCollab.value) return true;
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

    selectedTicketForModal.value = {
      ...baseTicket,
      ...mapped,
      is_collab: true,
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

const initiateStartEarly = (ticket) => {
  pendingTicketId.value = ticket.id;
  showConfirmModal.value = true;
};

const handleModalStartEarly = () => {
  if (!selectedTicketForModal.value) return;
  pendingTicketId.value = selectedTicketForModal.value.id;
  selectedTicketForModal.value = null;
  showConfirmModal.value = true;
};

const closeConfirmModal = () => {
  showConfirmModal.value = false;
  pendingTicketId.value = null;
};

const executeConfirmedAction = async () => {
  if (pendingTicketId.value) {
    await performStartEarly(pendingTicketId.value);
  }
  closeConfirmModal();
};

const performStartEarly = async (ticketId) => {
  loading.value = true;
  try {
    await startJob({ ticket_id: ticketId });
    toast.success('Job started! Redirecting to Active Tickets.');
    await fetchScheduledTickets();
    router.push(`/admin/${props.unitCode.toLowerCase()}/active-tickets`);
  } catch (error) {
    console.error(error);
    toast.error(error.response?.data?.message || 'Failed to start job early.');
  } finally {
    loading.value = false;
  }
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
    fetchScheduledTickets().catch(() => {});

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
  const match = scheduledTickets.value.find(t => {
    const idStr = String(t.id || '').toLowerCase().trim().replace(/^#/, '');
    const ticketIdStr = String(t.ticketId || '').toLowerCase().trim().replace(/^#/, '');
    return idStr === targetStr || ticketIdStr === targetStr;
  }) || rawTickets.value.find(t => {
    const idStr = String(t.id || '').toLowerCase().trim().replace(/^#/, '');
    const ticketIdStr = String(t.ticketId || '').toLowerCase().trim().replace(/^#/, '');
    return idStr === targetStr || ticketIdStr === targetStr;
  });

  if (match) {
    // If borrowing, switch to Borrowing Requests tab
    if (isBorrowingService(match)) {
      if (scheduledTab.value !== 'borrowing') {
        scheduledTab.value = 'borrowing';
        fetchBorrowingCount();
      }
    } else if (match.current_step == 5 || match.status === 'processing') {
      // If job has already started, redirect to Active Tickets where it lives
      const targetUnit = String(props.unitCode || '').toLowerCase();
      if (targetUnit === 'ssu') {
        router.replace({ path: '/admin/ssu/collab-tickets', query: { tab: 'active', ticket: match.id, ticketId: match.id, highlight: match.id } }).catch(() => {});
      } else {
        router.replace({ path: `/admin/${targetUnit}/active-tickets`, query: { ticket: match.id, ticketId: match.id, highlight: match.id } }).catch(() => {});
      }
      return;
    }

    if (scheduleDateFilter.value !== SCHEDULE_DATE_FILTER.ALL) {
      scheduleDateFilter.value = SCHEDULE_DATE_FILTER.ALL;
    }

    selectedTicketForModal.value = match;
    const idx = filteredTickets.value.findIndex(t => String(t.id) === String(match.id));
    if (idx !== -1) {
      currentPage.value = Math.floor(idx / pageSize.value) + 1;
    }
    // Consume the deep-link params so later navigations (e.g. tab
    // switches) don't re-trigger this modal.
    clearRouteQueryTicket();
    setTimeout(() => {
      const el = document.getElementById('ticket-' + match.id) || document.getElementById('mob-ticket-' + match.id);
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }, 250);
  }
};

// NOTE: array-of-getters (not a single getter returning an array) so this
// only fires when one of the deep-link values actually changes — a plain
// `?tab=` switch must never re-open the ticket modal.
watch([() => route.query.ticket, () => route.query.ticketId, () => route.query.highlight, () => route.query._t], () => {
  checkRouteQueryTicket();
});

watch(() => route.query.tab, (v) => {
  const next = (v === 'borrowing' || v === 'borrowed') ? 'borrowing' : v === 'collab' ? 'collab' : 'jobs';
  if (next === 'borrowing' && !hasBorrowing.value) return;
  if (next !== scheduledTab.value) {
    scheduledTab.value = next;
    currentPage.value = 1;
    selectedTicketForModal.value = null;
    if (next === 'borrowing') {
      scheduleDateFilter.value = SCHEDULE_DATE_FILTER.ALL;
      scheduledTabRefreshKey.value += 1;
      fetchBorrowingCount();
    }
    if (next === 'collab') {
      scheduledTabRefreshKey.value += 1;
      fetchCollabScheduledCount();
    }
  }
});

onMounted(async () => {
  if ((route.query.tab === 'borrowing' || route.query.tab === 'borrowed') && hasBorrowing.value) {
    scheduledTab.value = 'borrowing';
  } else if (route.query.tab === 'collab') {
    scheduledTab.value = 'collab';
  }
  await Promise.all([fetchScheduledTickets(), fetchBorrowingCount(), fetchCollabScheduledCount()]);
  checkRouteQueryTicket();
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
