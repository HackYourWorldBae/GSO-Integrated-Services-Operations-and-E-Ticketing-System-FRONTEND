<template>
  <div class="space-y-6 pb-12 px-3 sm:px-6 lg:px-8 py-4 sm:py-6 w-full max-w-[1750px] mx-auto min-h-screen">
    
    <!-- Borrowing fallback: this ticket uses inventory dispatch, not workers -->
    <div
      v-if="isBorrowingSelected"
      class="p-4 sm:p-5 rounded-2xl bg-amber-50 border border-amber-300 text-amber-900 text-xs sm:text-sm font-semibold flex flex-col sm:flex-row sm:items-center justify-between gap-3"
    >
      <p>
        Ticket #{{ selectedTicket?.id }} is a borrowing request. It is dispatched by assigning inventory,
        not workers. Switch to inventory mode to continue.
      </p>
      <button
        type="button"
        @click="switchToInventoryMode"
        class="px-4 py-2.5 min-h-[44px] rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-black shrink-0 cursor-pointer active:scale-95 w-full sm:w-auto"
      >
        Switch to Assign Inventory
      </button>
    </div>

    <template v-if="selectedTicket">
      <DispatchScheduleCard
        :selected-ticket="selectedTicket"
        :is-borrowing-selected="isBorrowingSelected"
        :is-receiving-collab-dispatch="isReceivingCollabDispatch"
        :requesting-unit-code="requestingUnitCode"
        :receiving-schedule-date="receivingScheduleDate"
        :receiving-working-days="receivingWorkingDays"
        :formatted-date-display="formattedDateDisplay"
        :working-days="workingDays"
        :clear-selected-ticket="clearSelectedTicket"
        :handle-working-days-blur="handleWorkingDaysBlur"
        :handle-working-days-input="handleWorkingDaysInput"
        :open-collaboration-modal="openCollaborationModal"
        :open-date-picker="openDatePicker"
        :open-ticket-scope-modal="openTicketScopeModal"
        :set-working-days="setWorkingDays"
        @update:working-days="workingDays = $event"
      />
      <DispatchMaterialsEditor
        :assessment-labor-only="assessmentLaborOnly"
        :assessment-materials="assessmentMaterials"
        :available-assessment-materials="availableAssessmentMaterials"
        :is-receiving-collab-dispatch="isReceivingCollabDispatch"
        :is-saving-assessment="isSavingAssessment"
        :total-assessment-cost="totalAssessmentCost"
        :valid-assessment-materials-count="validAssessmentMaterialsCount"
        :add-assessment-material-row="addAssessmentMaterialRow"
        :remove-assessment-material-row="removeAssessmentMaterialRow"
        :save-initial-assessment-directly="saveInitialAssessmentDirectly"
        @update:assessment-labor-only="assessmentLaborOnly = $event"
      />
    </template>


    <!-- ═══ 2B. Empty Target State (When No Ticket Selected) ═══ -->
    <div
      v-else
      class="p-5 sm:p-8 md:p-12 rounded-2xl sm:rounded-3xl border-2 border-dashed border-slate-200 bg-white text-center flex flex-col items-center justify-center space-y-4 shadow-xs"
    >
      <div
        :class="[
          'w-14 h-14 sm:w-16 sm:h-16 rounded-2xl flex items-center justify-center border shadow-xs',
          unitCode.toUpperCase() === 'LEAU' ? 'bg-amber-50 text-amber-600 border-amber-100' : 'bg-emerald-50 text-emerald-600 border-emerald-100'
        ]"
      >
        <svg xmlns="http://www.w3.org/2000/svg" class="h-7 w-7 sm:h-8 sm:w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
        </svg>
      </div>

      <div class="max-w-md">
        <h3 class="text-lg sm:text-xl font-black text-slate-900 tracking-tight">No Assignment Target Selected</h3>
        <p class="text-xs sm:text-sm text-slate-500 mt-1">
          <template v-if="unitCode.toUpperCase() === 'SSU'">
            Pick an incoming collaboration request from other units to schedule and dispatch security personnel.
          </template>
          <template v-else>
            Pick an approved service request from the queue to start scheduling personnel, setting implementation dates, and dispatching work orders.
          </template>
        </p>
      </div>

      <div class="flex items-center gap-3 pt-2 w-full sm:w-auto justify-center">
        <router-link
          :to="unitCode.toUpperCase() === 'SSU' ? '/admin/ssu/collab-tickets?tab=approved' : `/admin/${unitCode.toLowerCase()}/approved-tickets`"
          :class="[
            'w-full sm:w-auto px-5 py-3 min-h-[44px] rounded-xl text-white text-xs font-black transition-all shadow-xs active:scale-95 cursor-pointer inline-flex items-center justify-center gap-2 touch-manipulation text-center',
            unitCode.toUpperCase() === 'LEAU' ? 'bg-amber-600 hover:bg-amber-700' : (unitCode.toUpperCase() === 'SSU' ? 'bg-indigo-600 hover:bg-indigo-700' : 'bg-emerald-600 hover:bg-emerald-700')
          ]"
        >
          <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
          </svg>
          <span v-if="unitCode.toUpperCase() === 'SSU'" class="truncate">Select Collab Request ({{ dispatchQueue.length }})</span>
          <span v-else class="truncate">Select from Approved Queue ({{ dispatchQueue.length }})</span>
        </router-link>
      </div>

      <!-- Quick select cards for Tickets Awaiting Dispatch -->
      <div v-if="dispatchQueue.length > 0" class="w-full max-w-3xl mt-4 pt-4 border-t border-slate-100 text-left">
        <p data-tour="dispatch-queue-select" class="text-xs font-black uppercase tracking-wider text-slate-400 mb-2.5">
          <template v-if="unitCode.toUpperCase() === 'SSU'">
            Or pick directly from incoming collaboration requests awaiting dispatch:
          </template>
          <template v-else>
            Or pick directly from approved tickets awaiting dispatch:
          </template>
        </p>
        <div class="space-y-2.5">
          <button
            v-for="ticket in dispatchQueue"
            :key="ticket.id"
            type="button"
            @click="selectTicket(ticket)"
            :class="[
              'w-full p-3 sm:p-3.5 rounded-2xl border border-slate-200 bg-white transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-left cursor-pointer group shadow-2xs touch-manipulation',
              unitCode.toUpperCase() === 'SSU'
                ? 'hover:border-indigo-400 hover:bg-indigo-50/40'
                : unitCode.toUpperCase() === 'LEAU'
                  ? 'hover:border-amber-400 hover:bg-amber-50/40'
                  : 'hover:border-emerald-400 hover:bg-emerald-50/40'
            ]"
          >
            <div class="min-w-0 flex-1 w-full">
              <div class="flex items-center gap-2 mb-1 flex-wrap">
                <span class="text-sm sm:text-base font-black text-slate-900 bg-slate-100 border border-slate-300 px-2.5 py-0.5 rounded-lg shadow-2xs tabular-nums">
                  #{{ ticket.id }}
                </span>
                <span v-if="ticket.requesting_unit_code || ticket.unit_code" class="text-[10px] font-bold text-slate-500 uppercase">
                  From {{ ticket.requesting_unit_code || ticket.unit_code }}
                </span>
                <span v-if="ticket.is_emergency" class="px-2 py-0.5 rounded-full bg-rose-100 text-rose-700 text-[10px] font-black uppercase">
                  Urgent
                </span>
              </div>
              <p class="text-xs sm:text-sm font-black text-slate-900 group-hover:text-slate-800 truncate">
                {{ ticket.title || ticket.service || ticket.type || 'Service Request' }}
              </p>
              <p class="text-[11px] text-slate-500 truncate mt-0.5">
                {{ ticket.location }} • Requester: {{ ticket.requester }}
              </p>
            </div>
            <div
              :class="[
                'shrink-0 self-end sm:self-auto flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-white text-xs font-bold transition-colors',
                unitCode.toUpperCase() === 'SSU'
                  ? 'bg-indigo-600 group-hover:bg-indigo-700'
                  : unitCode.toUpperCase() === 'LEAU'
                    ? 'bg-amber-600 group-hover:bg-amber-700'
                    : 'bg-emerald-600 group-hover:bg-emerald-700'
              ]"
            >
              <span>Assign</span>
              <svg class="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7" />
              </svg>
            </div>
          </button>
        </div>
      </div>
    </div>

    <!-- ═══ 3. Current Assignments Panel (Shown when personnel are assigned to the target) ═══ -->
    <div
      v-if="selectedTicket && !isBorrowingSelected && currentAssignments.length > 0"
      class="p-4 sm:p-5 md:p-6 rounded-2xl sm:rounded-3xl bg-slate-900 text-white shadow-lg border border-slate-800 space-y-4 animate-scale-up"
    >
      <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-white/10">
        <div class="flex items-center gap-2.5">
          <span class="w-2.5 h-6 bg-emerald-500 rounded-full"></span>
          <div>
            <h3 class="text-base sm:text-lg font-black text-white leading-tight">
              Assigned Workforce for #{{ selectedTicket.id }}
            </h3>
            <p class="text-xs text-slate-400">
              Review assigned staff below before finalizing order dispatch.
            </p>
          </div>
        </div>

        <div class="flex flex-col sm:flex-row sm:items-center gap-2.5 sm:gap-3 w-full sm:w-auto">
          <span class="px-3 py-1.5 rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 text-xs font-black text-center sm:text-left">
            {{ currentAssignments.length }} Assigned
          </span>

          <!-- Confirm & Dispatch All Button -->
          <button
            data-tour="dispatch-btn-confirm"
            type="button"
            @click="dispatchAll"
            :disabled="isDispatching"
            class="inline-flex items-center justify-center gap-2 px-5 py-2.5 min-h-[44px] w-full sm:w-auto rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-black transition-all shadow-md active:scale-95 cursor-pointer disabled:opacity-50 touch-manipulation"
          >
            <svg
              v-if="isDispatching"
              class="animate-spin h-4 w-4 text-slate-950"
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
            >
              <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
              <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z"></path>
            </svg>
            <svg v-else xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M5 13l4 4L19 7" />
            </svg>
            <span>{{ isDispatching ? 'Dispatching...' : 'Confirm & Dispatch Work Order' }}</span>
          </button>
        </div>
      </div>

      <!-- Assigned Workers Grid -->
      <div class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-3">
        <div
          v-for="assign in currentAssignments"
          :key="assign.workerId"
          class="p-3.5 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-between gap-3"
        >
          <div class="flex items-center gap-3 min-w-0">
            <div class="w-9 h-9 rounded-xl bg-emerald-500/20 border border-emerald-400/30 text-emerald-300 flex items-center justify-center font-black text-xs shrink-0">
              {{ getInitials(assign.workerName) }}
            </div>
            <div class="min-w-0">
              <h5 class="text-xs font-black text-white truncate">{{ assign.workerName }}</h5>
              <span class="text-[10px] text-slate-400 block truncate">{{ assign.specialty || assign.profession || 'Personnel' }}</span>
            </div>
          </div>

          <button
            type="button"
            @click="removeAssignment(assign)"
            class="p-2 min-h-[38px] min-w-[38px] flex items-center justify-center rounded-lg bg-rose-500/20 hover:bg-rose-500/40 text-rose-300 hover:text-white transition-colors cursor-pointer shrink-0 touch-manipulation"
            title="Remove from assignment"
          >
            <svg class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" /></svg>
          </button>
        </div>
      </div>
    </div>


    <DispatchRosterPanel
      :is-borrowing-selected="isBorrowingSelected"
      :selected-ticket="selectedTicket"
      :tickets="tickets"
      :loading-tickets="loadingTickets"
      :unit-code="unitCode"
      :store="store"
      :filtered-personnel="filteredPersonnel"
      :service-matched-workers-count="serviceMatchedWorkersCount"
      :auto-filter-by-service="autoFilterByService"
      :personnel-category-filter="personnelCategoryFilter"
      :personnel-search="personnelSearch"
      :assign-worker-to-ticket="assignWorkerToTicket"
      :get-initials="getInitials"
      :is-service-matching-category="isServiceMatchingCategory"
      :is-worker-assigned="isWorkerAssigned"
      :refresh-data="refreshData"
      :remove-assignment="removeAssignment"
      @update:personnel-search="personnelSearch = $event"
      @update:auto-filter-by-service="autoFilterByService = $event"
      @update:personnel-category-filter="personnelCategoryFilter = $event"
    />

    <DispatchTicketDetailsModal
      :show-scope-modal="showScopeModal"
      :selected-ticket="selectedTicket"
      :unit-code="unitCode"
      :is-borrowing-service="isBorrowingService"
      :download-attachment="downloadAttachment"
      :open-collaboration-modal="openCollaborationModal"
      @close="showScopeModal = false"
    />

    <!-- Cross-Unit Collaboration Modal -->
    <CrossUnitCollaborationModal
      :is-open="isCollaborationModalOpen"
      :ticket="selectedTicket"
      :hide-joint-tab="false"
      @close="isCollaborationModalOpen = false"
      @updated="handleCollaborationUpdated"
    />

  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted, watch, nextTick } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { fetchTicket, fetchDispatchQueue as fetchDispatchQueueApi, saveTicketMaterials } from '@/api/tickets';
