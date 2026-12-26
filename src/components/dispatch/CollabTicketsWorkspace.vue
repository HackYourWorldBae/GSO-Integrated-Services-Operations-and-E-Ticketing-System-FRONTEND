<template>
  <div class="space-y-4">
    <CollabTicketsToolbar
      :hide-toolbar="hideToolbar"
      :show-stage-tabs="showStageTabs"
      :current-stage="currentStage"
      :effective-mode="effectiveMode"
      :effective-urgency-filter="effectiveUrgencyFilter"
      :emergency-count="emergencyCount"
      :loading="loading"
      :schedule-date-counts="scheduleDateCounts"
      :search-query="searchQuery"
      :internal-schedule-date-filter="internalScheduleDateFilter"
      :stage-counts="stageCounts"
      :stage-label="stageLabel"
      :tickets="tickets"
      :handle-manual-refresh="handleManualRefresh"
      :set-urgency-filter="setUrgencyFilter"
      :switch-stage-tab="switchStageTab"
      @update:search-query="searchQuery = $event"
      @update:internal-schedule-date-filter="internalScheduleDateFilter = $event"
      @reset-page="currentPage = 1"
    />

    <CollabTicketsList
      :action-loading="actionLoading"
      :assign-route="assignRoute"
      :current-page="currentPage"
      :effective-mode="effectiveMode"
      :effective-schedule-date-filter="effectiveScheduleDateFilter"
      :filtered-tickets="filteredTickets"
      :loading="loading"
      :paginated-tickets="paginatedTickets"
      :pagination-range="paginationRange"
      :show-dispatch-action="showDispatchAction"
      :show-durations="showDurations"
      :emit-actions="emitActions"
      :tickets="tickets"
      :total-pages="totalPages"
      :can-respond="canRespond"
      :change-page="changePage"
      :collab-badge="collabBadge"
      :elapsed-for="elapsedFor"
      :emit-action="emitAction"
      :format-date="formatDate"
      :handle-empty-reset-date-filter="handleEmptyResetDateFilter"
      :has-started="hasStarted"
      :is-ticket-highlighted="isTicketHighlighted"
      :open-details-modal="openDetailsModal"
      :respond="respond"
      :start-early="startEarly"
      :target-days-for="targetDaysFor"
    />

    <CollabTicketDetailsModal
      :selected-ticket="selectedTicket"
      :action-loading="actionLoading"
      :assign-route="assignRoute"
      :effective-mode="effectiveMode"
      :emit-actions="emitActions"
      :show-dispatch-action="showDispatchAction"
      :show-durations="showDurations"
      :can-dispatch-collab-workers="canDispatchCollabWorkers"
      :can-respond="canRespond"
      :collab-badge="collabBadge"
      :download-attachment="downloadAttachment"
      :elapsed-for="elapsedFor"
      :emit-action="emitAction"
      :format-date="formatDate"
      :get-collab-units-with-workers="getCollabUnitsWithWorkers"
      :get-total-collab-workers="getTotalCollabWorkers"
      :get-worker-initials="getWorkerInitials"
      :go-to-dispatch-workers="goToDispatchWorkers"
      :open-job-order-document="openJobOrderDocument"
      :respond="respond"
      :start-early="startEarly"
      :target-days-for="targetDaysFor"
      @close="selectedTicket = null"
    />

    <!-- ═══ Document Viewer Modal ═══ -->
    <DocumentViewerModal
      :is-open="viewerModal.isOpen"
      :title="viewerModal.title"
      :file-name="viewerModal.fileName"
      :file-blob="viewerModal.fileBlob"
      :allow-regenerate="viewerModal.allowRegenerate"
      :is-regenerating="viewerModal.isRegenerating"
      @close="viewerModal.isOpen = false"
      @regenerate="handleRegenerateJobOrder"
    />

  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted, watch, nextTick } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { toast } from '@/utils/toast';
