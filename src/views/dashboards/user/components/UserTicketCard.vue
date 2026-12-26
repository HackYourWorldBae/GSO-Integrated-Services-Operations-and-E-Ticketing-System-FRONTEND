<template>
  <div
            :id="ticket.ticketId"
            data-tour="user-ticket-card"
            :class="[
              'group relative bg-white border rounded-2xl transition-all duration-300 hover:shadow-lg overflow-hidden',
              highlightedTicket === ticket.ticketId
                ? 'border-emerald-500 ring-4 ring-emerald-500/15 shadow-emerald-500/10'
                : 'border-slate-300 hover:border-slate-400 hover:shadow-md'
            ]"
          >
            <!-- Colored left border accent by status -->
            <div class="absolute left-0 inset-y-0 w-1.5 rounded-l-2xl" :class="getStatusAccent(ticket.status)"></div>

            <div class="pl-5 pr-5 py-5 sm:py-6">
              <div class="flex flex-col md:flex-row md:items-start gap-4">

                <!-- Main info -->
                <div class="flex-1 min-w-0">
                  <!-- Meta / Badges Row -->
                  <div class="flex flex-wrap items-center gap-2 mb-2">
                    <span class="px-2 py-0.5 rounded-md font-mono font-black text-xs text-slate-900 bg-slate-100 border border-slate-300 shadow-2xs">
                      #{{ ticket.ticketId }}
                    </span>
                    <span class="px-2.5 py-0.5 rounded-lg bg-slate-100 text-slate-800 text-xs font-black uppercase tracking-wider border border-slate-300">
                      {{ ticket.unit }}
                    </span>
                    <span v-if="ticket.service && ticket.title && ticket.title !== ticket.service" class="px-2 py-0.5 rounded-md bg-slate-50 text-slate-600 text-xs font-bold border border-slate-200">
                      {{ ticket.service }}
                    </span>

                    <div class="ml-auto flex items-center gap-1.5 flex-wrap">
                      <!-- Approval Delayed Badge -->
                      <span v-if="ticket.is_approval_delayed" class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-black uppercase tracking-wide border bg-amber-100 text-amber-900 border-amber-300 shadow-2xs">
                        <span class="w-2 h-2 rounded-full bg-amber-500 animate-pulse"></span>
                        Approval Delayed
                      </span>
                      <!-- Main Status Badge -->
                      <span v-else :class="['inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-black uppercase tracking-wide border', getStatusBadge(ticket.status)]">
                        <span class="w-2 h-2 rounded-full" :class="getStatusDot(ticket.status)"></span>
                        {{ ticket.statusLabel }}
                      </span>

                      <!-- Recategorized Badge -->
                      <span v-if="ticket.is_recategorized" class="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-black uppercase tracking-wide border bg-sky-50 text-sky-800 border-sky-300 shadow-2xs" title="Nature of work was adjusted by Administration">
                        <svg xmlns="http://www.w3.org/2000/svg" class="h-3.5 w-3.5 text-sky-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4" />
                        </svg>
                        Adjusted
                      </span>
                    </div>
                  </div>

                  <!-- Title -->
                  <h3 class="text-base sm:text-lg font-black text-slate-900 leading-snug mb-3" :title="ticket.title || ticket.service">
                    {{ ticket.title || ticket.service }}
                  </h3>

                  <!-- Key Dates & Operational Timeline Row -->
                  <div class="flex flex-wrap items-center gap-2 pt-1 text-xs sm:text-sm">
                    <!-- Submitted Date -->
                    <span class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-100 text-slate-700 font-medium border border-slate-200/80">
                      <svg xmlns="http://www.w3.org/2000/svg" class="h-3.5 w-3.5 text-slate-500 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2-2v12a2 2 0 002 2z" />
                      </svg>
                      <span>{{ isIncidentTicket(ticket) ? 'Reported:' : 'Requested:' }} <strong class="text-slate-900 font-semibold">{{ ticket.date }}</strong></span>
                    </span>

                    <!-- Scheduled Date -->
                    <span v-if="!isUnscheduledTicket(ticket) && ticket.implementationDate" class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-800 font-medium border border-emerald-200">
                      <svg xmlns="http://www.w3.org/2000/svg" class="h-3.5 w-3.5 text-emerald-600 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4M7.835 4.697a3.42 3.42 0 001.946-.806 3.42 3.42 0 014.438 0 3.42 3.42 0 001.946.806 3.42 3.42 0 013.138 3.138 3.42 3.42 0 00.806 1.946 3.42 3.42 0 010 4.438 3.42 3.42 0 00-.806 1.946 3.42 3.42 0 01-3.138 3.138 3.42 3.42 0 00-1.946.806 3.42 3.42 0 01-4.438 0 3.42 3.42 0 00-1.946-.806 3.42 3.42 0 01-3.138-3.138 3.42 3.42 0 00-.806-1.946 3.42 3.42 0 010-4.438 3.42 3.42 0 00.806-1.946 3.42 3.42 0 013.138-3.138z" />
                      </svg>
                      <span>Scheduled: <strong class="text-emerald-900 font-bold">{{ ticket.implementationDate }}</strong></span>
                    </span>

                    <!-- Target Working Days & Extension -->
                    <span v-if="!isUnscheduledTicket(ticket) && ticket.workingDays" class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-amber-50 text-amber-900 font-medium border border-amber-200">
                      <svg xmlns="http://www.w3.org/2000/svg" class="h-3.5 w-3.5 text-amber-600 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                      <span>Est. Duration: <strong class="text-amber-950 font-bold">{{ ticket.workingDays }} Day{{ ticket.workingDays > 1 ? 's' : '' }}</strong></span>
                      <span v-if="ticket.extension_days > 0" class="ml-0.5 px-1.5 py-0.2 rounded text-[11px] font-black bg-amber-200 text-amber-900">
                        +{{ ticket.extension_days }}d ext
                      </span>
                    </span>

                    <!-- Target Completion Date -->
                    <span v-if="!isUnscheduledTicket(ticket) && (ticket.effective_target_date || ticket.target_completion_date)" class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-100 text-slate-700 font-medium border border-slate-200">
                      <svg xmlns="http://www.w3.org/2000/svg" class="h-3.5 w-3.5 text-slate-500 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2-2v12a2 2 0 002 2z" />
                      </svg>
                      <span>Target: <strong class="text-slate-900 font-bold">{{ formatDate(ticket.effective_target_date || ticket.target_completion_date) }}</strong></span>
                    </span>
                  </div>

                  <!-- Compact Step Progress Bar (Visible on mobile/tablet < xl) -->
                  <div v-if="ticket.status !== 'declined' && ticket.status !== 'rejected' && ticket.status !== 'cancelled'" class="mt-3 flex xl:hidden items-center gap-2.5">
                    <div class="flex-1 h-2 bg-slate-100 rounded-full overflow-hidden border border-slate-200/70">
                      <div
                        class="h-full rounded-full transition-all duration-500"
                        :class="getStepFill(ticket.status)"
                        :style="{ width: `${Math.min(100, Math.round((ticket.currentStep / Math.max(1, getSteps(ticket).length)) * 100))}%` }"
                      ></div>
                    </div>
                    <span class="text-xs font-bold text-slate-600 shrink-0 tabular-nums">
                      Step {{ ticket.currentStep }}/{{ getSteps(ticket).length }}
                    </span>
                  </div>

                  <!-- Primary Action Callout Banners -->
                  <div v-if="borrowingAction === 'overdue_return'" class="mt-3.5 flex items-start gap-3 p-3.5 bg-rose-50 border border-rose-300 rounded-xl shadow-2xs">
                    <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 text-rose-600 shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    <div class="text-xs sm:text-sm">
                      <p class="text-[11px] font-black uppercase tracking-wider text-rose-800">Action Required &bull; Overdue for Return</p>
                      <p class="text-rose-900 font-medium">
                        Please return borrowed item(s) to the <strong>{{ ticket.unit || 'GSO' }} office</strong> as soon as possible<span v-if="ticket.borrowing?.expected_return_date"> (due {{ formatDate(ticket.borrowing.expected_return_date) }})</span>.
                      </p>
                    </div>
                  </div>

                  <div v-else-if="borrowingAction === 'ready_for_pickup'" class="mt-3.5 flex items-start gap-3 p-3.5 bg-emerald-50 border border-emerald-300 rounded-xl shadow-2xs">
                    <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 text-emerald-700 shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7" />
                    </svg>
                    <div class="text-xs sm:text-sm">
                      <p class="text-[11px] font-black uppercase tracking-wider text-emerald-800">Ready for Pickup</p>
                      <p class="text-emerald-950 font-medium">
                        Your item(s) are prepared at the <strong>{{ ticket.unit || 'GSO' }} office</strong><span v-if="ticket.borrowing?.date_needed"> (pickup date: {{ formatDate(ticket.borrowing.date_needed) }})</span>.
                      </p>
                    </div>
                  </div>

                  <!-- Action Required: Rating & Evaluation for Completed tickets -->
                  <div v-else-if="isFeedbackEligible(ticket)" class="mt-3.5 flex items-center justify-between gap-3 p-3.5 bg-gradient-to-r from-amber-50 to-amber-100/60 border border-amber-300 rounded-xl shadow-2xs">
                    <div class="flex items-center gap-3">
                      <div class="w-8 h-8 rounded-lg bg-amber-200/80 flex items-center justify-center shrink-0 text-amber-800">
                        <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                          <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                        </svg>
                      </div>
                      <div>
                        <p class="text-xs font-black uppercase tracking-wider text-amber-900">Action Required &bull; Service Completed</p>
                        <p class="text-xs sm:text-sm text-amber-950 font-medium">Please tap <strong class="font-bold underline decoration-amber-400">Rate Service &amp; Close</strong> to submit your evaluation and finalize this ticket.</p>
                      </div>
                    </div>
                  </div>

                  <!-- Cancellation / Decline reason -->
                  <div v-else-if="ticket.declineReason && (ticket.status === 'cancelled' || String(ticket.statusLabel || '').toLowerCase().includes('cancel'))" class="mt-3.5 flex items-start gap-3 p-3 bg-slate-100 border border-slate-300 rounded-xl">
                    <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 text-slate-600 shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    <div>
                      <p class="text-[11px] font-black uppercase tracking-wider text-slate-700">Reason for Cancellation</p>
                      <p class="text-xs sm:text-sm font-semibold text-slate-800">{{ ticket.declineReason }}</p>
                    </div>
                  </div>
                  <div v-else-if="(ticket.status === 'declined' || ticket.status === 'rejected') && ticket.declineReason" class="mt-3.5 flex items-start gap-3 p-3 bg-rose-50 border border-rose-200 rounded-xl">
                    <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 text-rose-600 shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                    </svg>
                    <div>
                      <p class="text-[11px] font-black uppercase tracking-wider text-rose-700">Reason for Decline</p>
                      <p class="text-xs sm:text-sm font-semibold text-rose-900">{{ ticket.declineReason }}</p>
                    </div>
                  </div>

                  <!-- Approval Delay / Deferred Notice -->
                  <div v-else-if="ticket.is_approval_delayed" class="mt-3.5 p-3 bg-amber-50/90 border border-amber-200 rounded-xl space-y-2">
                    <div class="flex items-start gap-3">
                      <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 text-amber-700 shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                      <div class="text-xs sm:text-sm">
                        <p class="text-[11px] font-black uppercase tracking-wider text-amber-900">Approval Deferred in Queue</p>
                        <p class="text-amber-950 font-medium">Temporarily deferred: <strong class="font-bold">{{ ticket.approval_delay_reason || 'Awaiting materials procurement or clearance' }}</strong>. Department will proceed once ready.</p>
                      </div>
                    </div>
                    <div v-if="isOcularNotation(ticket.notation)" class="inline-flex items-center gap-1.5 text-xs font-bold text-sky-800 bg-sky-100/80 px-2.5 py-1 rounded-lg border border-sky-200">
                      <svg xmlns="http://www.w3.org/2000/svg" class="h-3.5 w-3.5 text-sky-600 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
                      </svg>
                      <span>Site inspection findings communicated below</span>
                    </div>
                  </div>

                  <!-- Secondary Operational Notices (never suppressed by primary action banners) -->
                  <div v-if="!isUnscheduledTicket(ticket) && ticket.is_extended && ticket.extension_days > 0" class="mt-2.5 flex items-start gap-2.5 p-2.5 bg-amber-50/80 border border-amber-200 rounded-xl text-xs">
                    <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4 text-amber-700 shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    <p class="text-amber-950 font-medium">
                      <strong class="font-black uppercase tracking-wider text-[11px] text-amber-900 mr-1">Extended +{{ ticket.extension_days }}d:</strong>
                      Adjusted target: <strong>{{ formatDate(ticket.effective_target_date || ticket.target_completion_date) }}</strong><span v-if="ticket.extension_reason" class="italic text-amber-900 ml-1">"{{ ticket.extension_reason }}"</span>
                    </p>
                  </div>

                  <div v-if="ticket.is_recategorized" class="mt-2.5 flex items-start gap-2.5 p-2.5 bg-sky-50 border border-sky-200 rounded-xl text-xs">
                    <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4 text-sky-700 shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4" />
                    </svg>
                    <p class="text-sky-950 font-medium">
                      <strong class="font-black uppercase tracking-wider text-[11px] text-sky-900 mr-1">Category Adjusted:</strong>
                      From <span class="line-through text-slate-600">{{ ticket.original_service_type || 'previous service' }}</span> to <strong class="text-sky-900">{{ ticket.service }}</strong><span v-if="ticket.recategorization_reason" class="italic text-sky-900 ml-1">"{{ ticket.recategorization_reason }}"</span>
                    </p>
                  </div>
                </div>

                <!-- Actions -->
                <div class="flex-shrink-0 flex flex-wrap sm:flex-nowrap items-center gap-2.5 w-full md:w-auto mt-3 md:mt-0">
                  <!-- Progress indicator -->
                  <div v-if="ticket.status !== 'declined' && ticket.status !== 'rejected'" class="hidden xl:flex items-center gap-1.5 mr-2">
                    <div
                      v-for="i in getSteps(ticket).length"
                      :key="i"
                      class="h-2 rounded-full transition-all duration-500"
                      :class="[
                        i === getSteps(ticket).length ? 'w-5' : 'w-2.5',
                        ticket.currentStep >= i ? getStepFill(ticket.status) : 'bg-slate-200'
                      ]"
                    ></div>
                    <span class="text-xs font-black text-slate-500 ml-1">{{ ticket.currentStep }}/{{ getSteps(ticket).length }}</span>
                  </div>

                  <!-- Cancel Request Button (Pending Only) -->
                  <button
                    data-tour="user-btn-cancel-request"
                    v-if="ticket.status === 'pending'"
                    @click="promptCancelTicket(ticket)"
                    class="flex-1 sm:flex-none flex items-center justify-center gap-1.5 px-4 py-2.5 bg-rose-50 hover:bg-rose-100 text-rose-700 hover:text-rose-800 font-black rounded-xl border border-rose-200 transition-all text-xs sm:text-sm active:scale-95 whitespace-nowrap min-h-[44px] cursor-pointer"
                    :title="isIncidentTicket(ticket) ? 'Cancel this pending incident report' : 'Cancel this pending request'"
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
                    </svg>
                    {{ isIncidentTicket(ticket) ? 'Cancel Report' : 'Cancel Request' }}
                  </button>

                  <button
                    data-tour="user-btn-track-progress"
                    @click="openTimeline(ticket)"
                    class="flex-1 sm:flex-none flex items-center justify-center gap-2 px-4 py-2.5 bg-slate-50 hover:bg-emerald-50 text-slate-800 hover:text-emerald-800 font-black rounded-xl border border-slate-200 hover:border-emerald-200 transition-all text-xs sm:text-sm active:scale-95 whitespace-nowrap min-h-[44px] cursor-pointer"
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
                    </svg>
                    Track Progress
                  </button>

                  <button
                    data-tour="user-btn-rate-service"
                    v-if="isFeedbackEligible(ticket) && !ticket.isClosed"
                    @click="toggleRatingForm(ticket)"
                    class="flex-1 sm:flex-none flex items-center justify-center gap-2 px-4 py-2.5 bg-amber-500 hover:bg-amber-600 text-white font-black rounded-xl shadow-sm shadow-amber-500/25 transition-all text-xs sm:text-sm active:scale-95 whitespace-nowrap min-h-[44px] cursor-pointer"
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z" />
                    </svg>
                    {{ ratingTicketId === ticket.ticketId ? 'Close Evaluation' : 'Rate Service & Close' }}
                  </button>
                </div>
              </div>

              <!-- Ocular Materials Needed Checklist for Requestor -->
              <RequestorMaterialsChecklist
                :ticket="ticket"
                :compact="true"
                @confirmed="handleMaterialsConfirmed"
              />
            </div>

            <!-- Expanded Ratings Form -->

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


            <!-- ========== TICKET NOTATION / RECOMMENDATION CARD ========== -->
            <div
              v-if="ticket.notation || ticket.hasNotation"
              :class="[
                'border-t p-5 transition-colors',
                isOcularNotation(ticket.notation)
                  ? 'border-sky-200 bg-gradient-to-r from-sky-50/90 via-sky-50/50 to-white'
                  : 'border-slate-100 bg-gradient-to-r from-blue-50/70 via-indigo-50/50 to-white'
              ]"
            >
              <div class="flex items-start gap-3">
                <div
                  :class="[
                    'w-9 h-9 rounded-xl flex items-center justify-center shrink-0 shadow-2xs',
                    isOcularNotation(ticket.notation)
                      ? 'bg-sky-100 text-sky-700 border border-sky-200'
                      : 'bg-indigo-100 text-indigo-700'
                  ]"
                >
                  <svg v-if="isOcularNotation(ticket.notation)" xmlns="http://www.w3.org/2000/svg" class="h-4.5 w-4.5" style="width:18px;height:18px" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
                  </svg>
                  <svg v-else xmlns="http://www.w3.org/2000/svg" class="h-4.5 w-4.5" style="width:18px;height:18px" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M7 8h10M7 12h4m1 8l-4-4H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-3l-4 4z" />
                  </svg>
                </div>
                <div class="flex-1 min-w-0">
                  <div class="flex items-center gap-2 mb-1.5 flex-wrap">
                    <p
                      :class="[
                        'text-[10px] font-black uppercase tracking-widest',
                        isOcularNotation(ticket.notation) ? 'text-sky-900' : 'text-indigo-800'
                      ]"
                    >
                      {{ isOcularNotation(ticket.notation) ? 'Ocular Assessment & Inspection Result' : (ticket.unit ? `${ticket.unit} Official Notation / Update` : 'Official Ticket Update / Recommendation') }}
                    </p>
                    <span
                      :class="[
                        'px-2 py-0.5 rounded-full text-[9px] font-black uppercase tracking-widest border',
                        isOcularNotation(ticket.notation)
                          ? 'bg-sky-100 text-sky-800 border-sky-200'
                          : 'bg-indigo-100 text-indigo-700 border-indigo-200'
                      ]"
                    >
                      {{ isOcularNotation(ticket.notation) ? 'Site Inspection Complete' : `From ${ticket.unit || 'GSO'} Staff` }}
                    </span>
                  </div>
                  <p
                    :class="[
                      'text-sm text-slate-800 font-medium leading-relaxed bg-white/90 p-3.5 rounded-xl border shadow-2xs whitespace-pre-line',
                      isOcularNotation(ticket.notation) ? 'border-sky-200/80' : 'border-indigo-100/60 italic'
                    ]"
                  >
                    {{ ticket.notation }}
                  </p>
                </div>
              </div>
            </div>

            <!-- Active/processing indicator bar -->
            <div v-if="ticket.status === 'processing'" class="h-0.5 bg-gradient-to-r from-blue-400 via-blue-500 to-blue-400 animate-progress-bar"></div>
          </div>
</template>

<script setup>
import { computed } from 'vue';
import RequestorMaterialsChecklist from '@/components/RequestorMaterialsChecklist.vue';
import UserTicketRatingForm from './UserTicketRatingForm.vue';
import { getBorrowingActionType } from '@/utils/userRatingPolicy';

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
</script>