import { assignWorker } from '@/api/dispatch';
import { fetchAttachmentBlob } from '@/api/attachments';
import { toast } from '@/utils/toast';
import flatpickr from 'flatpickr';
import 'flatpickr/dist/flatpickr.css';
import 'flatpickr/dist/themes/dark.css';
import { ALL_MATERIAL_NAMES, getDefaultUnit } from '@/constants/materials';
import { useOperationsHubStore } from '@/stores/operationsHub';
import { isBorrowingService } from '@/utils/borrowing';
import CrossUnitCollaborationModal from '@/components/dispatch/CrossUnitCollaborationModal.vue';
import DispatchScheduleCard from './assign/DispatchScheduleCard.vue';
import DispatchMaterialsEditor from './assign/DispatchMaterialsEditor.vue';
import DispatchRosterPanel from './assign/DispatchRosterPanel.vue';
import DispatchTicketDetailsModal from './assign/DispatchTicketDetailsModal.vue';

const operationsHubStore = useOperationsHubStore();

const isCollaborationModalOpen = ref(false);
const openCollaborationModal = () => {
  if (!selectedTicket.value) {
    toast.info('Please select a ticket first to manage collaborations.');
    return;
  }
  isCollaborationModalOpen.value = true;
};
const handleCollaborationUpdated = async () => {
  if (selectedTicket.value?.id) {
    try {
      const res = await fetchTicket(selectedTicket.value.id);
      const t = res.data?.data?.ticket;
      if (t) {
        selectedTicket.value = {
          ...selectedTicket.value,
          ...t,
        };
      }
    } catch (err) {
      console.error('Failed to reload ticket after collaboration update:', err);
    }
  }
  await fetchDispatchQueue();
};