import { fetchTicket } from '@/api/tickets';
import { fetchAttachmentBlob, uploadTicketAttachments } from '@/api/attachments';
import { startJob } from '@/api/dispatch';
import { fetchCollabTickets, respondCollaboration, getTicketCollaborations } from '@/api/collaborations';
import { calculateWorkingHoursElapsed, parseDateLocal } from '@/utils/workCalendar';
import { getWorkerInitials } from '@/utils/ticketPersonnelHelper';
import {
  SCHEDULE_DATE_FILTER,
  countTicketsByScheduleDate,
  filterTicketsByScheduleDate,
} from '@/utils/scheduleDateFilter';
// fgmuDocxGenerator is dynamically imported inside click handlers to keep vendor-docx lazy
import DocumentViewerModal from '@/components/DocumentViewerModal.vue';
import CollabTicketsToolbar from './collab/CollabTicketsToolbar.vue';
import CollabTicketsList from './collab/CollabTicketsList.vue';
import CollabTicketDetailsModal from './collab/CollabTicketDetailsModal.vue';

const props = defineProps({
  unitCode: { type: String, required: true },
  mode: { type: String, default: 'approved' }, // approved | scheduled | active | all
  direction: { type: String, default: '' },
  assignRoute: { type: String, default: '' },
  showDispatchAction: { type: Boolean, default: true },
  // When embedded under a parent tabbed toolbar (director queue style),
  // hide this component's own toolbar and filter via the parent's search input.
  hideToolbar: { type: Boolean, default: false },
  // Standalone stage tabs rendered directly in the top toolbar row (beside Collab Requests)
  showStageTabs: { type: Boolean, default: false },
  searchText: { type: String, default: '' },
  // Urgency filter: 'all' | 'emergency' | 'standard'
  urgencyFilter: { type: String, default: 'all' },
  // Implementation date filter (scheduled mode): 'all' | 'this_week' | 'this_month'
  scheduleDateFilter: { type: String, default: SCHEDULE_DATE_FILTER.ALL },
  // When true, row clicks / Full Info buttons emit 'open-details' with the raw
  // ticket instead of opening this component's own modal — lets the parent
  // reuse its richer details modal so both tabs share one design.
  emitDetails: { type: Boolean, default: false },
  // When true (active mode), rows expose the In Progress action set
  // (Job Order, Extend, Materials, Complete) via 'collab-action' events
  // handled by the parent workspace. Extend / Materials / Complete
  // are requesting-unit only.
  emitActions: { type: Boolean, default: false },
});

const emit = defineEmits(['updated', 'open-details', 'collab-action', 'tickets-loaded', 'reset-date-filter']);

const route = useRoute();
const router = useRouter();

const resolveInitialStage = (tabQuery) => {
  if (tabQuery === 'dispatched' || tabQuery === 'scheduled') return 'scheduled';
  if (tabQuery === 'active') return 'active';
  return 'approved';
};

const currentStage = ref(props.showStageTabs ? resolveInitialStage(route?.query?.tab) : (props.mode || 'approved'));
const effectiveMode = computed(() => (props.showStageTabs ? currentStage.value : props.mode));

const stageCounts = ref({ approved: 0, scheduled: 0, active: 0 });

const switchStageTab = (stage) => {
  if (currentStage.value === stage) return;
  currentStage.value = stage;
  internalScheduleDateFilter.value = SCHEDULE_DATE_FILTER.ALL;
  currentPage.value = 1;
  if (router && route) {
    router.replace({
      query: {
        ...route.query,
        tab: stage === 'scheduled' ? 'dispatched' : stage
      }
    });
  }
  fetchTickets();
};

watch(() => route?.query?.tab, (newTab) => {
  if (props.showStageTabs && newTab) {
    const resolved = resolveInitialStage(newTab);
    if (currentStage.value !== resolved) {
      currentStage.value = resolved;
      internalScheduleDateFilter.value = SCHEDULE_DATE_FILTER.ALL;
      currentPage.value = 1;
      fetchTickets();
    }
  }
});

const fetchStageCounts = async () => {
  if (!props.showStageTabs) return;
  try {
    const [appRes, schedRes, actRes] = await Promise.all([
      fetchCollabTickets({ stage: 'approved', direction: 'incoming' }),
      fetchCollabTickets({ stage: 'scheduled', direction: 'all' }),
      fetchCollabTickets({ stage: 'active', direction: 'all' }),
    ]);
    stageCounts.value = {
      approved: (appRes.data?.data?.tickets || []).length,
      scheduled: (schedRes.data?.data?.tickets || []).length,
      active: (actRes.data?.data?.tickets || []).length,
    };
  } catch (err) {
    console.warn('Failed to fetch collab stage counts:', err);
  }
};

