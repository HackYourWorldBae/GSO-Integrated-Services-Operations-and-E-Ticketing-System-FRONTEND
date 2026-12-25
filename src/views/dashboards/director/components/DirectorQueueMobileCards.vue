<template>
        <!-- ======================= MOBILE CARDS VIEW ======================= -->
        <div class="md:hidden space-y-3.5">
          <div v-if="isLoading && currentTabTickets.length === 0" class="text-center py-10 bg-white rounded-2xl border border-slate-200">
            <svg class="animate-spin h-5 w-5 text-emerald-600 mx-auto mb-2" fill="none" viewBox="0 0 24 24">
              <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
              <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
            </svg>
            <p class="text-xs font-bold text-slate-400">Loading...</p>
          </div>

          <div v-else-if="paginatedTickets.length === 0" data-tour="director-empty-state" class="text-center py-10 bg-white rounded-2xl border border-slate-200 px-4">
            <p class="text-sm font-bold text-slate-600">No Tickets in {{ activeTabLabel }}</p>
            <p class="text-xs text-slate-400 mt-1">
              {{ emptyTabMessage }}
            </p>
            <button
              v-if="selectedCategory === 'job' && activeTab === 'dispatched' && selectedScheduleDateFilter !== SCHEDULE_DATE_FILTER.ALL"
              type="button"
              @click="setScheduleDateFilter(SCHEDULE_DATE_FILTER.ALL)"
              :class="[
                'mt-3 px-3.5 py-2 min-h-[36px] rounded-xl border text-xs font-bold transition-colors cursor-pointer',
                isLeau
                  ? 'bg-amber-50 hover:bg-amber-100 text-amber-800 border-amber-200'
                  : 'bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border-emerald-200'
              ]"
            >
              Show All Dates
            </button>
          </div>

          <div
            v-for="ticket in paginatedTickets"
            :key="ticket.id"
            :id="'mob-ticket-' + ticket.id"
            :class="[
              'bg-white rounded-xl border border-slate-200 hover:border-emerald-400 hover:shadow-sm transition-all cursor-pointer p-3.5 group active:scale-[0.99]',
              isTicketHighlighted(ticket) ? 'ring-2 ring-emerald-500 bg-emerald-50/40' : ''
            ]"
            @click="openDetailsModal(ticket)"
          >
            <!-- Header row: ID + requester -->
            <div class="flex items-center justify-between gap-2">
              <div class="flex items-center gap-2 min-w-0">
                <span class="text-base font-black text-slate-900 bg-slate-100 px-2.5 py-0.5 rounded-lg border border-slate-300 group-hover:bg-slate-200/90 group-hover:border-slate-400 transition-colors shrink-0 shadow-2xs tabular-nums">
                  #{{ ticket.ticketId }}
                </span>
                <span class="text-xs font-semibold text-slate-800 truncate">{{ ticket.requestedBy }}</span>
              </div>
              <span
                v-if="ticket.is_emergency"
                class="px-1.5 py-0.5 rounded bg-rose-100 text-rose-700 text-[9px] font-black uppercase tracking-wider shrink-0"
              >
                Urgent
              </span>
              <span
                v-if="ticket.is_escalated_to_director"
                class="px-1.5 py-0.5 rounded bg-purple-100 text-purple-800 border border-purple-200 text-[9px] font-black uppercase tracking-wider shrink-0 inline-flex items-center shadow-2xs"
              >
                {{ isFgmu ? 'With Director' : 'Director Review' }}
              </span>
              <span
                v-if="ticket.is_borrowing || isBorrowingService(ticket)"
                class="px-1.5 py-0.5 rounded bg-sky-100 text-sky-800 border border-sky-200 text-[9px] font-black uppercase tracking-wider shrink-0 inline-flex items-center gap-1 shadow-2xs"
                title="Borrowing Request"
              >
                <svg class="w-3 h-3 text-sky-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4"/></svg>
                <span>Borrowing</span>
              </span>
              <span
                v-if="isCollabTicket(ticket)"
                class="px-1.5 py-0.5 rounded bg-indigo-100 text-indigo-800 border border-indigo-200 text-[9px] font-black uppercase tracking-wider shrink-0 inline-flex items-center gap-1 shadow-2xs"
                title="Cross-Unit Collaboration Ticket"
              >
                <svg class="w-3 h-3 text-indigo-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"/></svg>
                <span>Collab</span>
              </span>
              <span
                v-if="ticket.required_materials_status === 'requestor_ready'"
                class="px-1.5 py-0.5 rounded bg-emerald-100 text-emerald-800 border border-emerald-200 text-[9px] font-black uppercase tracking-wider shrink-0 inline-flex items-center shadow-2xs"
                title="Requestor confirmed all required materials are available on-hand"
              >
                <span>Materials Ready</span>
              </span>
            </div>

            <!-- ================= JOB REQUEST DETAILS ================= -->
            <template v-if="selectedCategory === 'job'">
              <!-- Location & Attachments (Under Inspection, Pending, Delayed, Approved, Dispatched) -->
              <div
                v-if="['under_inspection', 'pending', 'delayed', 'approved', 'dispatched'].includes(activeTab)"
                class="mt-2 flex items-center justify-between text-xs text-slate-600"
              >
                <div class="flex items-center gap-1.5 truncate">
                  <svg xmlns="http://www.w3.org/2000/svg" class="h-3.5 w-3.5 text-slate-400 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                  </svg>
                  <span class="truncate">{{ ticket.location || 'Main Campus' }}{{ ticket.office_room ? ` (Rm ${ticket.office_room})` : '' }}</span>
                </div>
                <span v-if="ticket.attachments && ticket.attachments.length > 0" class="text-[10px] font-bold text-slate-400 shrink-0">
                  {{ ticket.attachments.length }} files
                </span>
              </div>

              <!-- Dispatched: Scheduled Date & Assigned Personnel -->
              <div v-if="activeTab === 'dispatched'" class="mt-2 flex items-center justify-between text-xs">
                <span class="text-slate-600 font-medium">Scheduled: <strong class="text-slate-900 font-bold ml-1">{{ formatDate(ticket.assignment?.implementation_date || ticket.implementation_date) }}</strong></span>
                <span class="px-2 py-0.5 rounded bg-slate-100 border border-slate-200 text-[10px] font-bold text-slate-700">
                  {{ getAssignedWorkers(ticket).length ? `${getAssignedWorkers(ticket).length} worker(s)` : (ticket.assignment?.personnel_name || 'Dispatched') }}
                </span>
              </div>

              <!-- Delayed Notice -->
              <div v-if="activeTab === 'delayed'" class="mt-2 p-2 rounded-xl bg-amber-50 border border-amber-200/80 text-xs">
                <div class="flex items-center gap-1.5 font-bold text-amber-900">
                  <svg class="w-3.5 h-3.5 text-amber-600 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                  <span class="truncate">{{ ticket.approval_delay_reason || 'Awaiting Procurement' }}</span>
                </div>
                <div
                  v-if="ticket.required_materials && ticket.required_materials.length > 0"
                  :class="[
                    'inline-flex items-center gap-1 mt-1 px-2 py-0.5 rounded-md text-[10px] font-bold border',
                    ticket.required_materials_status === 'requestor_ready'
                      ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                      : 'bg-amber-100/80 text-amber-900 border-amber-300'
                  ]"
                >
                  {{
                    ticket.required_materials_status === 'requestor_ready'
                      ? `Materials Confirmed (${ticket.required_materials.length})`
                      : `Materials Needed (${ticket.required_materials.length}) • Awaiting Requestor`
                  }}
                </div>
                <div v-if="ticket.delayed_by_first_name" class="text-[10px] text-amber-700 mt-0.5">
                  by {{ ticket.delayed_by_first_name }} {{ ticket.delayed_by_last_name }} &bull; {{ formatDate(ticket.approval_delayed_at) }}
                </div>
              </div>

              <!-- Work in Progress (Active): Elapsed Duration + Target Days -->
              <div v-if="activeTab === 'active'" class="mt-2 flex items-center justify-between text-xs">
                <span class="text-slate-600 font-medium">Elapsed: <strong class="text-emerald-700 font-bold ml-1">{{ liveWorkingDurations[ticket.id] || ticket.computed_working_duration || 'Counting...' }}</strong></span>
                <span class="px-2 py-0.5 rounded bg-slate-100 border border-slate-200 text-[10px] font-bold text-slate-700">
                  {{ ticket.working_days || ticket.assignment?.working_days || 1 }} Target {{ (ticket.working_days || ticket.assignment?.working_days || 1) === 1 ? 'Day' : 'Days' }}
                  <span v-if="ticket.extension_days > 0" class="text-amber-600 ml-0.5">+{{ ticket.extension_days }}d</span>
                </span>
              </div>
            </template>

            <!-- ================= BORROWING REQUEST DETAILS ================= -->
            <template v-else>
              <!-- Borrowing Item & Dates -->
              <div class="mt-2 p-2.5 rounded-xl bg-sky-50/70 border border-sky-200/70 text-xs space-y-1">
                <div class="flex items-center justify-between gap-2">
                  <span class="font-bold text-slate-900 truncate">{{ ticket.item_requested || ticket.item_name_requested || 'Tools / Equipment' }}</span>
                  <span class="text-[10px] text-sky-800 font-bold shrink-0">
                    Qty: {{ ticket.assigned_quantity || ticket.quantity_needed || ticket.quantity || 1 }}
                  </span>
                </div>
                <div class="flex items-center justify-between text-[11px] text-slate-600">
                  <span>Needed: <strong class="text-slate-800">{{ formatDate(ticket.date_needed || ticket.borrowing?.date_needed) }}</strong></span>
                  <span v-if="ticket.expected_return_date || ticket.borrowing?.expected_return_date">
                    Return: <strong class="text-slate-800">{{ formatDate(ticket.expected_return_date || ticket.borrowing?.expected_return_date) }}</strong>
                  </span>
                </div>
              </div>

              <!-- Borrowing Delayed Reason -->
              <div v-if="activeTab === 'delayed'" class="mt-2 p-2 rounded-xl bg-amber-50 border border-amber-200/80 text-xs">
                <div class="flex items-center gap-1.5 font-bold text-amber-900">
                  <svg class="w-3.5 h-3.5 text-amber-600 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                  <span class="truncate">{{ ticket.approval_delay_reason || 'Approval Delayed' }}</span>
                </div>
              </div>

              <!-- Borrowing Status Badge on Approved / Assigned / Return -->
              <div v-if="['approved', 'assigned', 'return'].includes(activeTab)" class="mt-2 flex items-center justify-between text-xs">
                <span class="text-slate-500 font-medium">Borrowing Status:</span>
                <span :class="['px-2 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider border shrink-0', borrowingStatusBadgeClass(ticket.borrowing_status || ticket.status)]">
                  {{ formatBorrowingStatus(ticket.borrowing_status || ticket.status) }}
                </span>
              </div>
            </template>

            <!-- Actions -->
            <div class="mt-2.5 pt-2 border-t border-slate-100 flex items-center justify-end gap-1.5 flex-wrap" @click.stop>
              <!-- Full Info always available -->
              <button
                @click="openDetailsModal(ticket)"
                class="px-3.5 py-1.5 min-h-[36px] rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-bold active:scale-95 transition-all touch-manipulation cursor-pointer flex items-center gap-1.5 shadow-2xs"
                title="View Full Ticket Details"
              >
                <svg xmlns="http://www.w3.org/2000/svg" class="h-3.5 w-3.5 text-emerald-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                </svg>
                <span>Full Info</span>
              </button>

              <!-- Director View Actions -->
              <template v-if="isDirector">
                <!-- Delay button (Job approval requests) -->
                <button
                  v-if="selectedCategory === 'job' && (activeTab === 'pending' || activeTab === 'under_inspection') && ticket.is_escalated_to_director"
                  @click="openDelayModal(ticket)"
                  class="px-2.5 py-1.5 min-h-[36px] rounded-lg border border-amber-300 bg-amber-50 text-amber-800 text-xs font-bold active:scale-95 transition-all touch-manipulation cursor-pointer flex items-center gap-1"
                  title="Delay Approval"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" class="h-3.5 w-3.5 text-amber-700" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  <span>Delay</span>
                </button>

                <!-- Inspection Result button -->
                <button
                  v-if="!ticket.is_borrowing && !isBorrowingService(ticket) && (activeTab === 'under_inspection' || activeTab === 'pending' || activeTab === 'delayed')"
                  @click="openOcularInspectionModal(ticket)"
                  class="px-2.5 py-1.5 min-h-[36px] rounded-lg border border-sky-300 bg-sky-50 text-sky-800 text-xs font-bold active:scale-95 transition-all touch-manipulation cursor-pointer flex items-center gap-1 shadow-2xs"
                  title="Update Requestor with Ocular Inspection Result"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" class="h-3.5 w-3.5 text-sky-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
                  </svg>
                  <span>Inspection Result</span>
                </button>

                <!-- Materials Needed button -->
                <button
                  v-if="!ticket.is_borrowing && !isBorrowingService(ticket) && (activeTab === 'under_inspection' || activeTab === 'pending' || activeTab === 'delayed')"
                  @click="openOcularMaterialsModal(ticket)"
                  class="px-2.5 py-1.5 min-h-[36px] rounded-lg border border-amber-300 bg-amber-50 text-amber-900 text-xs font-bold active:scale-95 transition-all touch-manipulation cursor-pointer flex items-center gap-1 shadow-2xs"
                  title="List needed materials from short/empty GSO inventory for the requestor"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" class="h-3.5 w-3.5 text-amber-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
                  </svg>
                  <span>{{ ticket.required_materials?.length ? `Materials (${ticket.required_materials.length})` : 'Materials Needed' }}</span>
                </button>

                <!-- Decline button -->
                <button
                  v-if="ticket.is_escalated_to_director && (activeTab === 'under_inspection' || activeTab === 'pending' || activeTab === 'delayed')"
                  @click="openDeclineModal(ticket)"
                  class="px-2.5 py-1.5 min-h-[36px] rounded-lg border border-rose-200 bg-rose-50/50 hover:bg-rose-100 text-rose-700 text-xs font-bold active:scale-95 transition-all touch-manipulation cursor-pointer flex items-center gap-1"
                  title="Decline Request"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" class="h-3.5 w-3.5 text-rose-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
                  </svg>
                  <span>Decline</span>
                </button>

                <!-- Approve button -->
                <button
                  v-if="ticket.is_escalated_to_director && (activeTab === 'under_inspection' || activeTab === 'pending' || activeTab === 'delayed')"
                  @click="initiateApproval(ticket)"
                  class="px-3.5 py-1.5 min-h-[36px] rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-black uppercase tracking-wider active:scale-95 transition-all touch-manipulation cursor-pointer flex items-center gap-1 shadow-sm"
                  title="Executive Approve Request"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" class="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M5 13l4 4L19 7" />
                  </svg>
                  <span>Approve</span>
                </button>
              </template>

              <!-- Non-Director Mobile Actions -->
              <template v-else>
                <!-- Job New Requests Actions -->
                <template v-if="selectedCategory === 'job' && (activeTab === 'new' || activeTab === 'new_requests')">
                  <button
                    @click="openSetForInspectionModal(ticket)"
                    class="px-3 py-1.5 min-h-[36px] rounded-lg border border-sky-300 bg-sky-50 text-sky-800 text-xs font-bold active:scale-95 transition-all touch-manipulation cursor-pointer flex items-center gap-1 shadow-2xs"
                    title="Set this new job request for ocular inspection"
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" class="h-3.5 w-3.5 text-sky-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
                    </svg>
                    <span>Set for Inspection</span>
                  </button>
                  <button @click="openDetailsModal(ticket)" class="px-2.5 py-1.5 min-h-[36px] rounded-lg border border-slate-300 bg-white text-slate-800 text-xs font-bold active:scale-95 transition-all touch-manipulation cursor-pointer">Details</button>
                  <button @click="openDelayModal(ticket)" class="px-2.5 py-1.5 min-h-[36px] rounded-lg border border-amber-300 bg-amber-50 text-amber-800 text-xs font-bold active:scale-95 transition-all touch-manipulation cursor-pointer">Delay</button>
                  <button @click="openDeclineModal(ticket)" class="px-2.5 py-1.5 min-h-[36px] rounded-lg border border-rose-200 bg-rose-50/50 text-rose-600 text-xs font-bold active:scale-95 transition-all touch-manipulation cursor-pointer">Decline</button>
                </template>

                <!-- Job Under Inspection Actions -->
                <template v-else-if="selectedCategory === 'job' && activeTab === 'under_inspection'">
                  <button
                    @click="openOcularInspectionModal(ticket)"
                    class="px-2.5 py-1.5 min-h-[36px] rounded-lg border border-sky-300 bg-sky-50 text-sky-800 text-xs font-bold active:scale-95 transition-all touch-manipulation cursor-pointer flex items-center gap-1 shadow-2xs"
                    title="Update Requestor with Ocular Inspection Result"
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" class="h-3.5 w-3.5 text-sky-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
                    </svg>
                    <span>Inspection Result</span>
                  </button>

                  <button
                    @click="openOcularMaterialsModal(ticket)"
                    class="px-2.5 py-1.5 min-h-[36px] rounded-lg border border-amber-300 bg-amber-50 text-amber-900 text-xs font-bold active:scale-95 transition-all touch-manipulation cursor-pointer flex items-center gap-1 shadow-2xs"
                    title="List needed materials from short/empty GSO inventory for the requestor"
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" class="h-3.5 w-3.5 text-amber-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
                    </svg>
                    <span>{{ ticket.required_materials?.length ? `Materials (${ticket.required_materials.length})` : 'Materials Needed' }}</span>
                  </button>

                  <button @click="revertToNewRequests(ticket)" class="px-2.5 py-1.5 min-h-[36px] rounded-lg border border-slate-200 bg-slate-50 text-slate-600 text-xs font-semibold active:scale-95 transition-all touch-manipulation cursor-pointer">Revert</button>

                  <button v-if="ticket.is_escalated_to_director" @click="openDeescalateModal(ticket)" class="px-2.5 py-1.5 min-h-[36px] rounded-lg border border-amber-300 bg-amber-50 text-amber-800 text-xs font-bold active:scale-95 transition-all touch-manipulation cursor-pointer">Recall</button>
                  <button v-if="!ticket.is_escalated_to_director" @click="openDelayModal(ticket)" class="px-2.5 py-1.5 min-h-[36px] rounded-lg border border-amber-300 bg-amber-50 text-amber-800 text-xs font-bold active:scale-95 transition-all touch-manipulation cursor-pointer">Delay</button>
                  <button @click="openDeclineModal(ticket)" class="px-2.5 py-1.5 min-h-[36px] rounded-lg border border-rose-200 bg-rose-50/50 text-rose-600 text-xs font-bold active:scale-95 transition-all touch-manipulation cursor-pointer">Decline</button>

                  <button
                    v-if="ticket.is_escalated_to_director"
                    disabled
                    class="px-3 py-1.5 min-h-[36px] rounded-lg border border-purple-200 bg-purple-50 text-purple-700 text-xs font-bold cursor-not-allowed opacity-80"
                  >
                    Awaiting Director's Approval
                  </button>
                  <button
                    v-else-if="isFgmu"
                    @click="canRequestApprovalOrDirectApprove(ticket) ? openEscalateModal(ticket) : promptOcularRequirement(ticket)"
                    :class="[
                      'px-3 py-1.5 min-h-[36px] rounded-lg border text-xs font-bold active:scale-95 transition-all touch-manipulation cursor-pointer flex items-center gap-1',
                      canRequestApprovalOrDirectApprove(ticket) ? 'border-purple-300 bg-purple-50 text-purple-800' : 'border-slate-200 bg-slate-100 text-slate-400'
                    ]"
                  >
                    <svg class="h-3.5 w-3.5" :class="canRequestApprovalOrDirectApprove(ticket) ? 'text-purple-700' : 'text-slate-400'" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 10l7-7m0 0l7 7m-7-7v18"/></svg>
                    <span>Request Director Approval</span>
                  </button>
                  <template v-else>
                    <button
                      @click="canRequestApprovalOrDirectApprove(ticket) ? openEscalateModal(ticket) : promptOcularRequirement(ticket)"
                      :class="[
                        'px-2.5 py-1.5 min-h-[36px] rounded-lg border text-xs font-bold active:scale-95 transition-all touch-manipulation cursor-pointer flex items-center gap-1',
                        canRequestApprovalOrDirectApprove(ticket) ? 'border-purple-300 bg-purple-50 text-purple-800' : 'border-slate-200 bg-slate-100 text-slate-400'
                      ]"
                    >
                      <svg class="h-3.5 w-3.5" :class="canRequestApprovalOrDirectApprove(ticket) ? 'text-purple-700' : 'text-slate-400'" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 10l7-7m0 0l7 7m-7-7v18"/></svg>
                      <span>Request Director Approval</span>
                    </button>
                    <button
                      @click="canRequestApprovalOrDirectApprove(ticket) ? initiateApproval(ticket) : promptOcularRequirement(ticket)"
                      :class="[
                        'px-3.5 py-1.5 min-h-[36px] rounded-lg text-white text-xs font-black uppercase tracking-wider active:scale-95 transition-all touch-manipulation cursor-pointer',
                        canRequestApprovalOrDirectApprove(ticket) ? 'bg-emerald-600 hover:bg-emerald-700' : 'bg-slate-300 text-slate-500'
                      ]"
                    >
                      Approve
                    </button>
                  </template>
                </template>

                <!-- Job Pending Actions -->
                <template v-else-if="selectedCategory === 'job' && activeTab === 'pending'">
                  <button
                    v-if="!ticket.is_borrowing && !isBorrowingService(ticket)"
                    @click="openOcularInspectionModal(ticket)"
                    class="px-2.5 py-1.5 min-h-[36px] rounded-lg border border-sky-300 bg-sky-50 text-sky-800 text-xs font-bold active:scale-95 transition-all touch-manipulation cursor-pointer flex items-center gap-1 shadow-2xs"
                    title="Update Requestor with Ocular Inspection Result"
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" class="h-3.5 w-3.5 text-sky-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
                    </svg>
                    <span>Inspection Result</span>
                  </button>

                  <button
                    v-if="!ticket.is_borrowing && !isBorrowingService(ticket)"
                    @click="openOcularMaterialsModal(ticket)"
                    class="px-2.5 py-1.5 min-h-[36px] rounded-lg border border-amber-300 bg-amber-50 text-amber-900 text-xs font-bold active:scale-95 transition-all touch-manipulation cursor-pointer flex items-center gap-1 shadow-2xs"
                    title="List needed materials from short/empty GSO inventory for the requestor"
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" class="h-3.5 w-3.5 text-amber-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
                    </svg>
                    <span>{{ ticket.required_materials?.length ? `Materials (${ticket.required_materials.length})` : 'Materials Needed' }}</span>
                  </button>

                  <!-- For LEAU: Request Director Approval button -->
                  <button
                    v-if="!ticket.is_escalated_to_director && !isFgmu"
                    @click="openEscalateModal(ticket)"
                    class="px-2.5 py-1.5 min-h-[36px] rounded-lg border border-purple-300 bg-purple-50 text-purple-800 text-xs font-bold active:scale-95 transition-all touch-manipulation cursor-pointer flex items-center gap-1"
                  >
                    <svg class="h-3.5 w-3.5 text-purple-700" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 10l7-7m0 0l7 7m-7-7v18"/></svg>
                    <span>Request Director Approval</span>
                  </button>
                  <button v-if="ticket.is_escalated_to_director" @click="openDeescalateModal(ticket)" class="px-2.5 py-1.5 min-h-[36px] rounded-lg border border-amber-300 bg-amber-50 text-amber-800 text-xs font-bold active:scale-95 transition-all touch-manipulation cursor-pointer">Recall</button>
                  <button v-if="!ticket.is_escalated_to_director" @click="openDelayModal(ticket)" class="px-2.5 py-1.5 min-h-[36px] rounded-lg border border-amber-300 bg-amber-50 text-amber-800 text-xs font-bold active:scale-95 transition-all touch-manipulation cursor-pointer">Delay</button>
                  <button @click="openDeclineModal(ticket)" class="px-2.5 py-1.5 min-h-[36px] rounded-lg border border-rose-200 bg-rose-50/50 text-rose-600 text-xs font-bold active:scale-95 transition-all touch-manipulation cursor-pointer">Decline</button>

                  <button
                    v-if="ticket.is_escalated_to_director"
                    disabled
                    class="px-3 py-1.5 min-h-[36px] rounded-lg border border-purple-200 bg-purple-50 text-purple-700 text-xs font-bold cursor-not-allowed opacity-80"
                  >
                    Awaiting Director's Approval
                  </button>
                  <button
                    v-else-if="isFgmu"
                    @click="openEscalateModal(ticket)"
                    class="px-3 py-1.5 min-h-[36px] rounded-lg border border-purple-300 bg-purple-50 text-purple-800 text-xs font-bold active:scale-95 transition-all touch-manipulation cursor-pointer flex items-center gap-1"
                  >
                    <svg class="h-3.5 w-3.5 text-purple-700" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 10l7-7m0 0l7 7m-7-7v18"/></svg>
                    <span>Request Director Approval</span>
                  </button>
                  <button
                    v-else
                    @click="initiateApproval(ticket)"
                    class="px-3.5 py-1.5 min-h-[36px] rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-black uppercase tracking-wider active:scale-95 transition-all touch-manipulation cursor-pointer"
                  >
                    Approve
                  </button>
                </template>

                <!-- Job Delayed Actions -->
                <template v-else-if="selectedCategory === 'job' && activeTab === 'delayed'">
                  <button
                    v-if="!ticket.is_borrowing && !isBorrowingService(ticket)"
                    @click="openOcularInspectionModal(ticket)"
                    class="px-2.5 py-1.5 min-h-[36px] rounded-lg border border-sky-300 bg-sky-50 text-sky-800 text-xs font-bold active:scale-95 transition-all touch-manipulation cursor-pointer flex items-center gap-1 shadow-2xs"
                    title="Update Requestor with Ocular Inspection Result"
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" class="h-3.5 w-3.5 text-sky-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
                    </svg>
                    <span>Inspection Result</span>
                  </button>
                  <button
                    v-if="!ticket.is_borrowing && !isBorrowingService(ticket)"
                    @click="openOcularMaterialsModal(ticket)"
                    class="px-2.5 py-1.5 min-h-[36px] rounded-lg border border-amber-300 bg-amber-50 text-amber-900 text-xs font-bold active:scale-95 transition-all touch-manipulation cursor-pointer flex items-center gap-1 shadow-2xs"
                    title="List needed materials from short/empty GSO inventory for the requestor"
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" class="h-3.5 w-3.5 text-amber-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
                    </svg>
                    <span>{{ ticket.required_materials?.length ? `Materials (${ticket.required_materials.length})` : 'Materials Needed' }}</span>
                  </button>
                  <button @click="openDeclineModal(ticket)" class="px-3 py-1.5 min-h-[36px] rounded-lg border border-rose-200 bg-rose-50/50 text-rose-600 text-xs font-bold active:scale-95 transition-all touch-manipulation cursor-pointer">Decline</button>
                  <button
                    v-if="ticket.is_escalated_to_director"
                    disabled
                    class="px-3 py-1.5 min-h-[36px] rounded-lg border border-purple-200 bg-purple-50 text-purple-700 text-xs font-bold cursor-not-allowed opacity-80"
                  >
                    Awaiting Director's Approval
                  </button>
                  <button
                    v-else-if="isFgmu"
                    @click="openEscalateModal(ticket)"
                    class="px-3 py-1.5 min-h-[36px] rounded-lg border border-purple-300 bg-purple-50 text-purple-800 text-xs font-bold active:scale-95 transition-all touch-manipulation cursor-pointer flex items-center gap-1"
                  >
                    <svg class="h-3.5 w-3.5 text-purple-700" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 10l7-7m0 0l7 7m-7-7v18"/></svg>
                    <span>Request Director Approval</span>
                  </button>
                  <button v-else @click="initiateApproval(ticket)" class="px-3.5 py-1.5 min-h-[36px] rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-black uppercase tracking-wider active:scale-95 transition-all touch-manipulation cursor-pointer">Approve</button>
                </template>

                <!-- Job Dispatched Actions -->
                <template v-else-if="selectedCategory === 'job' && activeTab === 'dispatched'">
                  <button
                    @click="openRescheduleModal(ticket)"
                    class="px-2.5 py-1.5 min-h-[36px] rounded-lg border border-blue-200 bg-blue-50 text-blue-700 text-xs font-bold active:scale-95 transition-all touch-manipulation cursor-pointer flex items-center gap-1"
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" class="h-3.5 w-3.5 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                    </svg>
                    <span>Reschedule</span>
                  </button>
                  <button
                    @click="openNotationModal(ticket)"
                    class="px-2.5 py-1.5 min-h-[36px] rounded-lg border border-indigo-200 bg-indigo-50 text-indigo-700 text-xs font-bold active:scale-95 transition-all touch-manipulation cursor-pointer flex items-center gap-1"
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" class="h-3.5 w-3.5 text-indigo-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                    </svg>
                    <span>Update</span>
                  </button>
                </template>

                <!-- Job Active Actions -->
                <template v-else-if="selectedCategory === 'job' && activeTab === 'active'">
                  <button
                    @click="openNotationModal(ticket)"
                    class="px-2.5 py-1.5 min-h-[36px] rounded-lg border border-indigo-200 bg-indigo-50 text-indigo-700 text-xs font-bold active:scale-95 transition-all touch-manipulation cursor-pointer flex items-center gap-1"
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" class="h-3.5 w-3.5 text-indigo-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                    </svg>
                    <span>Update</span>
                  </button>
                  <button @click="openExtensionModal(ticket)" class="px-3.5 py-1.5 min-h-[36px] rounded-lg bg-amber-600 hover:bg-amber-700 text-white text-xs font-black uppercase tracking-wider active:scale-95 transition-all touch-manipulation cursor-pointer">Extend</button>
                </template>

                <!-- Borrowing Pending & Delayed Actions -->
                <template v-else-if="selectedCategory === 'borrowing' && (activeTab === 'pending' || activeTab === 'delayed')">
                  <button v-if="ticket.is_escalated_to_director" @click="openDeescalateModal(ticket)" class="px-2.5 py-1.5 min-h-[36px] rounded-lg border border-amber-300 bg-amber-50 text-amber-800 text-xs font-bold active:scale-95 transition-all touch-manipulation cursor-pointer">Recall</button>
                  <button @click="openDeclineModal(ticket)" class="px-2.5 py-1.5 min-h-[36px] rounded-lg border border-rose-200 bg-rose-50/50 text-rose-600 text-xs font-bold active:scale-95 transition-all touch-manipulation cursor-pointer">Decline</button>
                  <button
                    v-if="ticket.is_escalated_to_director"
                    disabled
                    class="px-3 py-1.5 min-h-[36px] rounded-lg border border-purple-200 bg-purple-50 text-purple-700 text-xs font-bold cursor-not-allowed opacity-80"
                  >
                    Awaiting Director's Approval
                  </button>
                  <button
                    v-else-if="isFgmu"
                    @click="openEscalateModal(ticket)"
                    class="px-3 py-1.5 min-h-[36px] rounded-lg border border-purple-300 bg-purple-50 text-purple-800 text-xs font-bold active:scale-95 transition-all touch-manipulation cursor-pointer flex items-center gap-1"
                  >
                    <svg class="h-3.5 w-3.5 text-purple-700" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 10l7-7m0 0l7 7m-7-7v18"/></svg>
                    <span>Request Director Approval</span>
                  </button>
                  <template v-else>
                    <button
                      @click="openEscalateModal(ticket)"
                      class="px-3 py-1.5 min-h-[36px] rounded-lg border border-purple-300 bg-purple-50 text-purple-800 text-xs font-bold active:scale-95 transition-all touch-manipulation cursor-pointer flex items-center gap-1"
                    >
                      <svg class="h-3.5 w-3.5 text-purple-700" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 10l7-7m0 0l7 7m-7-7v18"/></svg>
                      <span>Request Director Approval</span>
                    </button>
                    <button
                      @click="initiateApproval(ticket)"
                      class="px-3.5 py-1.5 min-h-[36px] rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-black uppercase tracking-wider active:scale-95 transition-all touch-manipulation cursor-pointer"
                    >
                      Approve
                    </button>
                  </template>
                </template>
              </template>
            </div>
          </div>

          <!-- Mobile Pagination Footer -->
          <div v-if="filteredTickets.length > 0" class="p-3.5 bg-white rounded-xl border border-slate-200 flex flex-col gap-2.5 text-xs text-slate-500">
            <div class="text-center font-medium">
              Showing <span class="font-bold text-slate-800">{{ paginationRange.start }}</span> to <span class="font-bold text-slate-800">{{ paginationRange.end }}</span> of <span class="font-bold text-slate-800">{{ filteredTickets.length }}</span> tickets
            </div>
            <div class="flex items-center justify-center gap-2">
              <button
                @click="changePage(currentPage - 1)"
                :disabled="currentPage === 1"
                class="flex-1 py-2 min-h-[40px] rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 disabled:opacity-40 disabled:cursor-not-allowed font-bold touch-manipulation flex items-center justify-center"
              >
                Previous
              </button>
              <div class="px-3 py-2 font-bold text-slate-700 min-w-[70px] text-center">
                {{ currentPage }} / {{ totalPages }}
              </div>
              <button
                @click="changePage(currentPage + 1)"
                :disabled="currentPage === totalPages"
                class="flex-1 py-2 min-h-[40px] rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 disabled:opacity-40 disabled:cursor-not-allowed font-bold touch-manipulation flex items-center justify-center"
              >
                Next
              </button>
            </div>
          </div>
        </div>