const props = defineProps({
  unitCode: {
    type: String,
    required: true
  },
  unitTitle: {
    type: String,
    default: ''
  },
  store: {
    type: Object,
    required: true
  }
});

const emit = defineEmits(['switch-to-borrowing']);

const route = useRoute();
const router = useRouter();

// Borrowing requests are dispatched via inventory assignment, not workers.
// If a borrowing ticket lands here, surface a switch notice instead of the worker workflow.
const isBorrowingSelected = computed(() => {
  if (!selectedTicket.value) return false;
  return isBorrowingService(selectedTicket.value);
});

const switchToInventoryMode = () => {
  if (!selectedTicket.value) return;
  emit('switch-to-borrowing', selectedTicket.value);
  // Force the parent unified dispatcher to re-resolve this ticket as borrowing.
  router.replace({
    path: route.path,
    query: { ...route.query, ticket: selectedTicket.value.id, mode: 'borrowing', _t: Date.now() },
  });
  // Fallback: full reload guarantees the borrowing workspace mounts.
  setTimeout(() => {
    if (isBorrowingSelected.value) window.location.reload();
  }, 600);
};

const loadingTickets = ref(false);
const isDispatching = ref(false);
const dispatchQueue = ref([]);
const selectedTicket = ref(null);
const currentAssignments = ref([]);

// Receiving-end collab dispatch: the selected ticket belongs to another unit,
// so implementation date / working days / material assessment stay with the
// requesting unit — this unit only assigns its own personnel.
const UNIT_ID_MAP = { FGMU: 1, LEAU: 2, SSU: 3 };
const UNIT_CODE_MAP = { 1: 'FGMU', 2: 'LEAU', 3: 'SSU' };
const myUnitId = computed(() => UNIT_ID_MAP[String(props.unitCode || '').toUpperCase()] ?? null);

const isReceivingCollabDispatch = computed(() => {
  const ticketUnit = selectedTicket.value?.unit_id;
  if (ticketUnit === null || ticketUnit === undefined || myUnitId.value === null) return false;
  return Number(ticketUnit) !== myUnitId.value;
});

const requestingUnitCode = computed(() => {
  const ticketUnit = selectedTicket.value?.unit_id;
  return UNIT_CODE_MAP[Number(ticketUnit)] || String(props.unitCode || '').toUpperCase();
});

// Read-only joint schedule for the receiving unit (set by the requesting unit).
const receivingScheduleDate = computed(() => {
  const t = selectedTicket.value;
  if (!t) return null;
  const raw = t.implementation_date || 
              t.implementationDate || 
              t.project_target_date ||
              t.assignment?.implementation_date ||
              t.assignments?.find(a => a.implementation_date)?.implementation_date ||
              t.other_unit_assignments?.find(a => a.implementation_date)?.implementation_date;
  if (!raw) return null;
  const s = String(raw).slice(0, 10);
  const m = s.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!m) return s;
  const d = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
  if (isNaN(d.getTime())) return s;
  const monthShort = d.toLocaleDateString('en-US', { month: 'short' });
  const weekday = d.toLocaleDateString('en-US', { weekday: 'long' });
  return `${monthShort} ${d.getDate()}, ${d.getFullYear()}, ${weekday}`;
});

const receivingWorkingDays = computed(() => {
  const t = selectedTicket.value;
  if (!t) return null;
  const raw = t.working_days || 
              t.workingDays || 
              t.project_working_days ||
              t.assignment?.working_days ||
              t.assignments?.find(a => a.working_days)?.working_days ||
              t.other_unit_assignments?.find(a => a.working_days)?.working_days;
  const n = Number(raw);
  return n >= 1 && n <= 31 ? n : null;
});

// Schedule form state
const todayIsoDate = new Date().toISOString().split('T')[0];
const implementationDate = ref(todayIsoDate);
const workingDays = ref(5);
const isEmergency = ref(false);
const pauseCurrentTask = ref(false);
const taskNotes = ref('');

// Initial Material Assessment State
const activeUnit = computed(() => {
  return selectedTicket.value?.service_unit || selectedTicket.value?.unit_code || props.unitCode || 'FGMU';
});

const availableAssessmentMaterials = computed(() => {
  const list = operationsHubStore.materialNamesByUnit(activeUnit.value);
  return list && list.length > 0 ? list : ALL_MATERIAL_NAMES;
});

const assessmentLaborOnly = ref(false);
const assessmentMaterials = ref([
  { material_name: '', quantity: 1, unit_measurement: 'pcs', unit_price: 0 },
]);
const isSavingAssessment = ref(false);

const addAssessmentMaterialRow = () => {
  assessmentMaterials.value.push({
    material_name: '',
    quantity: 1,
    unit_measurement: 'pcs',
    unit_price: 0,
  });
};

const removeAssessmentMaterialRow = (idx) => {
  if (assessmentMaterials.value.length > 1) {
    assessmentMaterials.value.splice(idx, 1);
  }
};

