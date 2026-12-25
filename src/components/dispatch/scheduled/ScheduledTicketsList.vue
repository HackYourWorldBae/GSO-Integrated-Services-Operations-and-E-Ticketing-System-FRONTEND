<template>
    <!-- ═══ Desktop Tabular View (Matching Approved Tickets Layout) ═══ -->
    <div v-if="!isLeauBorrowing && !isScheduledCollab" class="hidden md:block bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
      <div class="overflow-x-auto">
        <table class="w-full text-left border-collapse">
          <thead>
            <tr class="bg-slate-50 border-b border-slate-200">
              <th class="px-4 py-2.5 text-[10px] font-black uppercase tracking-wider text-slate-400">Ticket Ref</th>
              <th class="px-3 py-2.5 text-[10px] font-black uppercase tracking-wider text-slate-400">Requester</th>
              <th class="px-3 py-2.5 text-[10px] font-black uppercase tracking-wider text-slate-400">Location</th>
              <th class="px-3 py-2.5 text-[10px] font-black uppercase tracking-wider text-slate-400">Target Schedule</th>
              <th class="px-3 py-2.5 text-[10px] font-black uppercase tracking-wider text-slate-400 text-right">Actions</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-200 border-b border-slate-200 text-xs">
            
            <!-- Loading State -->
            <tr v-if="loading && scheduledTickets.length === 0">
              <td colspan="5" class="py-16 text-center">
                <div class="inline-flex items-center gap-3 px-4 py-2 rounded-full bg-slate-50 border border-slate-200 text-slate-500 text-xs font-semibold">
                  <svg class="animate-spin h-4 w-4 text-amber-600" fill="none" viewBox="0 0 24 24">
                    <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                    <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Loading scheduled tickets...
                </div>
              </td>
            </tr>

            <!-- Empty State -->
            <tr v-else-if="paginatedTickets.length === 0">
              <td colspan="5" class="py-16 text-center">
                <div v-if="activeMatchesFromSearch.length > 0" class="max-w-md mx-auto p-4 rounded-2xl bg-sky-50 border border-sky-200 text-sky-900 text-left space-y-2">
                  <div class="flex items-center gap-2 font-bold text-sm">
                    <svg class="w-5 h-5 text-sky-600 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>
                    <span>Looking for Ticket #{{ activeMatchesFromSearch[0].id }}?</span>
                  </div>
                  <p class="text-xs text-sky-800">
                    <template v-if="isBorrowingService(activeMatchesFromSearch[0])">
                      This is a borrowing request. View it under the <strong>Borrowing Requests</strong> tab.
                    </template>
                    <template v-else>
                      This ticket is already in progress (Step 5 / Active). It is managed under <strong>Active Tickets</strong>.
                    </template>
                  </p>
                  <div class="pt-1">
                    <button
                      v-if="isBorrowingService(activeMatchesFromSearch[0])"
                      type="button"
                      @click="switchScheduledTab('borrowing')"
                      class="px-3.5 py-1.5 rounded-xl bg-amber-600 text-white text-xs font-black hover:bg-amber-700 transition-colors cursor-pointer"
                    >
                      Switch to Borrowing Requests
                    </button>
                    <router-link
                      v-else
                      :to="`/admin/${unitCode.toLowerCase()}/active-tickets?ticketId=${activeMatchesFromSearch[0].id}`"
                      class="inline-block px-3.5 py-1.5 rounded-xl bg-sky-600 text-white text-xs font-black hover:bg-sky-700 transition-colors cursor-pointer"
                    >
                      Go to Active Tickets &rarr;
                    </router-link>
                  </div>
                </div>
                <div v-else class="max-w-sm mx-auto flex flex-col items-center">
                  <div class="h-12 w-12 rounded-2xl bg-amber-50 flex items-center justify-center text-amber-500 mb-3">
                    <svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                    </svg>
                  </div>
                  <p class="text-sm font-bold text-slate-700">
                    {{
                      scheduleDateFilter !== SCHEDULE_DATE_FILTER.ALL
                        ? 'No Scheduled Jobs in Selected Date Range'
                        : 'No Scheduled Tickets Awaiting Start'
                    }}
                  </p>
                  <p class="text-xs text-slate-400 mt-1">
                    {{
                      scheduleDateFilter !== SCHEDULE_DATE_FILTER.ALL
                        ? 'Try viewing all dates or switching to This Month.'
                        : 'All dispatched tickets have been started, or no tickets are currently pending start.'
                    }}
                  </p>
                  <button
                    v-if="scheduleDateFilter !== SCHEDULE_DATE_FILTER.ALL"
                    type="button"
                    @click="setScheduleDateFilter(SCHEDULE_DATE_FILTER.ALL)"
                    class="mt-3 px-3.5 py-2 min-h-[36px] rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-200 text-xs font-bold transition-colors cursor-pointer"
                  >
                    Show All Dates
                  </button>
                </div>
              </td>
            </tr>

            <!-- Data Rows -->
            <tr
              v-for="ticket in paginatedTickets"
              :key="ticket.id"
              :id="'ticket-' + ticket.id"
              :class="[
                'transition-all duration-150 group cursor-pointer relative',
                themeHoverRow,
                isTicketHighlighted(ticket) ? 'bg-amber-50/80 ring-2 ring-amber-500' : ''
              ]"
              @click="openDetailsModal(ticket)"
            >
              <!-- Ticket Reference & Urgency -->
              <td class="px-4 py-2.5 whitespace-nowrap relative">
                <!-- Left hover indicator accent line -->
                <span
                  :class="[
                    'absolute left-0 top-2 bottom-2 w-1 rounded-r-sm opacity-0 group-hover:opacity-100 transition-opacity duration-150',
                    themeBarColor
                  ]"
                ></span>
                <div class="relative inline-flex items-center gap-1.5 flex-wrap">
                  <div
                    :class="[
                      'text-base font-black px-3 py-1 rounded-lg border inline-flex items-center transition-all duration-150 shadow-2xs tabular-nums',
                      themeMonoBadge
                    ]"
                  >
                    #{{ ticket.id }}
                  </div>
                  <span
                    v-if="ticket.is_emergency"
                    class="px-1.5 py-0.5 rounded bg-rose-100 text-rose-700 text-[9px] font-black uppercase tracking-wider border border-rose-200"
                  >
                    Emergency
                  </span>
                </div>
              </td>

              <!-- Requester -->
              <td class="px-3 py-2.5">
                <div class="flex items-center gap-2">
                  <div class="w-7 h-7 rounded-full bg-slate-100 border border-slate-200 text-slate-600 text-[10px] font-bold flex items-center justify-center shrink-0">
                    {{ getInitials(ticket.requester) }}
                  </div>
                  <div class="min-w-0">
                    <span class="text-xs font-semibold text-slate-800 truncate block max-w-[130px]">{{ ticket.requester }}</span>
                    <span v-if="ticket.contact_number && ticket.contact_number !== 'N/A'" class="text-[10px] text-slate-400 block">{{ ticket.contact_number }}</span>
                  </div>
                </div>
              </td>

              <!-- Location -->
              <td class="px-3 py-2.5 whitespace-nowrap">
                <div class="text-xs font-semibold text-slate-700">{{ ticket.location || ticket.college_building || 'Main Campus' }}</div>
                <div class="text-[10px] text-slate-400">{{ ticket.office_room ? `Rm ${ticket.office_room}` : '—' }}</div>
              </td>

              <!-- Target Schedule (date only — durations appear on Active tickets only) -->
              <td class="px-3 py-2.5 whitespace-nowrap">
                <div class="text-xs font-bold text-slate-800">
                  {{ formatDate(ticket.assignment?.implementation_date || ticket.implementation_date) }}
                </div>
                <div class="text-[10px] text-slate-400 font-medium mt-0.5">
                  Scheduled
                </div>
              </td>

              <!-- Actions -->
              <td class="px-3 py-3 whitespace-nowrap text-right" @click.stop>
                <div class="flex items-center justify-end gap-1.5">
                  <!-- Job Order Print / Preview Action Button -->
                  <button
                    type="button"
                    @click="openJobOrderDocument(ticket)"
                    data-tour="scheduled-btn-joborder"
                    class="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 hover:text-slate-900 text-xs font-bold transition-all shadow-2xs active:scale-95 flex items-center gap-1.5 cursor-pointer border border-slate-200"
                    title="Print / View Job Order (Job Request Form)"
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" class="h-3.5 w-3.5 text-slate-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z" />
                    </svg>
                    <span>Job Order</span>
                  </button>

                  <!-- Reschedule / Adjust Schedule Action Button -->
                  <button
                    type="button"
                    data-tour="scheduled-btn-reschedule"
                    @click="openRescheduleModal(ticket)"
                    class="px-2.5 py-1.5 rounded-xl border border-blue-200/80 bg-blue-50 hover:bg-blue-100 text-blue-700 text-xs font-bold transition-all shadow-2xs active:scale-95 flex items-center gap-1 cursor-pointer"
                    title="Reschedule implementation date or adjust working days"
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" class="h-3.5 w-3.5 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                    </svg>
                    <span>Reschedule</span>
                  </button>

                  <!-- Add Note / Update Requestor Action Button -->
                  <button
                    type="button"
                    @click="openNotationModal(ticket)"
                    class="px-2.5 py-1.5 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-700 hover:text-slate-900 text-xs font-bold transition-all shadow-2xs active:scale-95 flex items-center gap-1 cursor-pointer"
                    title="Post update or notation to requestor"
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" class="h-3.5 w-3.5 text-slate-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M7 8h10M7 12h4m1 8l-4-4H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-3l-4 4z" />
                    </svg>
                    <span>Update</span>
                  </button>

                  <!-- Re-generate Document Button -->
                  <button
                    type="button"
                    @click="handleDirectRegenerate(ticket)"
                    class="p-1.5 rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-700 hover:text-amber-900 border border-amber-200 text-xs font-bold transition-all shadow-2xs active:scale-95 flex items-center justify-center cursor-pointer"
                    title="Re-inject ticket data and generate fresh Job Order document"
                  >
                    <svg class="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                    </svg>
                  </button>

                  <!-- Start Early Action Button -->
                  <button
                    type="button"
                    data-tour="scheduled-btn-start"
                    @click="initiateStartEarly(ticket)"
                    class="px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-amber-600 to-amber-700 hover:from-amber-700 hover:to-amber-800 text-white text-xs font-black uppercase tracking-wider transition-all shadow-xs active:scale-95 flex items-center gap-1.5 cursor-pointer"
                    title="Start job ahead of schedule"
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" class="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z" />
                    </svg>
                    <span>Start Early</span>
                  </button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <!-- Pagination Footer -->
      <div v-if="filteredTickets.length > 0" class="px-6 py-4 bg-slate-50 border-t border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500">
        <div>
          Showing <span class="font-bold text-slate-800">{{ paginationRange.start }}</span> to <span class="font-bold text-slate-800">{{ paginationRange.end }}</span> of <span class="font-bold text-slate-800">{{ filteredTickets.length }}</span> tickets
        </div>
        <div class="flex items-center gap-1.5">
          <button
            type="button"
            @click="changePage(currentPage - 1)"
            :disabled="currentPage === 1"
            class="px-3 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 disabled:opacity-40 disabled:cursor-not-allowed font-bold cursor-pointer transition-colors"
          >
            Previous
          </button>
          <div class="px-3 py-1.5 font-bold text-slate-700">
            {{ currentPage }} / {{ totalPages }}
          </div>
          <button
            type="button"
            @click="changePage(currentPage + 1)"
            :disabled="currentPage === totalPages"
            class="px-3 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 disabled:opacity-40 disabled:cursor-not-allowed font-bold cursor-pointer transition-colors"
          >
            Next
          </button>
        </div>
      </div>
    </div>

    <!-- ═══ Mobile View (Cards) ═══ -->
    <div v-if="!isLeauBorrowing && !isScheduledCollab" class="md:hidden space-y-3.5">
      <!-- Loading State -->
      <div v-if="loading && scheduledTickets.length === 0" class="py-12 text-center text-slate-400 bg-white rounded-2xl border border-slate-200">
        <div class="inline-flex items-center gap-2 text-xs font-semibold text-slate-500">
          <svg class="animate-spin h-4 w-4 text-amber-600" fill="none" viewBox="0 0 24 24">
            <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
            <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
          </svg>
          Loading scheduled tickets...
        </div>
      </div>

      <!-- Empty State -->
      <div v-else-if="paginatedTickets.length === 0" class="py-12 text-center bg-white rounded-2xl border border-slate-200 p-6">
        <div class="h-10 w-10 rounded-xl bg-amber-50 text-amber-500 flex items-center justify-center mx-auto mb-2">
          <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
          </svg>
        </div>
        <p class="text-xs font-bold text-slate-700">No Scheduled Tickets Found</p>
        <p class="text-[10px] text-slate-400 mt-0.5">
          {{
            scheduleDateFilter !== SCHEDULE_DATE_FILTER.ALL
              ? 'No tickets scheduled in the selected date range.'
              : 'No tickets matching current filters.'
          }}
        </p>
        <button
          v-if="scheduleDateFilter !== SCHEDULE_DATE_FILTER.ALL"
          type="button"
          @click="setScheduleDateFilter(SCHEDULE_DATE_FILTER.ALL)"
          class="mt-3 px-3.5 py-2 min-h-[36px] rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-200 text-xs font-bold transition-colors cursor-pointer"
        >
          Show All Dates
        </button>
      </div>

      <!-- Mobile Ticket Cards -->
      <div
        v-for="ticket in paginatedTickets"
        :key="ticket.id"
        :id="'mob-ticket-' + ticket.id"
        :class="[
          'bg-white rounded-2xl border border-slate-200/90 shadow-2xs p-4 space-y-3 cursor-pointer transition-all',
          isTicketHighlighted(ticket) ? 'ring-2 ring-amber-500 bg-amber-50/40' : ''
        ]"
        @click="openDetailsModal(ticket)"
      >
        <!-- Top Row: Ref & Target Date Badge -->
        <div class="flex items-center justify-between gap-2">
          <div class="flex items-center gap-2">
            <span :class="['text-base font-black px-2.5 py-0.5 rounded-lg border transition-colors shrink-0 shadow-2xs tabular-nums', themeMonoBadge]">
              #{{ ticket.id }}
            </span>
            <span v-if="ticket.is_emergency" class="px-1.5 py-0.5 rounded bg-rose-100 text-rose-700 text-[9px] font-black uppercase tracking-wider border border-rose-200">
              Emergency
            </span>
          </div>
          <span class="text-[11px] font-bold px-2 py-0.5 rounded-lg border bg-amber-50 text-amber-800 border-amber-200 inline-flex items-center gap-1">
            <svg xmlns="http://www.w3.org/2000/svg" class="h-3 w-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
            {{ formatDate(ticket.assignment?.implementation_date || ticket.implementation_date) }}
          </span>
        </div>

        <!-- Location & Requester (job/service and personnel removed) -->
        <div class="mt-2 flex items-center justify-between text-xs text-slate-600">
          <div class="flex items-center gap-1.5 truncate">
            <svg xmlns="http://www.w3.org/2000/svg" class="h-3.5 w-3.5 text-slate-400 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
            <span class="truncate">{{ ticket.location || ticket.college_building || 'Main Campus' }}{{ ticket.office_room ? ` (Rm ${ticket.office_room})` : '' }}</span>
          </div>
          <span class="text-xs font-semibold text-slate-700 truncate max-w-[140px]">{{ ticket.requester }}</span>
        </div>

        <!-- Card Actions -->
        <div class="flex items-center gap-2 pt-1 border-t border-slate-100 flex-wrap sm:flex-nowrap" @click.stop>
          <button
            type="button"
            @click="openJobOrderDocument(ticket)"
            class="flex-1 py-2.5 px-2.5 min-h-[38px] rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold text-center transition-all active:scale-95 cursor-pointer border border-slate-200 flex items-center justify-center gap-1 touch-manipulation"
            title="Print / View Job Order"
          >
            <svg xmlns="http://www.w3.org/2000/svg" class="h-3.5 w-3.5 text-slate-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z" />
            </svg>
            <span>Job Order</span>
          </button>

          <button
            type="button"
            @click="openRescheduleModal(ticket)"
            class="py-2.5 px-2.5 min-h-[38px] rounded-xl bg-blue-50 hover:bg-blue-100 text-blue-700 text-xs font-bold text-center transition-all active:scale-95 cursor-pointer border border-blue-200 flex items-center justify-center gap-1 touch-manipulation"
            title="Reschedule implementation date or adjust duration"
          >
            <svg xmlns="http://www.w3.org/2000/svg" class="h-3.5 w-3.5 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
            <span>Reschedule</span>
          </button>

          <button
            type="button"
            @click="openNotationModal(ticket)"
            class="py-2.5 px-2.5 min-h-[38px] rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold text-center transition-all active:scale-95 cursor-pointer border border-slate-200 flex items-center justify-center gap-1 touch-manipulation"
            title="Post update or notation to requestor"
          >
            <svg xmlns="http://www.w3.org/2000/svg" class="h-3.5 w-3.5 text-slate-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M7 8h10M7 12h4m1 8l-4-4H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-3l-4 4z" />
            </svg>
            <span>Update</span>
          </button>

          <button
            type="button"
            @click="handleDirectRegenerate(ticket)"
            class="py-2.5 px-2.5 min-h-[38px] rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-800 text-xs font-bold text-center transition-all active:scale-95 cursor-pointer border border-amber-200 flex items-center justify-center gap-1 touch-manipulation"
            title="Re-inject data and re-generate Job Order"
          >
            <svg class="h-3.5 w-3.5 text-amber-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
            </svg>
            <span>Re-gen</span>
          </button>

          <button
            type="button"
            @click="initiateStartEarly(ticket)"
            class="flex-1 py-2.5 px-3 min-h-[38px] rounded-xl bg-gradient-to-r from-amber-600 to-amber-700 hover:from-amber-700 hover:to-amber-800 text-white text-xs font-black text-center transition-all shadow-xs active:scale-95 cursor-pointer touch-manipulation flex items-center justify-center"
          >
            Start Early
          </button>
        </div>
      </div>

      <!-- Mobile Pagination -->
      <div v-if="filteredTickets.length > 0" class="flex items-center justify-between p-3 bg-white rounded-2xl border border-slate-200 text-xs text-slate-500">
        <button
          type="button"
          @click="changePage(currentPage - 1)"
          :disabled="currentPage === 1"
          class="px-3.5 py-2 min-h-[38px] rounded-xl border border-slate-200 bg-slate-50 text-slate-700 disabled:opacity-40 font-bold touch-manipulation flex items-center justify-center"
        >
          Prev
        </button>
        <span class="font-bold text-slate-700">{{ currentPage }} / {{ totalPages }}</span>
        <button
          type="button"
          @click="changePage(currentPage + 1)"
          :disabled="currentPage === totalPages"
          class="px-3.5 py-2 min-h-[38px] rounded-xl border border-slate-200 bg-slate-50 text-slate-700 disabled:opacity-40 font-bold touch-manipulation flex items-center justify-center"
        >
          Next
        </button>
      </div>
    </div>