</template>

<script setup>
import { SCHEDULE_DATE_FILTER } from '@/utils/scheduleDateFilter';

defineProps({
  activeTab: { type: String, required: true },
  activeTabLabel: { type: String, required: true },
  borrowingStatusBadgeClass: { type: Function, required: true },
  canRequestApprovalOrDirectApprove: { type: Function, required: true },
  changePage: { type: Function, required: true },
  currentPage: { type: Number, default: 1 },
  currentTabTickets: { type: Array, default: () => [] },
  emptyTabMessage: { type: String, default: '' },
  filteredTickets: { type: Array, default: () => [] },
  formatBorrowingStatus: { type: Function, required: true },
  formatDate: { type: Function, required: true },
  initiateApproval: { type: Function, required: true },
  isBorrowingService: { type: Function, required: true },
  isCollabTicket: { type: Function, required: true },
  isDirector: Boolean,
  isFgmu: Boolean,
  isLeau: Boolean,
  isLoading: Boolean,
  isTicketHighlighted: { type: Function, required: true },
  liveWorkingDurations: { type: Object, default: () => ({}) },
  openDeclineModal: { type: Function, required: true },
  openDeescalateModal: { type: Function, required: true },
  openDelayModal: { type: Function, required: true },
  openDetailsModal: { type: Function, required: true },
  openEscalateModal: { type: Function, required: true },
  openExtensionModal: { type: Function, required: true },
  openNotationModal: { type: Function, required: true },
  openOcularInspectionModal: { type: Function, required: true },
  openOcularMaterialsModal: { type: Function, required: true },
  openRescheduleModal: { type: Function, required: true },
  openSetForInspectionModal: { type: Function, required: true },
  paginatedTickets: { type: Array, default: () => [] },
  paginationRange: { type: Object, required: true },
  promptOcularRequirement: { type: Function, required: true },
  revertToNewRequests: { type: Function, required: true },
  selectedCategory: { type: String, required: true },
  selectedScheduleDateFilter: { type: String, default: 'all' },
  setScheduleDateFilter: { type: Function, required: true },
  totalPages: { type: Number, default: 1 },
});
</script>