// Watch for material name changes to auto-set unit and default price
watch(() => assessmentMaterials.value, (newMaterials) => {
  newMaterials.forEach(item => {
    if (item.material_name) {
      if (!item.unit_measurement || item.unit_measurement === 'pcs') {
        const defaultUnit = operationsHubStore.getDefaultUnit(item.material_name, activeUnit.value) || getDefaultUnit(item.material_name);
        if (defaultUnit) {
          item.unit_measurement = defaultUnit;
        }
      }
      if (!item.unit_price || Number(item.unit_price) === 0) {
        const defPrice = operationsHubStore.getDefaultPrice(item.material_name, activeUnit.value);
        if (defPrice > 0) {
          item.unit_price = defPrice;
        }
      }
    }
  });
}, { deep: true });

const totalAssessmentCost = computed(() => {
  if (assessmentLaborOnly.value) return 0;
  return assessmentMaterials.value.reduce((sum, item) => {
    const qty = parseFloat(item.quantity) || 0;
    const price = parseFloat(item.unit_price) || 0;
    return sum + (qty * price);
  }, 0);
});

const validAssessmentMaterialsCount = computed(() => {
  if (assessmentLaborOnly.value) return 0;
  return assessmentMaterials.value.filter(m => m.material_name && m.material_name.trim() !== '').length;
});

const saveInitialAssessmentDirectly = async () => {
  if (!selectedTicket.value) return;

  let payloadMaterials = [];
  if (!assessmentLaborOnly.value) {
    payloadMaterials = assessmentMaterials.value
      .filter(m => m.material_name && m.material_name.trim() !== '')
      .map(m => ({
        material_name: m.material_name.trim(),
        quantity: Math.max(0.01, parseFloat(m.quantity) || 1),
        unit_measurement: m.unit_measurement || 'pcs',
        unit_price: Math.max(0, parseFloat(m.unit_price) || 0),
        total_price: (Math.max(0.01, parseFloat(m.quantity) || 1)) * (Math.max(0, parseFloat(m.unit_price) || 0)),
      }));

    if (payloadMaterials.length === 0 && !assessmentLaborOnly.value) {
      toast.warning('Please enter at least one material item or check "Labor only service".');
      return;
    }
  }

  isSavingAssessment.value = true;
  try {
    const payload = {
      is_labor_only: assessmentLaborOnly.value ? 1 : 0,
      stage: 'assessment',
      materials: payloadMaterials,
    };
    await saveTicketMaterials(selectedTicket.value.id, payload);
    toast.success(`Initial material assessment saved for #${selectedTicket.value.id}!`);
    selectedTicket.value.is_labor_only = assessmentLaborOnly.value ? 1 : 0;
    selectedTicket.value.materials = payloadMaterials;
  } catch (err) {
    console.error('Failed to save assessment:', err);
    toast.error('Failed to save initial material assessment.');
  } finally {
    isSavingAssessment.value = false;
  }
};

// Flatpickr ref and instance
const datePickerInput = ref(null);
const changeButtonRef = ref(null);
let fpInstance = null;
let isScrollListening = false;
let scrollContainer = null;
let scrollRafId = null;
let isRepositioning = false;

const updatePickerPosition = () => {
  if (!fpInstance || !fpInstance.isOpen) return;
  const targetEl = changeButtonRef.value || datePickerInput.value;
  if (!targetEl) return;

  const rect = targetEl.getBoundingClientRect();
  // Close picker if Change button scrolls completely outside the visible viewport area
  if (rect.bottom < 60 || rect.top > window.innerHeight) {
    fpInstance.close();
    return;
  }

  fpInstance.positionCalendar(targetEl);
};

const handleScroll = () => {
  if (!fpInstance || !fpInstance.isOpen) return;
  if (isRepositioning) return;
  isRepositioning = true;
  scrollRafId = requestAnimationFrame(() => {
    isRepositioning = false;
    updatePickerPosition();
  });
};

const attachScrollListeners = () => {
  if (isScrollListening) return;
  isScrollListening = true;

  window.addEventListener('scroll', handleScroll, { capture: true, passive: true });
  window.addEventListener('resize', handleScroll, { passive: true });

  scrollContainer = datePickerInput.value?.closest('main') || datePickerInput.value?.closest('.overflow-y-auto');
  if (scrollContainer) {
    scrollContainer.addEventListener('scroll', handleScroll, { passive: true });
  }
};

const detachScrollListeners = () => {
  if (!isScrollListening) return;
  isScrollListening = false;

  if (scrollRafId) {
    cancelAnimationFrame(scrollRafId);
    scrollRafId = null;
  }
  isRepositioning = false;

  window.removeEventListener('scroll', handleScroll, { capture: true });
  window.removeEventListener('resize', handleScroll);

  if (scrollContainer) {
    scrollContainer.removeEventListener('scroll', handleScroll);
    scrollContainer = null;
  }
};

// User-preferred date format: "month name (abbrevated), day, year, weekday name"
// e.g. "Sep 11, 2026, Friday"
const formattedDateDisplay = computed(() => {
  if (!implementationDate.value) return 'Select Implementation Date';
  let d;
  if (implementationDate.value instanceof Date) {
    d = implementationDate.value;
  } else if (typeof implementationDate.value === 'string') {
    const parts = implementationDate.value.split('-');
    if (parts.length === 3) {
      d = new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]));
    } else {
      d = new Date(implementationDate.value);
    }
  } else {
    d = new Date(implementationDate.value);
  }

  if (isNaN(d.getTime())) return String(implementationDate.value);

  const monthShort = d.toLocaleDateString('en-US', { month: 'short' });
  const day = d.getDate();
  const year = d.getFullYear();
  const weekday = d.toLocaleDateString('en-US', { weekday: 'long' });

  return `${monthShort} ${day}, ${year}, ${weekday}`;
});

const initDatePicker = () => {
  if (!datePickerInput.value) return;
  if (fpInstance) {
    detachScrollListeners();
    fpInstance.destroy();
  }
  const targetEl = changeButtonRef.value || datePickerInput.value;
  fpInstance = flatpickr(datePickerInput.value, {
    minDate: 'today',
    dateFormat: 'Y-m-d',
    defaultDate: implementationDate.value || todayIsoDate,
    position: 'auto right',
    positionElement: targetEl,
    disableMobile: true,
    onChange: (selectedDates, dateStr) => {
      if (dateStr) {
        implementationDate.value = dateStr;
      }
    },
    onOpen: () => {
      attachScrollListeners();
      nextTick(() => {
        updatePickerPosition();
      });
    },
    onClose: () => {
      detachScrollListeners();
    },
  });
};