</template>

<script setup>
import { SCHEDULE_DATE_FILTER } from '@/utils/scheduleDateFilter';

defineProps({
  unitCode: { type: String, required: true },
  activeMatchesFromSearch: { type: Array, default: () => [] },
  currentPage: { type: Number, default: 1 },
  filteredTickets: { type: Array, default: () => [] },
  isLeauBorrowing: Boolean,
  isScheduledCollab: Boolean,
  loading: Boolean,
  paginatedTickets: { type: Array, default: () => [] },
  paginationRange: { type: Object, required: true },
  scheduleDateFilter: { type: String, default: 'all' },
  scheduledTickets: { type: Array, default: () => [] },
  themeBarColor: { type: String, default: '' },
  themeHoverRow: { type: String, default: '' },
  themeMonoBadge: { type: String, default: '' },
  totalPages: { type: Number, default: 1 },
  changePage: { type: Function, required: true },
  formatDate: { type: Function, required: true },
  getInitials: { type: Function, required: true },
  handleDirectRegenerate: { type: Function, required: true },
  initiateStartEarly: { type: Function, required: true },
  isBorrowingService: { type: Function, required: true },
  isTicketHighlighted: { type: Function, required: true },
  openDetailsModal: { type: Function, required: true },
  openJobOrderDocument: { type: Function, required: true },
  openNotationModal: { type: Function, required: true },
  openRescheduleModal: { type: Function, required: true },
  setScheduleDateFilter: { type: Function, required: true },
  switchScheduledTab: { type: Function, required: true },
});
</script>
