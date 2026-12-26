<template>
  <article
    :id="ticket.ticketId"
    data-tour="user-ticket-card"
    :class="[
      'group relative bg-white border rounded-2xl transition-all duration-200 overflow-hidden',
      highlightedTicket === ticket.ticketId
        ? 'border-emerald-500 ring-4 ring-emerald-500/15 shadow-md'
        : 'border-slate-200/90 hover:border-slate-300 hover:shadow-md'
    ]"
  >
    <!-- Subtle left status accent -->
    <div class="absolute left-0 inset-y-0 w-1 rounded-l-2xl" :class="getStatusAccent(ticket.status)" aria-hidden="true"></div>

    <div class="pl-5 pr-5 py-4 sm:py-5">
      <div class="flex flex-col md:flex-row md:items-start gap-4">

        <!-- Main content -->
        <div class="flex-1 min-w-0">
          <!-- Meta row: ID · Unit · optional updated pill | single status badge -->
          <div class="flex flex-wrap items-center justify-between gap-2">
            <div class="flex flex-wrap items-center gap-1.5 min-w-0">
              <span class="font-mono text-xs font-medium text-slate-500">#{{ ticket.ticketId }}</span>
              <span class="text-slate-300" aria-hidden="true">·</span>
              <span class="text-xs font-semibold text-slate-600">{{ ticket.unit }}</span>
              <span
                v-if="ticket.is_recategorized"
                class="ml-1 inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium bg-sky-50 text-sky-700 border border-sky-200/80"
                title="Service type was updated by staff"
              >
                Service updated
              </span>
            </div>

            <span
              v-if="ticket.is_approval_delayed"
              class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border bg-amber-50 text-amber-800 border-amber-200/90 shrink-0"
            >
              <span class="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse" aria-hidden="true"></span>
              {{ friendlyStatus }}
            </span>
            <span
              v-else
              :class="[
                'inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border shrink-0',
                getStatusBadge(ticket.status)
              ]"
            >
              <span class="w-1.5 h-1.5 rounded-full" :class="getStatusDot(ticket.status)" aria-hidden="true"></span>
              {{ friendlyStatus }}
            </span>
          </div>

          <!-- Service Title -->
          <h3
            class="mt-1.5 text-base sm:text-[17px] font-bold text-slate-900 leading-snug tracking-tight"
            :title="ticket.service || ticket.service_type || 'Service Request'"
          >
            {{ ticket.service || ticket.service_type || 'Service Request' }}
          </h3>

          <!-- Single Clean Inline Date / Schedule Line -->
          <div class="mt-2 flex flex-wrap items-center gap-x-3.5 gap-y-1 text-[13px] text-slate-500">
            <span>
              {{ isIncidentTicket(ticket) ? 'Reported' : 'Requested' }}
              <span class="font-medium text-slate-700">{{ ticket.date }}</span>
            </span>

            <span v-if="!isUnscheduledTicket(ticket) && ticket.implementationDate" class="inline-flex items-center gap-1">
              <span class="text-slate-300 hidden sm:inline" aria-hidden="true">·</span>
              <span>
                Scheduled
                <span class="font-medium text-emerald-700">{{ ticket.implementationDate }}</span>
              </span>
            </span>

            <span v-if="!isUnscheduledTicket(ticket) && (ticket.effective_target_date || ticket.target_completion_date)" class="inline-flex items-center gap-1">
              <span class="text-slate-300 hidden sm:inline" aria-hidden="true">·</span>
              <span>
                Target
                <span class="font-medium text-slate-700">{{ formatDate(ticket.effective_target_date || ticket.target_completion_date) }}</span>
                <span v-if="ticket.extension_days > 0" class="ml-1 text-amber-700 font-medium">(+{{ ticket.extension_days }}d)</span>
              </span>
            </span>
            <span v-else-if="!isUnscheduledTicket(ticket) && ticket.workingDays" class="inline-flex items-center gap-1">
              <span class="text-slate-300 hidden sm:inline" aria-hidden="true">·</span>
              <span>Est. {{ ticket.workingDays }} day{{ ticket.workingDays > 1 ? 's' : '' }}</span>
            </span>
          </div>

          <!-- Unified Clean Progress Bar -->
          <div
            v-if="showProgressBar"
            class="mt-3 flex items-center gap-3 max-w-md"
          >
            <div class="flex-1 h-1.5 bg-slate-100 rounded-full overflow-hidden">
              <div
                class="h-full rounded-full transition-all duration-500"
                :class="getStepFill(ticket.status)"
                :style="{ width: `${progressPercent}%` }"
              ></div>
            </div>
            <span class="text-xs font-medium text-slate-600 shrink-0 tabular-nums whitespace-nowrap">
              <template v-if="currentStepLabel">{{ currentStepLabel }} · </template>{{ ticket.currentStep }}/{{ steps.length }}
            </span>
          </div>

          <!-- Focused Primary Action / Status Strip (1-2 lines max) -->
          <div
            v-if="borrowingAction === 'overdue_return'"
            class="mt-3 flex items-start gap-2.5 px-3.5 py-2.5 bg-rose-50 border border-rose-200 rounded-xl text-[13px] text-rose-900"
          >
            <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4 text-rose-600 shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <p class="leading-snug">
              <strong class="font-semibold">Overdue</strong> — Return item(s) to the {{ ticket.unit || 'GSO' }} office<span v-if="ticket.borrowing?.expected_return_date"> (due {{ formatDate(ticket.borrowing.expected_return_date) }})</span>.
            </p>
          </div>

          <div
            v-else-if="borrowingAction === 'ready_for_pickup'"
            class="mt-3 flex items-start gap-2.5 px-3.5 py-2.5 bg-emerald-50 border border-emerald-200 rounded-xl text-[13px] text-emerald-900"
          >
            <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7" />
            </svg>
            <p class="leading-snug">
              <strong class="font-semibold">Ready for pickup</strong> at the {{ ticket.unit || 'GSO' }} office<span v-if="ticket.borrowing?.date_needed"> ({{ formatDate(ticket.borrowing.date_needed) }})</span>.
            </p>
          </div>

          <div
            v-else-if="isFeedbackEligible(ticket)"
            class="mt-3 flex items-start gap-2.5 px-3.5 py-2.5 bg-amber-50 border border-amber-200 rounded-xl text-[13px] text-amber-950"
          >
            <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4 text-amber-600 shrink-0 mt-0.5" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
              <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
            </svg>
            <p class="leading-snug">
              Work is complete — rate this service to close your ticket.
            </p>
          </div>

          <div
            v-else-if="ticket.declineReason && (ticket.status === 'cancelled' || String(ticket.statusLabel || '').toLowerCase().includes('cancel'))"
            class="mt-3 px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-[13px] text-slate-700 leading-snug"
          >
            <strong class="font-semibold text-slate-800">Cancelled:</strong> {{ ticket.declineReason }}
          </div>

          <div
            v-else-if="(ticket.status === 'declined' || ticket.status === 'rejected') && ticket.declineReason"
            class="mt-3 px-3.5 py-2.5 bg-rose-50 border border-rose-200 rounded-xl text-[13px] text-rose-900 leading-snug"
          >
            <strong class="font-semibold">Declined:</strong> {{ ticket.declineReason }}
          </div>

          <div
            v-else-if="ticket.is_approval_delayed"
            class="mt-3 flex items-start gap-2.5 px-3.5 py-2.5 bg-amber-50 border border-amber-200 rounded-xl text-[13px] text-amber-950"
          >
            <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4 text-amber-600 shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <p class="leading-snug">
              <strong class="font-semibold">On hold:</strong> {{ ticket.approval_delay_reason || 'Waiting for materials or review' }}.
            </p>
          </div>

          <!-- Lightweight Inline Secondary Notes -->
          <div
            v-if="(!isUnscheduledTicket(ticket) && ticket.is_extended && ticket.extension_days > 0) || ticket.is_recategorized"
            class="mt-2.5 space-y-1"
          >
            <p
              v-if="!isUnscheduledTicket(ticket) && ticket.is_extended && ticket.extension_days > 0"
              class="text-xs text-amber-800 leading-snug"
            >
              Timeline extended by +{{ ticket.extension_days }} day{{ ticket.extension_days > 1 ? 's' : '' }}<span v-if="ticket.extension_reason"> — {{ ticket.extension_reason }}</span>
            </p>
            <p
              v-if="ticket.is_recategorized"
              class="text-xs text-sky-800 leading-snug"
            >
              Updated from <span class="line-through text-slate-500">{{ ticket.original_service_type || 'previous service' }}</span> to <span class="font-medium">{{ ticket.service }}</span>
            </p>
          </div>

          <!-- Compact Staff Update Preview (full text inside Track Progress modal) -->
          <div
            v-if="cleanedUpdatePreview"
            class="mt-3 px-3.5 py-2.5 rounded-xl bg-slate-50/90 border border-slate-200/80 flex items-start justify-between gap-3"
          >
            <div class="min-w-0 flex-1">
              <p class="text-xs font-semibold text-slate-700 mb-0.5">
                {{ isOcularNotation(ticket.notation) ? 'Site check update' : `Update from ${ticket.unit || 'GSO'}` }}
              </p>
              <p class="text-[13px] text-slate-600 leading-relaxed line-clamp-2">
                {{ cleanedUpdatePreview }}
              </p>
            </div>
            <button
              type="button"
              @click="openTimeline(ticket)"
              class="text-xs font-semibold text-emerald-700 hover:text-emerald-800 shrink-0 mt-0.5 cursor-pointer whitespace-nowrap"
            >
              Read more
            </button>
          </div>
        </div>

        <!-- Action Buttons -->
        <div class="flex-shrink-0 flex flex-wrap sm:flex-nowrap md:flex-col lg:flex-row items-stretch sm:items-center gap-2 w-full md:w-auto pt-1 md:pt-0">
          <!-- Primary CTA: Rate & Close when ready -->
          <button
            v-if="isFeedbackEligible(ticket) && !ticket.isClosed"
            type="button"
            data-tour="user-btn-rate-service"
            @click="toggleRatingForm(ticket)"
            class="flex-1 sm:flex-none inline-flex items-center justify-center gap-1.5 px-4 py-2.5 bg-amber-500 hover:bg-amber-600 text-white font-semibold rounded-xl shadow-sm shadow-amber-500/20 transition-all text-sm active:scale-[0.98] whitespace-nowrap min-h-[44px] cursor-pointer"
          >
            <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z" />
            </svg>
            {{ ratingTicketId === ticket.ticketId ? 'Hide Form' : 'Rate & Close' }}
          </button>

          <!-- Secondary CTA: Track Progress -->
          <button
            type="button"
            data-tour="user-btn-track-progress"
            @click="openTimeline(ticket)"
            class="flex-1 sm:flex-none inline-flex items-center justify-center gap-1.5 px-4 py-2.5 bg-white hover:bg-emerald-50 text-slate-700 hover:text-emerald-800 font-semibold rounded-xl border border-slate-200 hover:border-emerald-200 transition-all text-sm active:scale-[0.98] whitespace-nowrap min-h-[44px] cursor-pointer"
          >
            <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4 text-slate-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
            </svg>
            Track Progress
          </button>

          <!-- Tertiary Ghost CTA: Cancel (pending only) -->
          <button
            v-if="ticket.status === 'pending'"
            type="button"
            data-tour="user-btn-cancel-request"
            @click="promptCancelTicket(ticket)"
            class="flex-1 sm:flex-none inline-flex items-center justify-center gap-1 px-3 py-2.5 text-rose-600 hover:text-rose-700 hover:bg-rose-50 font-semibold rounded-xl transition-all text-sm active:scale-[0.98] whitespace-nowrap min-h-[44px] cursor-pointer"
            :title="isIncidentTicket(ticket) ? 'Cancel this pending report' : 'Cancel this pending request'"
          >
            {{ isIncidentTicket(ticket) ? 'Cancel Report' : 'Cancel' }}
          </button>
        </div>
      </div>

      <!-- Materials Needed Checklist for Requestor -->
      <RequestorMaterialsChecklist
        :ticket="ticket"
        :compact="true"
        @confirmed="handleMaterialsConfirmed"
      />
    </div>

    <!-- Expanded Rating Form -->
    <UserTicketRatingForm
      v-if="ratingTicketId === ticket.ticketId"
      :ticket="ticket"
      v-model:satisfaction-form="satisfactionForm"
      :completion-options="completionOptions"
      :rating-criteria="ratingCriteria"
      :is-form-valid="isFormValid"
      :is-submitting-feedback="isSubmittingFeedback"
      :close-ticket="closeTicket"
      :get-criteria-desc="getCriteriaDesc"
      :get-rating-label="getRatingLabel"
    />

    <!-- Subtle active shimmer bar -->
    <div v-if="ticket.status === 'processing'" class="h-0.5 bg-gradient-to-r from-blue-400 via-blue-500 to-blue-400 animate-progress-bar"></div>
  </article>