const openDatePicker = () => {
  const targetEl = changeButtonRef.value || datePickerInput.value;
  if (fpInstance) {
    fpInstance.open(undefined, targetEl);
  } else {
    initDatePicker();
    fpInstance?.open(undefined, targetEl);
  }
  nextTick(() => {
    updatePickerPosition();
  });
};

watch(selectedTicket, async (ticket) => {
  if (ticket) {
    await nextTick();
    initDatePicker();
  } else {
    detachScrollListeners();
    if (fpInstance) {
      fpInstance.destroy();
      fpInstance = null;
    }
  }
});

watch(implementationDate, (newVal) => {
  if (fpInstance && newVal) {
    fpInstance.setDate(newVal, false);
  }
});

onUnmounted(() => {
  detachScrollListeners();
  if (fpInstance) {
    fpInstance.destroy();
    fpInstance = null;
  }
});

// Personnel filter state
const personnelSearch = ref('');
const personnelCategoryFilter = ref('all');
const autoFilterByService = ref(true);

const targetService = computed(() => {
  return selectedTicket.value?.service || selectedTicket.value?.type || selectedTicket.value?.service_type || '';
});

const isServiceMatchingCategory = (cat, serviceName) => {
  if (!cat || !serviceName) return false;
  const sNorm = String(serviceName).trim().toLowerCase();
  
  // 1. Check supported_services / services list
  const list = Array.isArray(cat.services)
    ? cat.services
    : Array.isArray(cat.supported_services)
      ? cat.supported_services
      : [];
  if (list.some(s => s && String(s).trim().toLowerCase() === sNorm)) {
    return true;
  }

  // 2. Keyword heuristic fallback
  const cNorm = String(cat.name || '').trim().toLowerCase();
  if (!cNorm) return false;
  if (sNorm.includes(cNorm) || cNorm.includes(sNorm)) return true;

  if (cNorm.includes('plumb') && sNorm.includes('plumb')) return true;
  if (cNorm.includes('electr') && sNorm.includes('electr')) return true;
  if (cNorm.includes('carpent') && sNorm.includes('carpent')) return true;
  if (cNorm.includes('weld') && sNorm.includes('weld')) return true;
  if (cNorm.includes('paint') && sNorm.includes('paint')) return true;
  if ((cNorm.includes('aircon') || cNorm.includes('hvac') || cNorm.includes('refrigeration')) && (sNorm.includes('mechanical') || sNorm.includes('aircon'))) return true;
  if (cNorm.includes('mason') && (sNorm.includes('mason') || sNorm.includes('concrete'))) return true;
  if ((cNorm.includes('landscape') || cNorm.includes('garden')) && (sNorm.includes('plant') || sNorm.includes('landscape'))) return true;
  if (cNorm.includes('janitor') && (sNorm.includes('clean') || sNorm.includes('disinfection'))) return true;
  if (cNorm.includes('disinfection') && sNorm.includes('disinfection')) return true;
  if (cNorm.includes('grass') && (sNorm.includes('mow') || sNorm.includes('weed') || sNorm.includes('prun'))) return true;
  if ((cNorm.includes('garbage') || cNorm.includes('hauler') || cNorm.includes('hauling')) && (sNorm.includes('haul') || sNorm.includes('stage'))) return true;

  return false;
};

const matchedCategories = computed(() => {
  if (!selectedTicket.value || !targetService.value) return [];
  const cats = props.store?.categories || [];
  return cats.filter(cat => isServiceMatchingCategory(cat, targetService.value));
});

const doesWorkerMatchService = (worker, serviceName) => {
  if (!worker || !serviceName) return false;
  const wSpec = String(worker.specialty || worker.role || '').toLowerCase();
  if (!wSpec) return false;

  const matched = matchedCategories.value;
  if (matched.some(cat => wSpec.includes(cat.name.toLowerCase()) || cat.name.toLowerCase().includes(wSpec))) {
    return true;
  }

  const cats = props.store?.categories || [];
  const workerCategory = cats.find(c => c.name.toLowerCase() === wSpec);
  if (workerCategory && isServiceMatchingCategory(workerCategory, serviceName)) {
    return true;
  }

  return false;
};

const serviceMatchedWorkersCount = computed(() => {
  if (!selectedTicket.value || !targetService.value) return 0;
  const allWorkers = props.store?.personnel || [];
  return allWorkers.filter(w => doesWorkerMatchService(w, targetService.value)).length;
});

// Modals
const showScopeModal = ref(false);

const getInitials = (name) => {
  if (!name) return '??';
  return name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase();
};

const isWorkerAssigned = (workerId) => {
  return currentAssignments.value.some(a => a.workerId === workerId);
};

const filteredPersonnel = computed(() => {
  let list = props.store?.personnel || [];

  // Auto-filter by service specialty if ticket is active and autoFilter is enabled
  if (
    selectedTicket.value &&
    autoFilterByService.value &&
    targetService.value &&
    matchedCategories.value.length > 0 &&
    serviceMatchedWorkersCount.value > 0
  ) {
    list = list.filter(w => doesWorkerMatchService(w, targetService.value));
  } else if (personnelCategoryFilter.value !== 'all') {
    list = list.filter(w => w.specialty === personnelCategoryFilter.value);
  }

  if (personnelSearch.value.trim()) {
    const q = personnelSearch.value.toLowerCase().trim();
    list = list.filter(w =>
      w.name.toLowerCase().includes(q) ||
      (w.specialty && w.specialty.toLowerCase().includes(q))
    );
  }

  return list;
});

const setWorkingDays = (val) => {
  const n = parseInt(val, 10);
  if (isNaN(n) || n < 1) {
    workingDays.value = 1;
  } else if (n > 31) {
    workingDays.value = 31;
    toast.warning('Working days cannot exceed 31 days.');
  } else {
    workingDays.value = n;
  }
};

const handleWorkingDaysInput = (e) => {
  const raw = e.target.value;
  if (raw === '') return;
  const parsed = parseInt(raw, 10);
  if (isNaN(parsed)) {
    workingDays.value = 1;
    e.target.value = 1;
    return;
  }
  if (parsed > 31) {
    workingDays.value = 31;
    e.target.value = 31;
    toast.warning('Working days duration is strictly limited to a maximum of 31 days.');
  } else if (parsed < 1) {
    workingDays.value = 1;
    e.target.value = 1;
  } else {
    workingDays.value = parsed;
  }
};

const handleWorkingDaysBlur = () => {
  if (!workingDays.value || workingDays.value < 1) {
    workingDays.value = 1;
  } else if (workingDays.value > 31) {
    workingDays.value = 31;
  }
};

watch(workingDays, (newVal) => {
  if (newVal === '' || newVal === null || newVal === undefined) return;
  const n = Number(newVal);
  if (n > 31) {
    workingDays.value = 31;
  } else if (n < 1) {
    workingDays.value = 1;
  }
});