const emitAction = (action, ticket) => {
  emit('collab-action', { action, ticket });
};

const loading = ref(false);
const actionLoading = ref(false);
const tickets = ref([]);
const searchQuery = ref('');
const currentPage = ref(1);
const perPage = ref(15);
const selectedTicket = ref(null);

const resolvedDirection = computed(() => {
  if (props.direction) return props.direction;
  if (effectiveMode.value === 'approved') return 'incoming';
  if (effectiveMode.value === 'all') return 'incoming';
  return 'all';
});

const resolvedStage = computed(() => {
  if (effectiveMode.value === 'approved') return 'approved';
  if (effectiveMode.value === 'scheduled') return 'scheduled';
  if (effectiveMode.value === 'active') return 'active';
  return 'all';
});

const stageLabel = computed(() => {
  if (effectiveMode.value === 'approved') return 'Collab Requests (Awaiting Dispatch)';
  if (effectiveMode.value === 'scheduled') return 'Collab — Scheduled';
  if (effectiveMode.value === 'active') return 'Collab — Active';
  return 'Collab Tickets';
});

// Elapsed / Target durations are meaningful only once joint work has started,
// so they are shown exclusively on the Active collab tab (both requesting and
// receiving units share the ActiveTicketsWorkspace with mode="active").
const showDurations = computed(() => effectiveMode.value === 'active');

// Effective search: parent-owned input when embedded (hideToolbar),
// otherwise this component's own toolbar input.
const effectiveSearch = computed(() => (props.hideToolbar ? (props.searchText || '') : searchQuery.value));

// Urgency filter: parent-owned when embedded (hideToolbar),
// otherwise this component's internal state.
const internalUrgencyFilter = ref('all');
const effectiveUrgencyFilter = computed(() => (props.hideToolbar ? (props.urgencyFilter || 'all') : internalUrgencyFilter.value));

const setUrgencyFilter = (filter) => {
  internalUrgencyFilter.value = filter;
  currentPage.value = 1;
};

watch(() => props.urgencyFilter, () => {
  currentPage.value = 1;
});

// Schedule implementation date filter (used on scheduled/dispatched stage)
const internalScheduleDateFilter = ref(SCHEDULE_DATE_FILTER.ALL);
const effectiveScheduleDateFilter = computed(() => {
  if (effectiveMode.value !== 'scheduled') return SCHEDULE_DATE_FILTER.ALL;
  return props.hideToolbar
    ? (props.scheduleDateFilter || SCHEDULE_DATE_FILTER.ALL)
    : internalScheduleDateFilter.value;
});

const setScheduleDateFilter = (filter) => {
  internalScheduleDateFilter.value = filter;
  currentPage.value = 1;
};

const handleEmptyResetDateFilter = () => {
  if (props.hideToolbar) {
    emit('reset-date-filter');
    return;
  }
  setScheduleDateFilter(SCHEDULE_DATE_FILTER.ALL);
};

watch(() => props.scheduleDateFilter, () => {
  currentPage.value = 1;
});

const emergencyCount = computed(() => {
  return tickets.value.filter(t => !!t.is_emergency).length;
});