</template>

<script setup>
import { computed } from 'vue';
import RequestorMaterialsChecklist from '@/components/RequestorMaterialsChecklist.vue';
import UserTicketRatingForm from './UserTicketRatingForm.vue';
import { getBorrowingActionType } from '@/utils/userRatingPolicy';
import {
  formatFriendlyStatusLabel,
  cleanStaffUpdateText,
  getCurrentStepLabel,
} from '@/utils/userTicketDisplay';

const props = defineProps({
  ticket: { type: Object, required: true },
  highlightedTicket: { type: String, default: null },
  ratingTicketId: { type: String, default: null },
  completionOptions: { type: Array, required: true },
  ratingCriteria: { type: Object, required: true },
  isFormValid: Boolean,
  isSubmittingFeedback: Boolean,
  closeTicket: { type: Function, required: true },
  formatDate: { type: Function, required: true },
  getCriteriaDesc: { type: Function, required: true },
  getRatingLabel: { type: Function, required: true },
  getStatusAccent: { type: Function, required: true },
  getStatusBadge: { type: Function, required: true },
  getStatusDot: { type: Function, required: true },
  getStepFill: { type: Function, required: true },
  getSteps: { type: Function, required: true },
  handleMaterialsConfirmed: { type: Function, required: true },
  isFeedbackEligible: { type: Function, required: true },
  isIncidentTicket: { type: Function, required: true },
  isOcularNotation: { type: Function, required: true },
  isUnscheduledTicket: { type: Function, required: true },
  openTimeline: { type: Function, required: true },
  promptCancelTicket: { type: Function, required: true },
  toggleRatingForm: { type: Function, required: true },
});

const satisfactionForm = defineModel('satisfactionForm', { type: Object, required: true });

const borrowingAction = computed(() => getBorrowingActionType(props.ticket));
const friendlyStatus = computed(() => formatFriendlyStatusLabel(props.ticket));
const steps = computed(() => props.getSteps(props.ticket) || []);
const showProgressBar = computed(
  () =>
    steps.value.length > 0 &&
    !['declined', 'rejected', 'cancelled'].includes(props.ticket.status)
);
const progressPercent = computed(() =>
  Math.min(100, Math.round((Number(props.ticket.currentStep || 0) / Math.max(1, steps.value.length)) * 100))
);
const currentStepLabel = computed(() => getCurrentStepLabel(props.ticket, steps.value));
const cleanedUpdatePreview = computed(() => {
  if (!props.ticket.notation && !props.ticket.hasNotation) return '';
  return cleanStaffUpdateText(props.ticket.notation);
});
</script>