const selectTicket = (ticket) => {
  selectedTicket.value = ticket;
  if (isBorrowingService(ticket)) {
    emit('switch-to-borrowing', ticket);
    return;
  }
  currentAssignments.value = [];
  autoFilterByService.value = true;
  personnelCategoryFilter.value = 'all';
  isEmergency.value = !!ticket.is_emergency;

  // Initialize Material Assessment from Ticket
  if (ticket.is_labor_only) {
    assessmentLaborOnly.value = true;
    assessmentMaterials.value = [
      { material_name: '', quantity: 1, unit_measurement: 'pcs', unit_price: 0 },
    ];
  } else if (Array.isArray(ticket.materials) && ticket.materials.length > 0) {
    assessmentLaborOnly.value = false;
    assessmentMaterials.value = ticket.materials.map(m => ({
      material_name: m.material_name || m.name || '',
      quantity: parseFloat(m.quantity) || 1,
      unit_measurement: m.unit_measurement || m.unit || 'pcs',
      unit_price: parseFloat(m.unit_price || m.price) || 0,
    }));
  } else {
    assessmentLaborOnly.value = false;
    assessmentMaterials.value = [
      { material_name: '', quantity: 1, unit_measurement: 'pcs', unit_price: 0 },
    ];
  }

  const foundDate = ticket.implementation_date || 
                    ticket.implementationDate || 
                    ticket.project_target_date ||
                    ticket.assignment?.implementation_date ||
                    ticket.assignments?.find(a => a.implementation_date)?.implementation_date ||
                    ticket.other_unit_assignments?.find(a => a.implementation_date)?.implementation_date;
  if (foundDate) {
    const s = String(foundDate).slice(0, 10);
    if (/^\d{4}-\d{2}-\d{2}$/.test(s)) {
      implementationDate.value = s;
    }
  }

  const foundDays = ticket.working_days || 
                    ticket.workingDays || 
                    ticket.project_working_days ||
                    ticket.assignment?.working_days ||
                    ticket.assignments?.find(a => a.working_days)?.working_days ||
                    ticket.other_unit_assignments?.find(a => a.working_days)?.working_days;
  if (foundDays) {
    const d = Number(foundDays);
    if (!isNaN(d) && d >= 1) {
      workingDays.value = Math.min(31, Math.max(1, d));
    }
  }
};

const clearSelectedTicket = () => {
  selectedTicket.value = null;
  currentAssignments.value = [];
  autoFilterByService.value = true;
  personnelCategoryFilter.value = 'all';
  assessmentLaborOnly.value = false;
  assessmentMaterials.value = [
    { material_name: '', quantity: 1, unit_measurement: 'pcs', unit_price: 0 },
  ];
  router.replace({ query: {} });
};

const assignWorkerToTicket = (worker) => {
  if (!selectedTicket.value) {
    toast.error('Please select an approved ticket first.');
    return;
  }
  // Receiving-end collab dispatches inherit the requesting unit's schedule.
  if (!isReceivingCollabDispatch.value) {
    if (!implementationDate.value) {
      toast.error('Please select an implementation date.');
      return;
    }
    const days = Number(workingDays.value);
    if (!days || days < 1 || days > 31) {
      toast.error('Please specify target working days between 1 and 31 days.');
      return;
    }
  }

  if (isWorkerAssigned(worker.id)) {
    toast.info(`${worker.name} is already assigned to this ticket.`);
    return;
  }

  currentAssignments.value.push({
    workerId: worker.id,
    workerName: worker.name,
    specialty: worker.specialty || worker.role
  });

  toast.success(`${worker.name} assigned to #${selectedTicket.value.id}`);
};

const removeAssignment = (assign) => {
  currentAssignments.value = currentAssignments.value.filter(a => a.workerId !== assign.workerId);
  toast.info(`Removed ${assign.workerName} from ticket assignment.`);
};

const dispatchAll = async () => {
  if (!selectedTicket.value) return;
  if (currentAssignments.value.length === 0) {
    toast.error('Please assign at least one worker before dispatching.');
    return;
  }

  // Receiving-end collab dispatches inherit the requesting unit's joint
  // schedule and material setup — only personnel are assigned here.
  const receiving = isReceivingCollabDispatch.value;
  const ticketDate = selectedTicket.value.implementationDate || selectedTicket.value.implementation_date || implementationDate.value || null;
  const ticketDays = Number(selectedTicket.value.working_days || selectedTicket.value.workingDays || workingDays.value);

  let days = ticketDays;
  if (!receiving) {
    if (!implementationDate.value) {
      toast.error('Please specify an implementation date.');
      return;
    }
    days = Number(workingDays.value);
    if (!days || days < 1 || days > 31) {
      toast.error('Please specify valid working days between 1 and 31 days.');
      return;
    }
  }

  isDispatching.value = true;
  try {
    const payloadMaterials = (!receiving && !assessmentLaborOnly.value)
      ? assessmentMaterials.value
          .filter(m => m.material_name && m.material_name.trim() !== '')
          .map(m => ({
            material_name: m.material_name.trim(),
            quantity: Math.max(0.01, parseFloat(m.quantity) || 1),
            unit_measurement: m.unit_measurement || 'pcs',
            unit_price: Math.max(0, parseFloat(m.unit_price) || 0),
            total_price: (Math.max(0.01, parseFloat(m.quantity) || 1)) * (Math.max(0, parseFloat(m.unit_price) || 0)),
          }))
      : [];

    for (let i = 0; i < currentAssignments.value.length; i++) {
      const assign = currentAssignments.value[i];
      const payload = {
        ticket_id: selectedTicket.value.id,
        personnel_id: assign.workerId,
        task_notes: taskNotes.value.trim() || selectedTicket.value.service || selectedTicket.value.type || 'Maintenance Task',
        is_emergency: isEmergency.value ? 1 : 0,
        pause_current: isEmergency.value ? 1 : (pauseCurrentTask.value ? 1 : 0),
        extension_days: Math.min(31, Math.max(1, days)),
      };
      if (receiving) {
        // Inherit the joint schedule when the requesting unit already set one.
        if (ticketDate) payload.implementation_date = String(ticketDate).slice(0, 10);
        if (ticketDays >= 1 && ticketDays <= 31) payload.working_days = ticketDays;
      } else {
        payload.implementation_date = implementationDate.value;
        payload.working_days = Math.min(31, Math.max(1, days));
        payload.is_labor_only = assessmentLaborOnly.value ? 1 : 0;
        payload.materials = (i === 0) ? payloadMaterials : [];
      }
      await assignWorker(payload);
    }

    // Auto-generate official Job Order document and attach to ticket with latest assignment details (FGMU only)
    try {
      if (props.unitCode?.toUpperCase() === 'FGMU') {
        const ticketRes = await fetchTicket(selectedTicket.value.id);
        const freshTicket = ticketRes.data?.data?.ticket || ticketRes.data?.data;
        if (freshTicket) {
          const { attachFgmuJobRequestForm } = await import('@/utils/fgmuDocxGenerator');
          await attachFgmuJobRequestForm(freshTicket);
        }
      }
    } catch (genErr) {
      console.warn('Could not auto-attach job order at dispatch:', genErr);
    }

    const dispatchedTicketId = selectedTicket.value?.id;
    const isTodayOrEmergency = isEmergency.value || (implementationDate.value <= (new Date().toISOString().split('T')[0]));
    toast.success(`Workers successfully dispatched for #${dispatchedTicketId}!`);
    await fetchDispatchQueue();
    clearSelectedTicket();
    if (isTodayOrEmergency) {
      if (props.unitCode?.toUpperCase() === 'SSU') {
        router.push('/admin/ssu/collab-tickets?tab=active');
      } else {
        router.push({ path: `/admin/${props.unitCode.toLowerCase()}/active-tickets`, query: { highlight: dispatchedTicketId } });
      }
    } else {
      if (props.unitCode?.toUpperCase() === 'SSU') {
        router.push('/admin/ssu/collab-tickets?tab=dispatched');
      } else {
        router.push({ path: `/admin/${props.unitCode.toLowerCase()}/dispatched`, query: { highlight: dispatchedTicketId } });
      }
    }
  } catch (error) {
    console.error('Dispatch assignment failed:', error);
    toast.error('Failed to dispatch workers. Please verify network connection.');
  } finally {
    isDispatching.value = false;
  }
};