const baseFilteredTickets = computed(() => {
  let list = tickets.value;

  // Filter by urgency
  if (effectiveUrgencyFilter.value === 'emergency') {
    list = list.filter(t => !!t.is_emergency);
  } else if (effectiveUrgencyFilter.value === 'standard') {
    list = list.filter(t => !t.is_emergency);
  }

  if (effectiveSearch.value.trim()) {
    const q = effectiveSearch.value.toLowerCase().trim();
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
  return countTicketsByScheduleDate(baseFilteredTickets.value);
});

const filteredTickets = computed(() => {
  if (effectiveMode.value !== 'scheduled') {
    return baseFilteredTickets.value;
  }
  return filterTicketsByScheduleDate(baseFilteredTickets.value, effectiveScheduleDateFilter.value);
});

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

// Joint assignments backing a collab row (backend returns ta.* + worker info).
const collabAssignments = (ticket) =>
  Array.isArray(ticket?.assignments) ? ticket.assignments : [];

// Elapsed working duration from the earliest started joint assignment.
const hasStarted = (ticket) =>
  collabAssignments(ticket).some(a => a.dispatched_at || a.implementation_date || a.assigned_at);

const elapsedFor = (ticket) => {
  const assigns = collabAssignments(ticket);
  const started = assigns.find(a => a.dispatched_at) || assigns[0];
  if (!started) return 'Awaiting start';
  const startRaw = started.dispatched_at || started.implementation_date || started.assigned_at;
  if (!startRaw) return 'Awaiting start';
  try {
    const dur = calculateWorkingHoursElapsed(startRaw, new Date(), ticket?.overtime_hours || 0);
    return dur.formatted;
  } catch {
    return 'In Progress';
  }
};

// Target turnaround in working days (set by the requesting unit).
const targetDaysFor = (ticket) => {
  const assigns = collabAssignments(ticket);
  const days = Number(assigns[0]?.working_days);
  return days >= 1 ? days : 1;
};

const collabBadge = (t) => {
  switch (t.collaboration_status) {
    case 'pending': return { label: 'Awaiting Response', cls: 'bg-amber-50 text-amber-700 border-amber-200 animate-pulse' };
    case 'accepted': return { label: t.my_unit_dispatched ? 'Coordinated' : 'Accepted — Dispatch Now', cls: 'bg-emerald-50 text-emerald-700 border-emerald-200' };
    case 'completed': return { label: 'Unit Done', cls: 'bg-blue-50 text-blue-700 border-blue-200' };
    case 'declined': return { label: 'Declined', cls: 'bg-rose-50 text-rose-700 border-rose-200' };
    default: return { label: t.collaboration_status || 'Collab', cls: 'bg-slate-100 text-slate-700 border-slate-200' };
  }
};

const canRespond = (t) => !t.is_outgoing && t.collaboration_status === 'pending';

const fetchTickets = async () => {
  const start = Date.now();
  loading.value = true;
  try {
    const res = await fetchCollabTickets({ direction: resolvedDirection.value, stage: resolvedStage.value });
    const list = res.data?.data?.tickets || [];
    tickets.value = Array.isArray(list) ? list : [];
    emit('tickets-loaded', tickets.value);
    if (props.showStageTabs) {
      stageCounts.value[currentStage.value] = tickets.value.length;
      fetchStageCounts();
    }
  } catch (err) {
    console.error('Failed to load collab tickets:', err);
    toast.error('Failed to load collab tickets.');
  } finally {
    const elapsed = Date.now() - start;
    if (elapsed < 600) {
      await new Promise(r => setTimeout(r, 600 - elapsed));
    }
    loading.value = false;
  }
};

const handleManualRefresh = async () => {
  await fetchTickets();
  toast.success('Page refreshed');
};

const formatDate = (dateString) => {
  if (!dateString) return 'Not scheduled';
  try {
    const d = parseDateLocal(dateString);
    if (!d || isNaN(d.getTime())) return String(dateString);
    return d.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  } catch {
    return String(dateString);
  }
};

const getUnitFullName = (unitCode) => {
  const code = String(unitCode || '').toUpperCase().trim();
  if (code === 'LEAU') return 'Landscaping & Environmental Aesthetics Unit';
  if (code === 'SSU') return 'Security Services Unit';
  return 'Facilities & Grounds Management Unit';
};

const getUnitTheme = (unitCode) => {
  const code = String(unitCode || '').toUpperCase().trim();
  if (code === 'LEAU') {
    return {
      containerClass: 'bg-emerald-50/40 border-emerald-200/90',
      headerBorder: 'border-emerald-200/60',
      badgeClass: 'bg-emerald-100 text-emerald-900 border-emerald-300',
      avatarClass: 'bg-emerald-100 text-emerald-800 border-emerald-200',
      pillClass: 'bg-emerald-50 text-emerald-800 border-emerald-200',
      statusClass: 'bg-emerald-100/90 text-emerald-800 border-emerald-300',
    };
  }
  if (code === 'SSU') {
    return {
      containerClass: 'bg-indigo-50/40 border-indigo-200/90',
      headerBorder: 'border-indigo-200/60',
      badgeClass: 'bg-indigo-100 text-indigo-900 border-indigo-300',
      avatarClass: 'bg-indigo-100 text-indigo-800 border-indigo-200',
      pillClass: 'bg-indigo-50 text-indigo-800 border-indigo-200',
      statusClass: 'bg-indigo-100/90 text-indigo-800 border-indigo-300',
    };
  }
  return {
    containerClass: 'bg-amber-50/40 border-amber-200/90',
    headerBorder: 'border-amber-200/60',
    badgeClass: 'bg-amber-100 text-amber-900 border-amber-300',
    avatarClass: 'bg-amber-100 text-amber-800 border-amber-200',
    pillClass: 'bg-amber-50 text-amber-800 border-amber-200',
    statusClass: 'bg-amber-100/90 text-amber-800 border-amber-300',
  };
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
  selectedTicket.value = null;
  const targetRoute = props.assignRoute || `/admin/${props.unitCode.toLowerCase()}/assign-workers`;
  router.push(`${targetRoute}?ticket=${tId}&collab=1`);
};

// Document Viewer state
const activeJobOrderTicket = ref(null);
const viewerModal = reactive({
  isOpen: false,
  title: '',
  fileName: '',
  fileBlob: null,
  allowRegenerate: false,
  isRegenerating: false,
});

const openJobOrderDocument = async (ticket) => {
  if (!ticket) return;
  activeJobOrderTicket.value = ticket;
  try {
    const ticketId = ticket.id;
    const unit = props.unitCode?.toUpperCase() || ticket.unit_code || 'SSU';
    viewerModal.title = `${unit} Job Order (Job Request Form) - #${ticketId}`;
    viewerModal.fileName = `${unit}_Job_Order_#${ticketId}.docx`;
    viewerModal.fileBlob = null;
    viewerModal.allowRegenerate = true;
    viewerModal.isRegenerating = false;
    viewerModal.isOpen = true;

    let freshTicket = ticket;
    try {
      const res = await fetchTicket(ticketId);
      const raw = res.data?.data?.ticket || res.data?.data;
      if (raw) {
        freshTicket = { ...ticket, ...raw };
      }
    } catch (e) {
      console.warn('Using in-memory ticket data for docx generation:', e);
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
  viewerModal.fileBlob = null;

  try {
    toast.info('Re-injecting ticket data and generating new Job Order document...');
    const ticket = activeJobOrderTicket.value;
    const ticketId = ticket.id;
    const unit = props.unitCode?.toUpperCase() || ticket.unit_code || 'SSU';

    let freshTicket = ticket;
    try {
      const res = await fetchTicket(ticketId);
      const raw = res.data?.data?.ticket || res.data?.data;
      if (raw) {
        freshTicket = { ...ticket, ...raw };
      }
    } catch (fetchErr) {
      console.warn('Could not fetch single ticket:', fetchErr);
    }

    const ticketData = {
      ...freshTicket,
      unit_code: unit,
      unit: unit,
      ticketRef: freshTicket.ticket_number || freshTicket.reference_number || `${unit}-TIC-${ticketId}`,
      regenerated_at: new Date().toISOString()
    };

    const { generateFgmuJobRequestFormDocxBlob } = await import('@/utils/fgmuDocxGenerator');
    const docxBlob = await generateFgmuJobRequestFormDocxBlob(ticketData, freshTicket.feedback);

    try {
      const formData = new FormData();
      formData.append('attachments[]', docxBlob, `${unit}_Job_Order_#${ticketId}.docx`);
      await uploadTicketAttachments(ticketId, formData, {
        headers: { 'Content-Type': undefined }
      });
      const refreshRes = await fetchTicket(ticketId);
      const refreshRaw = refreshRes.data?.data?.ticket || refreshRes.data?.data;
      if (refreshRaw) {
        freshTicket = { ...ticket, ...refreshRaw };
        if (selectedTicket.value && selectedTicket.value.id === ticketId) {
          selectedTicket.value = { ...selectedTicket.value, ...refreshRaw };
        }
      }
    } catch (attachErr) {
      console.warn('Could not save regenerated attachment:', attachErr);
    }

    viewerModal.fileBlob = docxBlob;
    toast.success('New Job Order document successfully re-generated with updated data!');
  } catch (err) {
    console.error('Failed to regenerate Job Order document:', err);
    toast.error('Failed to re-generate document: ' + (err.message || 'Error'));
  } finally {
    viewerModal.isRegenerating = false;
  }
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

const openDetailsModal = async (ticket) => {
  if (props.emitDetails) {
    emit('open-details', ticket);
    return;
  }
  selectedTicket.value = { ...ticket };

  try {
    const [ticketRes, collabRes] = await Promise.allSettled([
      fetchTicket(ticket.id),
      getTicketCollaborations(ticket.id),
    ]);

    let fresh = { ...ticket };

    if (ticketRes.status === 'fulfilled') {
      const raw = ticketRes.value.data?.data?.ticket || ticketRes.value.data?.data;
      if (raw) {
        const requesterName = raw.requester 
          || raw.requestedBy
          || raw.requested_by
          || raw.details?.requesting_personnel
          || raw.details?.end_user
          || (raw.user ? `${raw.user.first_name || ''} ${raw.user.last_name || ''}`.trim() : '')
          || (raw.first_name || raw.last_name ? `${raw.first_name || ''} ${raw.last_name || ''}`.trim() : '')
          || fresh.requester
          || 'End User';

        fresh = {
          ...fresh,
          ...raw,
          title: raw.title || fresh.title,
          service: raw.service || raw.service_type || fresh.service || 'General Service',
          service_type: raw.service_type || raw.service || fresh.service_type || 'General Service',
          requester: requesterName,
          requestedBy: requesterName,
          email: raw.email || raw.user?.email || fresh.email || '',
          contact_number: raw.contact_number || raw.requester_contact || raw.details?.contact_number || raw.details?.contact_no || raw.user?.contact_number || fresh.contact_number || 'N/A',
          location: raw.location || raw.college_building || raw.details?.college_building || fresh.location || 'Campus Facility',
          college_building: raw.details?.college_building || raw.college_building || raw.location || fresh.college_building || 'Campus Facility',
          office_room: raw.details?.office_room || raw.office_room || fresh.office_room || 'N/A',
          source_of_fund: raw.details?.source_of_fund || raw.source_of_fund || fresh.source_of_fund || null,
          job_description: raw.description || raw.job_description || fresh.job_description || fresh.description || '',
          attachments: raw.attachments || fresh.attachments || [],
          implementation_date: raw.assignment?.implementation_date || raw.implementation_date || fresh.implementation_date || null,
          working_days: raw.assignment?.working_days || raw.working_days || raw.project_working_days || fresh.working_days || null,
          feedback: raw.feedback || fresh.feedback || null,
          details: raw.details || fresh.details || null,
        };
      }
    }

    if (collabRes.status === 'fulfilled') {
      const payload = collabRes.value.data?.data;
      if (payload) {
        const rawList = Array.isArray(payload) ? payload : (payload.collaborations || payload.data || []);
        if (Array.isArray(rawList) && rawList.length > 0) {
          fresh.collaborations = rawList;
        }
        if (Array.isArray(payload.assignments) && payload.assignments.length > 0) {
          fresh.collab_assignments = payload.assignments;
          fresh.assignments = payload.assignments;
        }
      }
    }

    const myCode = String(props.unitCode || '').toUpperCase();
    const reqCode = String(fresh.requesting_unit_code || fresh.unit_code || '').toUpperCase();
    fresh.is_requesting_unit = fresh.is_requesting_unit ?? (reqCode ? reqCode === myCode : !fresh.is_outgoing);

    if (selectedTicket.value && String(selectedTicket.value.id) === String(ticket.id)) {
      selectedTicket.value = fresh;
    }
  } catch (err) {
    console.error('Failed to load full ticket details for modal:', err);
  }
};

const respond = async (ticket, action) => {
  if (!ticket.collaboration_id) return;
  actionLoading.value = true;
  try {
    await respondCollaboration(ticket.collaboration_id, { action });
    toast.success(action === 'accepted' ? 'Collaboration accepted! Dispatch your workers.' : 'Collaboration declined.');
    await fetchTickets();
    if (selectedTicket.value && String(selectedTicket.value.id) === String(ticket.id)) {
      const fresh = tickets.value.find(t => String(t.id) === String(ticket.id));
      selectedTicket.value = fresh || null;
    }
    emit('updated');
  } catch (err) {
    toast.error(err.response?.data?.message || 'Failed to update collaboration.');
  } finally {
    actionLoading.value = false;
  }
};

const startEarly = async (ticket) => {
  if (!ticket.is_requesting_unit) {
    toast.error('Only the requesting unit may start a collaboration ticket early.');
    return;
  }
  actionLoading.value = true;
  try {
    await startJob({ ticket_id: ticket.id });
    toast.success(`Joint ticket #${ticket.id} started early!`);
    await fetchTickets();
    selectedTicket.value = null;
    emit('updated');
  } catch (err) {
    toast.error(err.response?.data?.message || 'Failed to start ticket early.');
  } finally {
    actionLoading.value = false;
  }
};

watch(() => [props.mode, props.direction, props.unitCode], () => {
  currentPage.value = 1;
  fetchTickets();
});

// Parent-owned search (embedded mode): reset to first page as the user types.
watch(() => props.searchText, () => {
  currentPage.value = 1;
});

const isTicketHighlighted = (ticket) => {
  const target = route?.query?.ticket || route?.query?.ticketId || route?.query?.highlight;
  if (!target || !ticket) return false;
  const targetStr = String(target).toLowerCase().trim().replace(/^#/, '');
  const idStr = String(ticket.id || '').toLowerCase().trim().replace(/^#/, '');
  const ticketIdStr = String(ticket.ticket_id || ticket.ticketId || '').toLowerCase().trim().replace(/^#/, '');
  return targetStr === idStr || targetStr === ticketIdStr;
};

const checkRouteQueryTicket = async () => {
  const targetId = route?.query?.ticket || route?.query?.ticketId || route?.query?.highlight;
  if (!targetId || tickets.value.length === 0) return;
  const targetStr = String(targetId).toLowerCase().trim().replace(/^#/, '');
  const match = tickets.value.find(t => {
    const idStr = String(t.id || '').toLowerCase().trim().replace(/^#/, '');
    const ticketIdStr = String(t.ticket_id || t.ticketId || '').toLowerCase().trim().replace(/^#/, '');
    return idStr === targetStr || ticketIdStr === targetStr;
  });

  if (match) {
    if (searchQuery.value) searchQuery.value = '';
    if (props.hideToolbar && props.scheduleDateFilter !== SCHEDULE_DATE_FILTER.ALL) {
      emit('reset-date-filter');
    } else if (internalScheduleDateFilter.value !== SCHEDULE_DATE_FILTER.ALL) {
      internalScheduleDateFilter.value = SCHEDULE_DATE_FILTER.ALL;
    }
    await nextTick();
    const idx = filteredTickets.value.findIndex(t => String(t.id) === String(match.id));
    if (idx !== -1) {
      currentPage.value = Math.floor(idx / perPage.value) + 1;
    }
    await nextTick();
    const el = document.getElementById('collab-ticket-' + match.id) || document.getElementById('mob-collab-ticket-' + match.id);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    openDetailsModal(match);
  }
};

watch(() => [route?.query?.ticket, route?.query?.ticketId, route?.query?.highlight, route?.query?._t], () => {
  checkRouteQueryTicket();
});

onMounted(async () => {
  await fetchTickets();
  if (props.showStageTabs) {
    fetchStageCounts();
  }
  await checkRouteQueryTicket();
});

defineExpose({ refresh: fetchTickets });
</script>

<style scoped>
.custom-scrollbar::-webkit-scrollbar { width: 6px; }
.custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
.custom-scrollbar::-webkit-scrollbar-thumb { background: #E2E8F0; border-radius: 10px; }
</style>
