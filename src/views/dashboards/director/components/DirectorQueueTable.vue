<template>
        <!-- ======================= DESKTOP TABULAR VIEW ======================= -->
        <div data-tour="director-queues-table" class="hidden md:block bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
          <div class="overflow-x-auto">
            <table class="w-full text-left border-collapse">
              <thead>
                <tr class="bg-slate-50 border-b border-slate-200 text-slate-700 text-xs sm:text-sm font-black uppercase tracking-wider">
                  <th class="px-4 py-3 text-slate-700">Ticket Ref</th>
                  <th class="px-3 py-3 text-slate-700">Requester</th>
                  <th v-if="selectedCategory === 'job'" class="px-3 py-3 text-slate-700">Location</th>
                  <th v-if="activeTab === 'delayed'" class="px-3 py-3 text-amber-800">Delay Reason</th>
                  <th v-if="selectedCategory === 'job' && (activeTab === 'pending' || activeTab === 'under_inspection' || activeTab === 'new' || activeTab === 'new_requests')" class="px-2 py-3 text-slate-700 text-center">Files</th>
                  <th v-if="selectedCategory === 'job' && activeTab === 'dispatched'" class="px-3 py-3 text-slate-700">Scheduled Date &amp; Staff</th>
                  <th v-if="selectedCategory === 'job' && activeTab === 'active'" class="px-3 py-3 text-slate-700">Elapsed Duration</th>
                  <th v-if="selectedCategory === 'borrowing'" class="px-3 py-3 text-slate-700">Item Requested</th>
                  <th v-if="selectedCategory === 'borrowing'" class="px-3 py-3 text-slate-700">Date Needed</th>
                  <th class="px-3 py-3 text-slate-700 text-right">Actions</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-slate-200 border-b border-slate-200">
                <!-- Loading State -->
                <tr v-if="isLoading && currentTabTickets.length === 0">
                  <td colspan="9" class="py-16 text-center">
                    <div class="inline-flex items-center gap-3 px-4 py-2 rounded-full bg-slate-50 border border-slate-200 text-slate-500 text-xs font-semibold">
                      <svg class="animate-spin h-4 w-4 text-emerald-600" fill="none" viewBox="0 0 24 24">
                        <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                        <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                      </svg>
                      Loading queue data...
                    </div>
                  </td>
                </tr>

                <!-- Empty State -->
                <tr v-else-if="paginatedTickets.length === 0" data-tour="director-empty-state">
                  <td colspan="9" class="py-16 text-center">
                    <div class="max-w-sm mx-auto flex flex-col items-center">
                      <div class="h-12 w-12 rounded-2xl bg-slate-100 flex items-center justify-center text-slate-400 mb-3">
                        <svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7" />
                        </svg>
                      </div>
                      <p class="text-sm font-bold text-slate-700">No Tickets in {{ activeTabLabel }}</p>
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
                  </td>
                </tr>

                <!-- Data Rows with Enhanced Hover Feedback & Click Instruction -->
                <tr
                  v-for="ticket in paginatedTickets"
                  :key="ticket.id"
                  :id="'ticket-' + ticket.id"
                  :class="[
                    'hover:bg-emerald-50/50 hover:shadow-xs transition-all duration-150 group cursor-pointer relative',
                    isTicketHighlighted(ticket) ? 'bg-emerald-50/80 ring-2 ring-emerald-500' : ''
                  ]"
                  @click="openDetailsModal(ticket)"
                >
                  <!-- Ticket Reference -->
                  <td class="px-4 py-2.5 whitespace-nowrap relative">
                    <span class="absolute left-0 top-2 bottom-2 w-1 rounded-r-sm bg-emerald-500 opacity-0 group-hover:opacity-100 transition-opacity duration-150"></span>
                    <div class="relative inline-flex items-center gap-1.5 flex-wrap">
                      <div class="text-base font-black text-slate-900 bg-slate-100 px-3 py-1 rounded-lg border border-slate-300 inline-flex items-center group-hover:bg-slate-200/90 group-hover:border-slate-400 transition-all duration-150 shadow-2xs tabular-nums">
                        #{{ ticket.ticketId }}
                      </div>
                      <span
                        v-if="ticket.is_emergency"
                        class="px-1.5 py-0.5 rounded bg-rose-100 text-rose-700 text-[9px] font-black uppercase tracking-wider"
                      >
                        Urgent
                      </span>
                      <span
                        v-if="ticket.is_escalated_to_director"
                        class="px-1.5 py-0.5 rounded bg-purple-100 text-purple-800 border border-purple-200 text-[9px] font-black uppercase tracking-wider inline-flex items-center shadow-2xs"
                        :title="ticket.escalation_reason ? (isFgmu ? 'With Director: ' : 'Escalated to Director: ') + ticket.escalation_reason : (isFgmu ? 'With Director for Approval' : 'Escalated to Director for Approval')"
                      >
                        {{ isFgmu ? 'With Director' : 'Director Review' }}
                      </span>
                      <span
                        v-if="ticket.is_borrowing || isBorrowingService(ticket)"
                        class="px-1.5 py-0.5 rounded bg-sky-100 text-sky-800 border border-sky-200 text-[9px] font-black uppercase tracking-wider inline-flex items-center gap-1 shadow-2xs"
                        title="Borrowing Request"
                      >
                        <svg class="w-3 h-3 text-sky-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4"/></svg>
                        <span>Borrowing</span>
                      </span>
                      <span
                        v-if="isCollabTicket(ticket)"
                        class="px-1.5 py-0.5 rounded bg-indigo-100 text-indigo-800 border border-indigo-200 text-[9px] font-black uppercase tracking-wider inline-flex items-center gap-1 shadow-2xs"
                        title="Cross-Unit Collaboration Ticket"
                      >
                        <svg class="w-3 h-3 text-indigo-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"/></svg>
                        <span>Collab</span>
                      </span>
                      <span
                        v-if="ticket.required_materials_status === 'requestor_ready'"
                        class="px-1.5 py-0.5 rounded bg-emerald-100 text-emerald-800 border border-emerald-200 text-[9px] font-black uppercase tracking-wider inline-flex items-center gap-1 shadow-2xs"
                        title="Requestor confirmed all required materials are available on-hand"
                      >
                        <span>Materials Ready</span>
                      </span>
                    </div>
                  </td>

                  <!-- Requester -->
                  <td class="px-3 py-2.5">
                    <div class="flex items-center gap-2">
                      <div class="w-7 h-7 rounded-full bg-slate-100 border border-slate-200 text-slate-600 text-[10px] font-bold flex items-center justify-center shrink-0">
                        {{ getInitials(ticket.requestedBy) }}
                      </div>
                      <span class="text-xs font-semibold text-slate-800 truncate max-w-[140px]">{{ ticket.requestedBy }}</span>
                    </div>
                  </td>

                  <!-- Location (Job Requests) -->
                  <td v-if="selectedCategory === 'job'" class="px-3 py-2.5 whitespace-nowrap">
                    <div class="text-xs font-semibold text-slate-700">{{ ticket.location || 'Main Campus' }}</div>
                    <div class="text-[10px] text-slate-400">{{ ticket.office_room ? `Rm ${ticket.office_room}` : '—' }}</div>
                  </td>

                  <!-- Delayed: Reason -->
                  <td v-if="activeTab === 'delayed'" class="px-3 py-2.5">
                    <div class="flex flex-col gap-1 max-w-xs">
                      <span class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-amber-50 text-amber-900 border border-amber-200 text-xs font-bold shadow-2xs">
                        <svg class="w-3.5 h-3.5 text-amber-600 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                        <span class="truncate">{{ ticket.approval_delay_reason || 'Awaiting Procurement' }}</span>
                      </span>
                      <span
                        v-if="ticket.required_materials && ticket.required_materials.length > 0"
                        :class="[
                          'inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-bold w-fit border',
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
                      </span>
                      <span v-if="ticket.delayed_by_first_name" class="text-[10px] text-slate-400 pl-0.5">
                        Flagged by {{ ticket.delayed_by_first_name }} {{ ticket.delayed_by_last_name }}
                      </span>
                    </div>
                  </td>

                  <!-- Pending / Under Inspection / New: Files (Job Requests) -->
                  <td v-if="selectedCategory === 'job' && (activeTab === 'pending' || activeTab === 'under_inspection' || activeTab === 'new' || activeTab === 'new_requests')" class="px-2 py-2.5 text-center">
                    <span
                      v-if="ticket.attachments && ticket.attachments.length > 0"
                      class="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 text-[10px] font-bold border border-slate-200 hover:bg-emerald-50 hover:text-emerald-700 transition-colors cursor-pointer"
                      @click.stop="openDetailsModal(ticket)"
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" class="h-3 w-3 text-emerald-500" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15.172 7l-6.586 6.586a2 2 0 102.828 2.828l6.414-6.586a4 4 0 00-5.656-5.656l-6.415 6.585a6 6 0 108.486 8.486L20.5 13" /></svg>
                      {{ ticket.attachments.length }}
                    </span>
                    <span v-else class="text-[10px] text-slate-300">—</span>
                  </td>

                  <!-- Dispatched: Scheduled Date & Personnel (Job Requests) -->
                  <td v-if="selectedCategory === 'job' && activeTab === 'dispatched'" class="px-3 py-2.5 whitespace-nowrap">
                    <div class="text-xs font-bold text-slate-800">
                      {{ formatDate(ticket.assignment?.implementation_date || ticket.implementation_date) }}
                    </div>
                    <div class="text-[10px] text-slate-500 font-medium">
                      {{ getAssignedWorkers(ticket).length ? `${getAssignedWorkers(ticket).length} worker(s) assigned` : (ticket.assignment?.personnel_name || 'Dispatched') }}
                    </div>
                  </td>

                  <!-- Active: Elapsed Duration & Target Days (Job Requests) -->
                  <td v-if="selectedCategory === 'job' && activeTab === 'active'" class="px-3 py-2.5 whitespace-nowrap">
                    <div class="flex items-center gap-2.5">
                      <div>
                        <div class="text-xs font-bold text-slate-900">{{ liveWorkingDurations[ticket.id] || ticket.computed_working_duration || 'Counting...' }}</div>
                        <div class="text-[9px] text-emerald-600 font-semibold">Work hrs only</div>
                      </div>
                      <span class="inline-flex items-center px-2 py-0.5 rounded-md bg-slate-100 border border-slate-200 text-[10px] font-bold text-slate-700 shrink-0" title="Target Duration">
                        <svg xmlns="http://www.w3.org/2000/svg" class="h-3 w-3 mr-1 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                        </svg>
                        {{ ticket.working_days || ticket.assignment?.working_days || 1 }} Target {{ (ticket.working_days || ticket.assignment?.working_days || 1) === 1 ? 'Day' : 'Days' }}
                        <span v-if="ticket.extension_days > 0" class="ml-1 text-amber-600 font-black">+{{ ticket.extension_days }}d</span>
                      </span>
                    </div>
                  </td>

                  <!-- Borrowing: Item Requested -->
                  <td v-if="selectedCategory === 'borrowing'" class="px-3 py-2.5">
                    <div class="text-xs font-black text-slate-900 truncate max-w-[200px]" :title="ticket.item_requested || ticket.item_name_requested || ticket.borrowing?.item_name_requested || 'Tools / Equipment'">
                      {{ ticket.item_requested || ticket.item_name_requested || ticket.borrowing?.item_name_requested || 'Tools / Equipment' }}
                      <span v-if="ticket.item_model || ticket.item_model_requested" class="font-semibold text-slate-500">({{ ticket.item_model || ticket.item_model_requested }})</span>
                    </div>
                    <div class="text-[10px] text-sky-700 font-semibold">
                      Qty: {{ ticket.quantity_needed || ticket.quantity || ticket.borrowing?.quantity_needed || 1 }}
                    </div>
                  </td>

                  <!-- Borrowing: Schedule & Return -->
                  <td v-if="selectedCategory === 'borrowing'" class="px-3 py-2.5 whitespace-nowrap">
                    <div class="text-xs font-semibold text-slate-800">
                      {{ formatDate(ticket.date_needed || ticket.borrowing?.date_needed) }}
                    </div>
                    <div v-if="ticket.expected_return_date || ticket.borrowing?.expected_return_date" class="text-[10px] text-slate-400">
                      Until: {{ formatDate(ticket.expected_return_date || ticket.borrowing?.expected_return_date) }}
                    </div>
                  </td>

                  <!-- Actions -->
                  <td class="px-3 py-3 whitespace-nowrap text-right" @click.stop>
                    <!-- Director View: Full Info + Delay (escalated pending) + Decline + Approve -->
                    <template v-if="isDirector">
                      <div class="flex items-center justify-end gap-2 flex-wrap">
                        <button
                          @click="openDetailsModal(ticket)"
                          class="px-3.5 py-2 min-h-[44px] rounded-xl border border-slate-300 bg-white hover:border-emerald-500 hover:bg-emerald-50 text-slate-800 hover:text-emerald-900 text-xs sm:text-sm font-bold transition-all flex items-center gap-1.5 shadow-2xs cursor-pointer select-none"
                          title="View Full Ticket Details"
                        >
                          <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4 text-emerald-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                          </svg>
                          <span>Full Info</span>
                        </button>

                        <button
                          v-if="ticket.is_escalated_to_director && (activeTab === 'pending' || activeTab === 'under_inspection')"
                          data-tour="director-btn-delay"
                          @click="openDelayModal(ticket)"
                          class="px-3.5 py-2 min-h-[44px] rounded-xl border border-amber-300 bg-amber-50 hover:bg-amber-100 text-amber-800 text-xs sm:text-sm font-bold transition-all flex items-center gap-1.5 shadow-2xs cursor-pointer active:scale-95"
                          title="Delay Approval"
                        >
                          <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4 text-amber-700" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                          </svg>
                          <span>Delay</span>
                        </button>

                        <button
                          v-if="!ticket.is_borrowing && !isBorrowingService(ticket) && (activeTab === 'under_inspection' || activeTab === 'pending' || activeTab === 'delayed')"
                          @click="openOcularInspectionModal(ticket)"
                          class="px-3.5 py-2 min-h-[44px] rounded-xl border border-sky-300 bg-sky-50 hover:bg-sky-100 text-sky-800 text-xs sm:text-sm font-bold transition-all flex items-center gap-1.5 shadow-2xs cursor-pointer active:scale-95"
                          title="Update Requestor with Ocular Inspection Result"
                        >
                          <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4 text-sky-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
                          </svg>
                          <span>Inspection Result</span>
                        </button>

                        <button
                          v-if="!ticket.is_borrowing && !isBorrowingService(ticket) && (activeTab === 'under_inspection' || activeTab === 'pending' || activeTab === 'delayed')"
                          @click="openOcularMaterialsModal(ticket)"
                          class="px-3.5 py-2 min-h-[44px] rounded-xl border border-amber-300 bg-amber-50 hover:bg-amber-100 text-amber-900 text-xs sm:text-sm font-bold transition-all flex items-center gap-1.5 shadow-2xs cursor-pointer active:scale-95"
                          title="List needed materials from short/empty GSO inventory for the requestor"
                        >
                          <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4 text-amber-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
                          </svg>
                          <span>{{ ticket.required_materials?.length ? `Materials (${ticket.required_materials.length})` : 'Materials Needed' }}</span>
                        </button>

                        <button
                          v-if="ticket.is_escalated_to_director && (activeTab === 'under_inspection' || activeTab === 'pending' || activeTab === 'delayed')"
                          data-tour="director-btn-decline"
                          @click="openDeclineModal(ticket)"
                          class="px-3 py-2 min-h-[44px] rounded-xl border border-rose-200 bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs sm:text-sm font-bold transition-all flex items-center gap-1.5 shadow-2xs cursor-pointer active:scale-95"
                          title="Decline Request"
                        >
                          <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4 text-rose-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
                          </svg>
                          <span>Decline</span>
                        </button>

                        <button
                          v-if="ticket.is_escalated_to_director && (activeTab === 'under_inspection' || activeTab === 'pending' || activeTab === 'delayed')"
                          data-tour="director-btn-approve"
                          @click="initiateApproval(ticket)"
                          class="px-4 py-2 min-h-[44px] rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs sm:text-sm font-black uppercase tracking-wider shadow-sm transition-all flex items-center gap-1.5 cursor-pointer active:scale-95"
                          title="Executive Approve Request"
                        >
                          <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M5 13l4 4L19 7" />
                          </svg>
                          <span>Approve</span>
                        </button>
                      </div>
                    </template>

                    <!-- Non-Director (Unit Head / Staff / Admin) Actions -->
                    <template v-else>
                      <!-- New Requests Tab Actions -->
                      <div v-if="activeTab === 'new' || activeTab === 'new_requests'" class="flex items-center justify-end gap-2 flex-wrap">
                        <button
                          @click="openSetForInspectionModal(ticket)"
                          class="px-3.5 py-2 min-h-[44px] rounded-xl border border-sky-300 bg-sky-50 hover:bg-sky-100 text-sky-800 text-xs sm:text-sm font-bold transition-all flex items-center gap-1.5 shadow-2xs cursor-pointer active:scale-95"
                          title="Set this new job request for ocular inspection"
                        >
                          <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4 text-sky-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
                          </svg>
                          <span>Set for Inspection</span>
                        </button>

                        <button
                          @click="openDetailsModal(ticket)"
                          class="px-3.5 py-2 min-h-[44px] rounded-xl border border-slate-300 bg-white hover:border-emerald-500 hover:bg-emerald-50 text-slate-800 hover:text-emerald-900 text-xs sm:text-sm font-bold transition-all flex items-center gap-1.5 shadow-2xs cursor-pointer select-none"
                          title="View Details"
                        >
                          <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4 text-emerald-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                          </svg>
                          <span>View Details</span>
                        </button>

                        <button
                          data-tour="director-btn-delay"
                          @click="openDelayModal(ticket)"
                          class="px-3.5 py-2 min-h-[44px] rounded-xl border border-amber-300 bg-amber-50 hover:bg-amber-100 text-amber-800 text-xs sm:text-sm font-bold transition-all flex items-center gap-1.5 shadow-2xs cursor-pointer active:scale-95"
                          title="Delay Approval"
                        >
                          <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4 text-amber-700" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                          </svg>
                          <span>Delay</span>
                        </button>

                        <button
                          @click="openDeclineModal(ticket)"
                          class="px-3 py-2 min-h-[44px] rounded-xl border border-rose-200 bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs sm:text-sm font-bold transition-all flex items-center gap-1.5 shadow-2xs cursor-pointer active:scale-95"
                          title="Decline Request"
                        >
                          <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4 text-rose-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
                          </svg>
                          <span>Decline</span>
                        </button>
                      </div>

                      <!-- Under Inspection Tab Actions -->
                      <div v-else-if="activeTab === 'under_inspection'" class="flex items-center justify-end gap-2 flex-wrap">
                        <button
                          @click="openOcularInspectionModal(ticket)"
                          class="px-3.5 py-2 min-h-[44px] rounded-xl border border-sky-300 bg-sky-50 hover:bg-sky-100 text-sky-800 text-xs sm:text-sm font-bold transition-all flex items-center gap-1.5 shadow-2xs cursor-pointer active:scale-95"
                          title="Update Requestor with Ocular Inspection Result"
                        >
                          <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4 text-sky-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
                          </svg>
                          <span>Inspection Result</span>
                        </button>

                        <button
                          @click="openOcularMaterialsModal(ticket)"
                          class="px-3.5 py-2 min-h-[44px] rounded-xl border border-amber-300 bg-amber-50 hover:bg-amber-100 text-amber-900 text-xs sm:text-sm font-bold transition-all flex items-center gap-1.5 shadow-2xs cursor-pointer active:scale-95"
                          title="List needed materials from short/empty GSO inventory for the requestor"
                        >
                          <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4 text-amber-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
                          </svg>
                          <span>{{ ticket.required_materials?.length ? `Materials (${ticket.required_materials.length})` : 'Materials Needed' }}</span>
                        </button>

                        <button
                          @click="openDetailsModal(ticket)"
                          class="px-3.5 py-2 min-h-[44px] rounded-xl border border-slate-300 bg-white hover:border-emerald-500 hover:bg-emerald-50 text-slate-800 hover:text-emerald-900 text-xs sm:text-sm font-bold transition-all flex items-center gap-1.5 shadow-2xs cursor-pointer select-none"
                          title="View Details"
                        >
                          <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4 text-emerald-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                          </svg>
                          <span>View Details</span>
                        </button>

                        <button
                          @click="revertToNewRequests(ticket)"
                          class="px-2.5 py-2 min-h-[44px] rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-600 hover:text-slate-800 text-xs font-semibold transition-all flex items-center gap-1 shadow-2xs cursor-pointer active:scale-95"
                          title="Revert ticket back to New Requests queue"
                        >
                          <svg class="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 10h10a5 5 0 015 5v2m0 0l-4-4m4 4l4-4" />
                          </svg>
                          <span>Revert</span>
                        </button>

                        <button
                          data-tour="director-btn-delay"
                          @click="openDelayModal(ticket)"
                          class="px-3.5 py-2 min-h-[44px] rounded-xl border border-amber-300 bg-amber-50 hover:bg-amber-100 text-amber-800 text-xs sm:text-sm font-bold transition-all flex items-center gap-1.5 shadow-2xs cursor-pointer active:scale-95"
                          title="Delay Approval"
                        >
                          <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4 text-amber-700" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                          </svg>
                          <span>Delay</span>
                        </button>

                        <button
                          @click="openDeclineModal(ticket)"
                          class="px-3 py-2 min-h-[44px] rounded-xl border border-rose-200 bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs sm:text-sm font-bold transition-all flex items-center gap-1.5 shadow-2xs cursor-pointer active:scale-95"
                          title="Decline Request"
                        >
                          <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4 text-rose-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
                          </svg>
                          <span>Decline</span>
                        </button>

                        <!-- For FGMU: Request Director Approval -->
                        <button
                          v-if="isFgmu"
                          @click="canRequestApprovalOrDirectApprove(ticket) ? openEscalateModal(ticket) : promptOcularRequirement(ticket)"
                          :class="[
                            'px-3.5 py-2 min-h-[44px] rounded-xl border text-xs sm:text-sm font-bold transition-all flex items-center gap-1.5 shadow-2xs',
                            canRequestApprovalOrDirectApprove(ticket)
                              ? 'border-purple-300 bg-purple-50 hover:bg-purple-100 text-purple-800 cursor-pointer active:scale-95'
                              : 'border-slate-200 bg-slate-100 text-slate-400 cursor-pointer opacity-75'
                          ]"
                          :title="canRequestApprovalOrDirectApprove(ticket) ? 'Request Director Approval' : 'Inspection result or materials needed required before requesting approval'"
                        >
                          <svg class="h-4 w-4" :class="canRequestApprovalOrDirectApprove(ticket) ? 'text-purple-700' : 'text-slate-400'" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 10l7-7m0 0l7 7m-7-7v18"/></svg>
                          <span>Request Director Approval</span>
                        </button>

                        <!-- For LEAU: Direct Approve or Request Director Approval -->
                        <template v-else>
                          <button
                            @click="canRequestApprovalOrDirectApprove(ticket) ? openEscalateModal(ticket) : promptOcularRequirement(ticket)"
                            :class="[
                              'px-3 py-2 min-h-[44px] rounded-xl border text-xs sm:text-sm font-bold transition-all flex items-center gap-1.5 shadow-2xs',
                              canRequestApprovalOrDirectApprove(ticket)
                                ? 'border-purple-300 bg-purple-50 hover:bg-purple-100 text-purple-800 cursor-pointer active:scale-95'
                                : 'border-slate-200 bg-slate-100 text-slate-400 cursor-pointer opacity-75'
                            ]"
                            :title="canRequestApprovalOrDirectApprove(ticket) ? 'Request Director Approval' : 'Inspection result or materials needed required before requesting approval'"
                          >
                            <svg class="h-4 w-4" :class="canRequestApprovalOrDirectApprove(ticket) ? 'text-purple-700' : 'text-slate-400'" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 10l7-7m0 0l7 7m-7-7v18"/></svg>
                            <span>Request Director Approval</span>
                          </button>
                          <button
                            @click="canRequestApprovalOrDirectApprove(ticket) ? initiateApproval(ticket) : promptOcularRequirement(ticket)"
                            :class="[
                              'px-4 py-2 min-h-[44px] rounded-xl text-xs sm:text-sm font-black uppercase tracking-wider shadow-sm transition-all flex items-center gap-1.5',
                              canRequestApprovalOrDirectApprove(ticket)
                                ? 'bg-emerald-600 hover:bg-emerald-700 text-white cursor-pointer active:scale-95'
                                : 'bg-slate-200 text-slate-400 cursor-pointer opacity-75'
                            ]"
                            :title="canRequestApprovalOrDirectApprove(ticket) ? 'Approve Request' : 'Inspection result or materials needed required before direct approval'"
                          >
                            <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M5 13l4 4L19 7" />
                            </svg>
                            <span>Approve</span>
                          </button>
                        </template>
                      </div>

                      <!-- Pending Tab Actions -->
                      <div v-else-if="activeTab === 'pending'" class="flex items-center justify-end gap-2 flex-wrap">
                        <button
                          v-if="!ticket.is_borrowing && !isBorrowingService(ticket)"
                          @click="openOcularInspectionModal(ticket)"
                          class="px-3 py-2 min-h-[44px] rounded-xl border border-sky-300 bg-sky-50 hover:bg-sky-100 text-sky-800 text-xs sm:text-sm font-bold transition-all flex items-center gap-1.5 shadow-2xs cursor-pointer active:scale-95"
                          title="Update Requestor with Ocular Inspection Result"
                        >
                          <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4 text-sky-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
                          </svg>
                          <span>Inspection Result</span>
                        </button>

                        <button
                          v-if="!ticket.is_borrowing && !isBorrowingService(ticket)"
                          @click="openOcularMaterialsModal(ticket)"
                          class="px-3 py-2 min-h-[44px] rounded-xl border border-amber-300 bg-amber-50 hover:bg-amber-100 text-amber-900 text-xs sm:text-sm font-bold transition-all flex items-center gap-1.5 shadow-2xs cursor-pointer active:scale-95"
                          title="List needed materials from short/empty GSO inventory for the requestor"
                        >
                          <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4 text-amber-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
                          </svg>
                          <span>{{ ticket.required_materials?.length ? `Materials (${ticket.required_materials.length})` : 'Materials Needed' }}</span>
                        </button>

                        <button
                          @click="openDetailsModal(ticket)"
                          class="px-3.5 py-2 min-h-[44px] rounded-xl border border-slate-300 bg-white hover:border-emerald-500 hover:bg-emerald-50 text-slate-800 hover:text-emerald-900 text-xs sm:text-sm font-bold transition-all flex items-center gap-1.5 shadow-2xs cursor-pointer select-none"
                          title="View Details"
                        >
                          <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4 text-emerald-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                          </svg>
                          <span>View Details</span>
                        </button>

                        <span
                          v-if="ticket.is_escalated_to_director"
                          class="px-3.5 py-2 min-h-[44px] rounded-xl border border-purple-200 bg-purple-50 text-purple-800 text-xs sm:text-sm font-bold flex items-center gap-1.5 shadow-2xs select-none"
                          title="This ticket has been escalated and is awaiting the Director's executive approval."
                        >
                          <svg class="h-4 w-4 text-purple-600 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                          </svg>
                          <span>With Director</span>
                        </span>

                        <template v-else>
                          <!-- Delay Approval -->
                          <button
                            data-tour="director-btn-delay"
                            @click="openDelayModal(ticket)"
                            class="px-3.5 py-2 min-h-[44px] rounded-xl border border-amber-300 bg-amber-50 hover:bg-amber-100 text-amber-800 text-xs sm:text-sm font-bold transition-all flex items-center gap-1.5 shadow-2xs cursor-pointer active:scale-95"
                            title="Delay Approval"
                          >
                            <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4 text-amber-700" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                            <span>Delay</span>
                          </button>

                          <!-- For FGMU (Both Job and Borrowing): Request Director Approval -->
                          <button
                            v-if="isFgmu"
                            @click="openEscalateModal(ticket)"
                            class="px-3.5 py-2 min-h-[44px] rounded-xl border border-purple-300 bg-purple-50 hover:bg-purple-100 text-purple-800 text-xs sm:text-sm font-bold transition-all flex items-center gap-1.5 shadow-2xs cursor-pointer active:scale-95"
                            title="Request Director Approval"
                          >
                            <svg class="h-4 w-4 text-purple-700" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 10l7-7m0 0l7 7m-7-7v18"/></svg>
                            <span>Request Director Approval</span>
                          </button>

                          <!-- For LEAU: Direct Approve or Request Director Approval -->
                          <template v-else>
                            <button
                              @click="openEscalateModal(ticket)"
                              class="px-3 py-2 min-h-[44px] rounded-xl border border-purple-300 bg-purple-50 hover:bg-purple-100 text-purple-800 text-xs sm:text-sm font-bold transition-all flex items-center gap-1.5 shadow-2xs cursor-pointer active:scale-95"
                              title="Request Director Approval"
                            >
                              <svg class="h-4 w-4 text-purple-700" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 10l7-7m0 0l7 7m-7-7v18"/></svg>
                              <span>Request Director Approval</span>
                            </button>
                            <button
                              data-tour="director-btn-approve"
                              @click="initiateApproval(ticket)"
                              class="px-4 py-2 min-h-[44px] rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs sm:text-sm font-black uppercase tracking-wider shadow-sm transition-all flex items-center gap-1.5 cursor-pointer active:scale-95"
                              title="Approve Request"
                            >
                              <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M5 13l4 4L19 7" />
                              </svg>
                              <span>Approve</span>
                            </button>
                          </template>
                        </template>
                      </div>

                      <!-- Approval Delayed Tab Actions -->
                      <div v-else-if="activeTab === 'delayed'" class="flex items-center justify-end gap-1.5 flex-wrap">
                        <button
                          v-if="!ticket.is_borrowing && !isBorrowingService(ticket)"
                          @click="openOcularInspectionModal(ticket)"
                          class="px-3 py-1.5 min-h-[36px] rounded-xl border border-sky-300 bg-sky-50 hover:bg-sky-100 text-sky-800 text-xs font-bold transition-all flex items-center gap-1 shadow-2xs cursor-pointer active:scale-95"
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
                          class="px-3 py-1.5 min-h-[36px] rounded-xl border border-amber-300 bg-amber-50 hover:bg-amber-100 text-amber-900 text-xs font-bold transition-all flex items-center gap-1 shadow-2xs cursor-pointer active:scale-95"
                          title="List needed materials from short/empty GSO inventory for the requestor"
                        >
                          <svg xmlns="http://www.w3.org/2000/svg" class="h-3.5 w-3.5 text-amber-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
                          </svg>
                          <span>{{ ticket.required_materials?.length ? `Materials (${ticket.required_materials.length})` : 'Materials Needed' }}</span>
                        </button>

                        <button
                          data-tour="director-btn-fullinfo"
                          @click="openDetailsModal(ticket)"
                          class="px-3 py-1.5 rounded-xl border border-slate-200 bg-white hover:border-emerald-300 hover:bg-emerald-50 text-slate-700 hover:text-emerald-800 text-xs font-bold transition-all flex items-center gap-1 shadow-2xs cursor-pointer"
                          title="View Full Info"
                        >
                          <span>Full Info</span>
                        </button>
                        <button
                          data-tour="director-btn-decline"
                          @click="openDeclineModal(ticket)"
                          class="px-2.5 py-1.5 rounded-xl border border-rose-200 bg-rose-50/50 hover:bg-rose-100 text-rose-600 hover:text-rose-700 text-xs font-bold transition-all flex items-center gap-1 shadow-2xs cursor-pointer"
                          title="Decline Request"
                        >
                          <svg xmlns="http://www.w3.org/2000/svg" class="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
                          </svg>
                          <span>Decline</span>
                        </button>
                        <button
                          v-if="ticket.is_escalated_to_director"
                          disabled
                          class="px-3.5 py-1.5 rounded-xl border border-purple-200 bg-purple-50 text-purple-700 text-xs font-bold flex items-center gap-1.5 cursor-not-allowed opacity-80 select-none shadow-2xs"
                        >
                          <svg class="h-3.5 w-3.5 text-purple-600 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                          </svg>
                          <span>Awaiting Director's Approval</span>
                        </button>
                        <template v-else>
                          <button
                            v-if="isFgmu"
                            @click="openEscalateModal(ticket)"
                            class="px-3 py-1.5 rounded-xl border border-purple-300 bg-purple-50 hover:bg-purple-100 text-purple-800 text-xs font-bold transition-all flex items-center gap-1 shadow-2xs cursor-pointer active:scale-95"
                            title="Request Director Approval"
                          >
                            <svg class="h-3.5 w-3.5 text-purple-700" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 10l7-7m0 0l7 7m-7-7v18"/></svg>
                            <span>Request Director Approval</span>
                          </button>
                          <button
                            v-else
                            @click="initiateApproval(ticket)"
                            class="px-3.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-black uppercase tracking-wider shadow-sm transition-all flex items-center gap-1 cursor-pointer"
                            title="Approve"
                          >
                            <svg xmlns="http://www.w3.org/2000/svg" class="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M5 13l4 4L19 7" />
                            </svg>
                            <span>Approve</span>
                          </button>
                        </template>
                      </div>

                      <!-- Approved Tab Actions (Job and Borrowing) -->
                      <div v-else-if="activeTab === 'approved'" class="flex items-center justify-end gap-2">
                        <button
                          @click="openDetailsModal(ticket)"
                          class="px-3.5 py-1.5 rounded-xl border border-slate-200 bg-white hover:border-emerald-300 hover:bg-emerald-50 text-slate-700 hover:text-emerald-800 text-xs font-bold transition-all flex items-center gap-1.5 shadow-2xs cursor-pointer"
                        >
                          <svg xmlns="http://www.w3.org/2000/svg" class="h-3.5 w-3.5 text-emerald-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                          </svg>
                          <span>Full Info</span>
                        </button>
                      </div>

                      <!-- Dispatched Tab Actions (Job) -->
                      <div v-else-if="activeTab === 'dispatched'" class="flex items-center justify-end gap-2">
                        <button
                          @click="openRescheduleModal(ticket)"
                          class="px-3 py-1.5 rounded-xl border border-blue-200 bg-blue-50 hover:bg-blue-100 text-blue-800 text-xs font-black uppercase tracking-wider transition-all flex items-center gap-1 cursor-pointer"
                          title="Reschedule implementation date or target duration"
                        >
                          <svg xmlns="http://www.w3.org/2000/svg" class="h-3.5 w-3.5 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                          </svg>
                          <span>Reschedule</span>
                        </button>
                        <button
                          @click="openNotationModal(ticket)"
                          class="px-3 py-1.5 rounded-xl border border-indigo-200 bg-indigo-50 hover:bg-indigo-100 text-indigo-800 text-xs font-black uppercase tracking-wider transition-all flex items-center gap-1 cursor-pointer"
                          title="Post ticket news or update to requestor"
                        >
                          <svg xmlns="http://www.w3.org/2000/svg" class="h-3.5 w-3.5 text-indigo-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                          </svg>
                          <span>Update</span>
                        </button>
                        <button
                          @click="openDetailsModal(ticket)"
                          class="px-3.5 py-1.5 rounded-xl border border-slate-200 bg-white hover:border-emerald-300 hover:bg-emerald-50 text-slate-700 hover:text-emerald-800 text-xs font-bold transition-all flex items-center gap-1.5 shadow-2xs cursor-pointer"
                        >
                          <svg xmlns="http://www.w3.org/2000/svg" class="h-3.5 w-3.5 text-emerald-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                          </svg>
                          <span>Full Info</span>
                        </button>
                      </div>

                      <!-- Active Tab Actions (Job) -->
                      <div v-else-if="activeTab === 'active'" class="flex items-center justify-end gap-2">
                        <button
                          @click="openNotationModal(ticket)"
                          class="px-3 py-1.5 rounded-xl border border-indigo-200 bg-indigo-50 hover:bg-indigo-100 text-indigo-800 text-xs font-black uppercase tracking-wider transition-all flex items-center gap-1 cursor-pointer"
                          title="Post ticket news or update to requestor"
                        >
                          <svg xmlns="http://www.w3.org/2000/svg" class="h-3.5 w-3.5 text-indigo-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                          </svg>
                          <span>Update</span>
                        </button>
                        <button
                          @click="openExtensionModal(ticket)"
                          class="px-3 py-1.5 rounded-xl border border-amber-200 bg-amber-50 hover:bg-amber-100 text-amber-800 text-xs font-black uppercase tracking-wider transition-all flex items-center gap-1 cursor-pointer"
                          title="Grant timeline extension due to unforeseen circumstances"
                        >
                          <svg xmlns="http://www.w3.org/2000/svg" class="h-3.5 w-3.5 text-amber-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                          </svg>
                          <span>Extend</span>
                        </button>
                        <button
                          @click="openDetailsModal(ticket)"
                          class="px-3.5 py-1.5 rounded-xl border border-slate-200 bg-white hover:border-emerald-300 hover:bg-emerald-50 text-slate-700 hover:text-emerald-800 text-xs font-bold transition-all flex items-center gap-1.5 shadow-2xs cursor-pointer"
                          title="View Full Details"
                        >
                          <svg xmlns="http://www.w3.org/2000/svg" class="h-3.5 w-3.5 text-emerald-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                          </svg>
                          <span>Full Info</span>
                        </button>
                      </div>

                      <!-- Inventory Assigned or Return (Borrowing) -->
                      <div v-else-if="activeTab === 'assigned' || activeTab === 'return'" class="flex items-center justify-end gap-2">
                        <button
                          @click="openDetailsModal(ticket)"
                          class="px-3.5 py-1.5 rounded-xl border border-slate-200 bg-white hover:border-emerald-300 hover:bg-emerald-50 text-slate-700 hover:text-emerald-800 text-xs font-bold transition-all flex items-center gap-1.5 shadow-2xs cursor-pointer"
                          title="View Full Details"
                        >
                          <svg xmlns="http://www.w3.org/2000/svg" class="h-3.5 w-3.5 text-emerald-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                          </svg>
                          <span>Full Info</span>
                        </button>
                      </div>
                    </template>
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
                @click="changePage(currentPage - 1)"
                :disabled="currentPage === 1"
                class="px-3 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 disabled:opacity-40 disabled:cursor-not-allowed font-bold"
              >
                Previous
              </button>
              <div class="px-3 py-1.5 font-bold text-slate-700">
                {{ currentPage }} / {{ totalPages }}
              </div>
              <button
                @click="changePage(currentPage + 1)"
                :disabled="currentPage === totalPages"
                class="px-3 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 disabled:opacity-40 disabled:cursor-not-allowed font-bold"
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
  canRequestApprovalOrDirectApprove: { type: Function, required: true },
  changePage: { type: Function, required: true },
  currentPage: { type: Number, default: 1 },
  currentTabTickets: { type: Array, default: () => [] },
  emptyTabMessage: { type: String, default: '' },
  filteredTickets: { type: Array, default: () => [] },
  formatDate: { type: Function, required: true },
  getInitials: { type: Function, required: true },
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