const openTicketScopeModal = () => {
  showScopeModal.value = true;
};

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

const fetchDispatchQueue = async () => {
  loadingTickets.value = true;
  try {
    let rawData = [];
    if (props.unitCode?.toUpperCase() === 'SSU') {
      const { fetchCollabTickets } = await import('@/api/collaborations');
      const collabRes = await fetchCollabTickets({ direction: 'incoming', stage: 'approved' });
      rawData = collabRes.data?.data?.tickets || [];
    } else {
      const res = await fetchDispatchQueueApi(props.unitCode);
      rawData = res.data?.data?.tickets || res.data?.data || [];
    }
    if (Array.isArray(rawData)) {
      dispatchQueue.value = rawData
        .filter(t => !isBorrowingService(t))
        .map(t => {
        const firstAssignWithDate = (t.assignments || t.other_unit_assignments || []).find(a => a.implementation_date || a.working_days);
        const resolvedImplDate = t.implementation_date || t.implementationDate || t.project_target_date || firstAssignWithDate?.implementation_date || null;
        const resolvedWorkingDays = t.working_days || t.workingDays || t.project_working_days || firstAssignWithDate?.working_days || null;

        return {
          id: t.id,
          unit_id: t.unit_id ?? null,
          unit_code: t.unit_code ?? t.requesting_unit_code ?? null,
          requesting_unit_code: t.requesting_unit_code || t.unit_code || null,
          collaboration_id: t.collaboration_id || null,
          title: t.title || t.project_title || t.service_type || 'Service Request',
          service: t.service_type || t.service,
          type: t.title || t.project_title || t.service_type || t.type || 'Service Request',
          location: t.location || t.college_building || 'Campus Facility',
          college_building: t.details?.college_building || t.college_building || t.location,
          office_room: t.details?.office_room || t.office_room,
          source_of_fund: t.details?.source_of_fund || 'N/A',
          contact_number: t.contact_number || t.requester_contact || t.details?.contact_number || t.details?.contact_no || t.user?.contact_number || 'N/A',
          requester: t.details?.requesting_personnel || t.requester || (t.user ? `${t.user.first_name} ${t.user.last_name}` : 'End User'),
          status: t.status,
          is_emergency: !!(t.is_emergency || t.urgency === 'High' || t.urgency === 'Emergency'),
          job_description: t.description || t.job_description || t.scope_of_work || '',
          scope_of_work: t.scope_of_work || t.reason || '',
          attachments: t.attachments || [],
          submitted_at: t.submitted_at || t.created_at,
          submittedAt: new Date(t.submitted_at || t.created_at || Date.now()).toLocaleDateString('en-US', {
            month: 'short', day: 'numeric', year: 'numeric'
          }),
          implementationDate: resolvedImplDate ? String(resolvedImplDate).slice(0, 10) : new Date().toISOString().split('T')[0],
          implementation_date: resolvedImplDate ? String(resolvedImplDate).slice(0, 10) : null,
          working_days: resolvedWorkingDays ? Number(resolvedWorkingDays) : null,
          workingDays: resolvedWorkingDays ? Number(resolvedWorkingDays) : null,
          assignments: t.assignments || [],
          other_unit_assignments: t.other_unit_assignments || [],
        };
      });

      // If route query ticket is provided, auto-select it
      checkRouteQueryTicket();
    }
  } catch (err) {
    console.error(`Failed to fetch ${props.unitCode} dispatch queue:`, err);
  } finally {
    loadingTickets.value = false;
  }
};

const checkRouteQueryTicket = async () => {
  const ticketParam = route.query.ticket || route.query.ticketId || route.query.highlight;
  if (!ticketParam) return;

  const targetStr = String(ticketParam).toLowerCase().trim().replace(/^#/, '');

  const found = dispatchQueue.value.find(t => 
    String(t.id || '').toLowerCase().trim().replace(/^#/, '') === targetStr ||
    String(t.ticketId || '').toLowerCase().trim().replace(/^#/, '') === targetStr
  );
  if (found) {
    if (isBorrowingService(found)) {
      selectedTicket.value = found;
      emit('switch-to-borrowing', found);
      return;
    }
    selectTicket(found);
  } else {
    // If not found in queue, fetch individual ticket directly
    try {
      const cleanParam = String(ticketParam).trim().replace(/^#/, '');
      const res = await fetchTicket(cleanParam);
      const t = res.data?.data?.ticket;
      if (t) {
        if (isBorrowingService(t)) {
          selectedTicket.value = t;
          emit('switch-to-borrowing', t);
          return;
        }
        const firstAssignWithDate = (t.assignments || []).find(a => a.implementation_date || a.working_days);
        const resolvedImplDate = t.implementation_date || t.assignment?.implementation_date || t.project_target_date || firstAssignWithDate?.implementation_date || null;
        const resolvedWorkingDays = t.working_days || t.project_working_days || t.assignment?.working_days || firstAssignWithDate?.working_days || null;

        selectTicket({
          id: t.id,
          unit_id: t.unit_id ?? null,
          unit_code: t.unit_code ?? null,
          title: t.title,
          service: t.service_type,
          type: t.title || t.project_title || t.service_type || t.type,
          location: t.location,
          college_building: t.details?.college_building || t.location,
          office_room: t.office_room || t.details?.office_room,
          source_of_fund: t.details?.source_of_fund || 'N/A',
          contact_number: t.details?.contact_number || 'N/A',
          requester: t.details?.requesting_personnel || (t.user ? `${t.user.first_name} ${t.user.last_name}` : 'End User'),
          job_description: t.description,
          attachments: t.attachments || [],
          is_emergency: !!(t.is_emergency || t.urgency === 'High' || t.urgency === 'Emergency'),
          submittedAt: new Date(t.submitted_at || t.created_at).toLocaleDateString('en-US', {
            month: 'short', day: 'numeric', year: 'numeric'
          }),
          working_days: resolvedWorkingDays ? Number(resolvedWorkingDays) : null,
          workingDays: resolvedWorkingDays ? Number(resolvedWorkingDays) : null,
          implementationDate: resolvedImplDate ? String(resolvedImplDate).slice(0, 10) : new Date().toISOString().split('T')[0],
          implementation_date: resolvedImplDate ? String(resolvedImplDate).slice(0, 10) : null,
          assignments: t.assignments || [],
        });
      }
    } catch (err) {
      console.error('Failed to load query ticket:', err);
    }
  }
};

watch(() => [route.query.ticket, route.query.ticketId, route.query.highlight, route.query._t], ([newTicket, newTicketId, newHighlight]) => {
  if (newTicket || newTicketId || newHighlight) {
    checkRouteQueryTicket();
  }
});

const refreshData = async () => {
  const start = Date.now();
  loadingTickets.value = true;
  try {
    if (props.store?.fetchPersonnel) {
      await props.store.fetchPersonnel();
    }
    await fetchDispatchQueue();
  } finally {
    const elapsed = Date.now() - start;
    if (elapsed < 600) {
      await new Promise(r => setTimeout(r, 600 - elapsed));
    }
    loadingTickets.value = false;
    toast.success('Page refreshed');
  }
};

onMounted(async () => {
  operationsHubStore.initOperationsHub();
  if (props.store?.fetchPersonnel) {
    await props.store.fetchPersonnel();
  }
  if (props.store?.fetchCategories) {
    await props.store.fetchCategories();
  }
  await fetchDispatchQueue();
});
</script>

<style scoped>
.custom-scrollbar::-webkit-scrollbar { width: 6px; }
.custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
.custom-scrollbar::-webkit-scrollbar-thumb { background: #E2E8F0; border-radius: 10px; }
@keyframes scale-up { from { opacity: 0; transform: scale(0.97) translateY(6px); } to { opacity: 1; transform: scale(1) translateY(0); } }
.animate-scale-up { animation: scale-up 0.2s cubic-bezier(0.16, 1, 0.3, 1) forwards; }

/* Custom High-Contrast Dark & Emerald Flatpickr Styling */
:deep(.flatpickr-calendar) {
  background: #0f172a !important;
  border: 1px solid #334155 !important;
  border-radius: 1.25rem !important;
  box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.7), 0 0 0 1px rgba(255, 255, 255, 0.05) !important;
  padding: 0.75rem !important;
  font-family: inherit !important;
  z-index: 99999 !important;
  width: 320px !important;
}

:deep(.flatpickr-calendar.arrowTop:before),
:deep(.flatpickr-calendar.arrowTop:after) {
  border-bottom-color: #0f172a !important;
}

:deep(.flatpickr-calendar.arrowBottom:before),
:deep(.flatpickr-calendar.arrowBottom:after) {
  border-top-color: #0f172a !important;
}

:deep(.flatpickr-months) {
  padding-bottom: 0.5rem !important;
  border-bottom: 1px solid #1e293b !important;
}

:deep(.flatpickr-months .flatpickr-month) {
  color: #ffffff !important;
  fill: #ffffff !important;
  height: 38px !important;
}

:deep(.flatpickr-current-month) {
  font-size: 1rem !important;
  font-weight: 800 !important;
  padding-top: 0.25rem !important;
}

:deep(.flatpickr-current-month .cur-month) {
  font-weight: 800 !important;
  color: #f8fafc !important;
}

:deep(.flatpickr-current-month input.cur-year) {
  font-weight: 800 !important;
  color: #34d399 !important;
}

:deep(.flatpickr-months .flatpickr-prev-month),
:deep(.flatpickr-months .flatpickr-next-month) {
  fill: #10b981 !important;
  color: #10b981 !important;
  padding: 0.5rem !important;
  border-radius: 0.5rem !important;
  transition: all 0.15s ease !important;
}

:deep(.flatpickr-months .flatpickr-prev-month:hover),
:deep(.flatpickr-months .flatpickr-next-month:hover) {
  background: #1e293b !important;
}

:deep(.flatpickr-months .flatpickr-prev-month svg),
:deep(.flatpickr-months .flatpickr-next-month svg) {
  fill: #34d399 !important;
}

:deep(.flatpickr-weekdays) {
  height: 32px !important;
  margin-top: 0.25rem !important;
}

:deep(span.flatpickr-weekday) {
  color: #94a3b8 !important;
  font-weight: 800 !important;
  font-size: 0.75rem !important;
  text-transform: uppercase !important;
}

:deep(.flatpickr-day) {
  border-radius: 0.625rem !important;
  color: #f1f5f9 !important;
  font-weight: 600 !important;
  font-size: 0.875rem !important;
  height: 38px !important;
  line-height: 38px !important;
  transition: all 0.15s ease !important;
  border: 1px solid transparent !important;
}

:deep(.flatpickr-day:hover) {
  background: #1e293b !important;
  color: #34d399 !important;
  border-color: #334155 !important;
}

:deep(.flatpickr-day.today) {
  border-color: #10b981 !important;
  color: #34d399 !important;
  font-weight: 800 !important;
}

:deep(.flatpickr-day.selected),
:deep(.flatpickr-day.selected:hover) {
  background: #059669 !important;
  border-color: #10b981 !important;
  color: #ffffff !important;
  font-weight: 900 !important;
  box-shadow: 0 4px 6px -1px rgba(16, 185, 129, 0.4) !important;
}

:deep(.flatpickr-day.flatpickr-disabled),
:deep(.flatpickr-day.flatpickr-disabled:hover) {
  color: #475569 !important;
  cursor: not-allowed !important;
  background: transparent !important;
}
</style>
