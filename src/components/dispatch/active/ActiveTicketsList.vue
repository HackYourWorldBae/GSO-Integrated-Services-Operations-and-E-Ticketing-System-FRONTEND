<template>
    <!-- ═══ Desktop Tabular View (Matching Approved Tickets Layout) ═══ -->
    <div v-if="!isLeauBorrowed && !isCollabActiveTab" class="hidden md:block bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
      <div class="overflow-x-auto">
        <table class="w-full text-left border-collapse">
          <thead>
            <tr class="bg-slate-50 border-b border-slate-200">
              <th class="px-4 py-2.5 text-[10px] font-black uppercase tracking-wider text-slate-400">Ticket Ref</th>
              <th class="px-3 py-2.5 text-[10px] font-black uppercase tracking-wider text-slate-400">Requester</th>
              <th class="px-3 py-2.5 text-[10px] font-black uppercase tracking-wider text-slate-400">Location</th>
              <th class="px-3 py-2.5 text-[10px] font-black uppercase tracking-wider text-slate-400">
                {{ activeTab === 'in_progress' ? 'Elapsed Duration' : 'Completion & Status' }}
              </th>
              <th class="px-3 py-2.5 text-[10px] font-black uppercase tracking-wider text-slate-400">
                {{ activeTab === 'in_progress' ? 'Target Duration' : 'Liquidation & Cost' }}
              </th>
              <th class="px-3 py-2.5 text-[10px] font-black uppercase tracking-wider text-slate-400 text-right">Actions</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-200 border-b border-slate-200 text-xs">
            
            <!-- Loading State -->
            <tr v-if="loading && activeTabTickets.length === 0">
              <td colspan="6" class="py-16 text-center">
                <div class="inline-flex items-center gap-3 px-4 py-2 rounded-full bg-slate-50 border border-slate-200 text-slate-500 text-xs font-semibold">
                  <svg class="animate-spin h-4 w-4 text-emerald-600" fill="none" viewBox="0 0 24 24">
                    <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                    <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Loading {{ activeTab === 'awaiting_rating' ? 'completed tickets' : 'active tickets' }}...
                </div>
              </td>
            </tr>

            <!-- Empty State -->
            <tr v-else-if="paginatedTickets.length === 0">
              <td colspan="6" class="py-16 text-center">
                <div class="max-w-md mx-auto flex flex-col items-center">
                  <div
                    :class="[
                      'h-12 w-12 rounded-2xl flex items-center justify-center mb-3',
                      activeTab === 'awaiting_rating' ? 'bg-amber-50 text-amber-600' : 'bg-emerald-50 text-emerald-600'
                    ]"
                  >
                    <svg v-if="activeTab === 'awaiting_rating'" xmlns="http://www.w3.org/2000/svg" class="h-6 w-6" fill="currentColor" viewBox="0 0 20 20">
                      <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                    </svg>
                    <svg v-else xmlns="http://www.w3.org/2000/svg" class="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                  </div>
                  <p class="text-sm font-bold text-slate-800">
                    {{ activeTab === 'awaiting_rating' ? 'No Tickets Awaiting Requestor Rating' : 'No Active Dispatches Currently In Progress' }}
                  </p>
                  <p class="text-xs text-slate-500 mt-1">
                    {{ activeTab === 'awaiting_rating' ? 'When an admin marks a job completed, it remains here until the requestor rates and closes it from their dashboard.' : 'There are no ongoing tickets matching your current filter criteria.' }}
                  </p>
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
                isTicketHighlighted(ticket) ? 'bg-emerald-50/80 ring-2 ring-emerald-500' : ''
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
                  <span
                    v-if="ticket.is_labor_only"
                    class="px-1.5 py-0.5 rounded bg-sky-50 text-sky-700 text-[9px] font-black uppercase tracking-wider border border-sky-200"
                    title="Designated as Labor Only Service"
                  >
                    Labor Only
                  </span>
                  <span
                    v-else-if="ticket.materials && ticket.materials.length > 0"
                    class="px-1.5 py-0.5 rounded bg-emerald-50 text-emerald-800 text-[9px] font-bold border border-emerald-200"
                    :title="`${ticket.materials.length} material(s) assessed / logged`"
                  >
                    {{ ticket.materials.length }} part{{ ticket.materials.length !== 1 ? 's' : '' }}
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

              <!-- Elapsed Duration / Completion & Status -->
              <td class="px-3 py-2.5 whitespace-nowrap">
                <template v-if="activeTab === 'in_progress'">
                  <span :class="['text-xs font-bold px-2 py-0.5 rounded-lg border inline-flex items-center gap-1.5 w-fit', themeElapsedBadge]">
                    <svg xmlns="http://www.w3.org/2000/svg" class="h-3.5 w-3.5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    <span>{{ liveDurations[ticket.id] || computeLiveDuration(ticket.assignment, ticket.overtime_hours) || 'Calculating...' }}</span>
                  </span>
                  <span class="block text-[9px] font-black uppercase tracking-wider text-emerald-700 mt-0.5">
                    ● In Progress
                  </span>
                </template>
                <template v-else>
                  <div class="text-xs font-bold text-slate-800">
                    {{ formatCompletedDate(ticket.completed_at || ticket.updated_at) }}
                  </div>
                  <span class="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-amber-50 text-amber-800 border border-amber-200/80 text-[9px] font-black uppercase tracking-wider mt-0.5">
                    <span class="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse"></span>
                    Awaiting Rating
                  </span>
                </template>
              </td>

              <!-- Target Duration / Liquidation & Cost -->
              <td class="px-3 py-2.5 whitespace-nowrap">
                <template v-if="activeTab === 'in_progress'">
                  <div class="inline-flex items-center px-2.5 py-1 rounded-lg bg-slate-50 border border-slate-200 text-xs font-bold text-slate-700">
                    <svg xmlns="http://www.w3.org/2000/svg" class="h-3.5 w-3.5 mr-1.5 text-slate-400 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                    </svg>
                    <span>{{ ticket.working_days || ticket.assignment?.working_days || 1 }} {{ (ticket.working_days || ticket.assignment?.working_days || 1) === 1 ? 'Day' : 'Days' }}</span>
                    <span v-if="ticket.extension_days > 0" class="ml-1.5 px-1.5 py-0.5 rounded bg-amber-100 text-amber-800 text-[10px] font-black border border-amber-200" title="Extension Days">
                      +{{ ticket.extension_days }}d
                    </span>
                  </div>
                </template>
                <template v-else>
                  <div class="text-xs font-bold text-slate-800">
                    ₱{{ formatNumber(ticket.total_material_cost || ticket.actual_material_cost || 0) }}
                  </div>
                  <div class="text-[10px] text-slate-500">
                    {{ (ticket.materials && ticket.materials.length > 0) ? `${ticket.materials.length} item(s) logged` : (ticket.is_labor_only ? 'Labor Only' : 'No items') }}
                  </div>
                </template>
              </td>

              <!-- Actions -->
              <td class="px-3 py-3 whitespace-nowrap text-right" @click.stop>
                <div class="flex items-center justify-end gap-1.5">
                  <!-- Job Order Print / Preview Action Button -->
                  <button
                    type="button"
                    @click="openJobOrderDocument(ticket)"
                    class="px-2.5 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 hover:text-slate-900 text-xs font-bold transition-all shadow-2xs active:scale-95 flex items-center gap-1 cursor-pointer border border-slate-200"
                    title="Print / View Job Order (Official Job Request Form)"
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" class="h-3.5 w-3.5 text-slate-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z" />
                    </svg>
                    <span>Job Order</span>
                  </button>

                  <template v-if="activeTab === 'in_progress'">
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

                    <!-- Extend Button -->
                    <button
                      type="button"
                      data-tour="active-btn-extend"
                      @click="openExtensionModal(ticket)"
                      class="px-2.5 py-1.5 rounded-xl border border-amber-200/80 bg-amber-50 hover:bg-amber-100 text-amber-700 text-xs font-bold transition-all flex items-center gap-1 shadow-2xs cursor-pointer active:scale-95"
                      title="Grant timeline extension with reason"
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" class="h-3.5 w-3.5 text-amber-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                      <span>Extend</span>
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

                    <!-- Adjust Materials Button -->
                    <button
                      type="button"
                      data-tour="active-btn-materials"
                      @click="openAdjustModal(ticket)"
                      class="px-2.5 py-1.5 rounded-xl border border-emerald-200 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 text-xs font-bold transition-all flex items-center gap-1 shadow-2xs cursor-pointer active:scale-95"
                      title="Adjust ongoing materials and supplies"
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" class="h-3.5 w-3.5 text-emerald-700" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                      </svg>
                      <span>Materials</span>
                    </button>

                    <!-- Complete Job Button -->
                    <button
                      type="button"
                      data-tour="active-btn-complete"
                      @click="openMaterialCompletionModal(ticket)"
                      :class="[
                        'inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-white text-xs font-black transition-all shadow-xs active:scale-95 cursor-pointer',
                        themeAccentBg
                      ]"
                      title="Complete Job and log materials used"
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" class="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M5 13l4 4L19 7" />
                      </svg>
                      <span>Complete</span>
                    </button>
                  </template>

                  <template v-else>
                    <!-- Material Receipt Slip Button -->
                    <button
                      type="button"
                      @click="openReceiptModal(ticket)"
                      class="px-2.5 py-1.5 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 text-xs font-bold transition-all shadow-2xs active:scale-95 flex items-center gap-1 cursor-pointer"
                      title="View / Print Official Material Receipt Slip"
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" class="h-3.5 w-3.5 text-emerald-700" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                      </svg>
                      <span>Receipt Slip</span>
                    </button>

                    <!-- Details Button -->
                    <button
                      type="button"
                      @click="openDetailsModal(ticket)"
                      class="px-2.5 py-1.5 rounded-xl bg-slate-50 hover:bg-slate-100 text-slate-700 border border-slate-200 text-xs font-bold transition-all shadow-2xs active:scale-95 flex items-center gap-1 cursor-pointer"
                      title="View Full Ticket Details"
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" class="h-3.5 w-3.5 text-slate-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                      </svg>
                      <span>Details</span>
                    </button>
                  </template>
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
    <div v-if="!isLeauBorrowed && !isCollabActiveTab" class="md:hidden space-y-3.5">
      <!-- Loading State -->
      <div v-if="loading && activeTabTickets.length === 0" class="py-12 text-center text-slate-400 bg-white rounded-2xl border border-slate-200">
        <div class="inline-flex items-center gap-2 text-xs font-semibold text-slate-500">
          <svg class="animate-spin h-4 w-4 text-emerald-600" fill="none" viewBox="0 0 24 24">
            <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
            <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
          </svg>
          Loading {{ activeTab === 'awaiting_rating' ? 'completed tickets' : 'active tickets' }}...
        </div>
      </div>

      <!-- Empty State -->
      <div v-else-if="paginatedTickets.length === 0" class="py-12 text-center bg-white rounded-2xl border border-slate-200 p-6">
        <div
          :class="[
            'h-10 w-10 rounded-xl flex items-center justify-center mx-auto mb-2',
            activeTab === 'awaiting_rating' ? 'bg-amber-50 text-amber-500' : 'bg-emerald-50 text-emerald-500'
          ]"
        >
          <svg v-if="activeTab === 'awaiting_rating'" xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" fill="currentColor" viewBox="0 0 20 20">
            <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
          </svg>
          <svg v-else xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
        </div>
        <p class="text-xs font-bold text-slate-700">
          {{ activeTab === 'awaiting_rating' ? 'No Tickets Awaiting Requestor Rating' : 'No Active Dispatches Found' }}
        </p>
        <p class="text-[10px] text-slate-400 mt-0.5">
          {{ activeTab === 'awaiting_rating' ? 'Completed tickets will appear here until rated by requestors.' : 'No ongoing tickets matching current filters.' }}
        </p>
      </div>

      <!-- Mobile Ticket Cards -->
      <div
        v-for="ticket in paginatedTickets"
        :key="ticket.id"
        :id="'mob-ticket-' + ticket.id"
        :class="[
          'bg-white rounded-2xl border border-slate-200/90 shadow-2xs p-4 space-y-3 cursor-pointer transition-all',
          isTicketHighlighted(ticket) ? 'ring-2 ring-emerald-500 bg-emerald-50/40' : ''
        ]"
        @click="openDetailsModal(ticket)"
      >
        <!-- Top Row: Ref & Elapsed / Status Badge -->
        <div class="flex items-center justify-between gap-2">
          <div class="flex items-center gap-2">
            <span :class="['text-base font-black px-2.5 py-0.5 rounded-lg border transition-colors shrink-0 shadow-2xs tabular-nums', themeMonoBadge]">
              #{{ ticket.id }}
            </span>
            <span v-if="ticket.is_emergency" class="px-1.5 py-0.5 rounded bg-rose-100 text-rose-700 text-[9px] font-black uppercase tracking-wider border border-rose-200">
              Emergency
            </span>
          </div>

          <template v-if="activeTab === 'in_progress'">
            <span :class="['text-[11px] font-bold px-2 py-0.5 rounded-lg border inline-flex items-center gap-1', themeElapsedBadge]">
              <svg xmlns="http://www.w3.org/2000/svg" class="h-3 w-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              {{ liveDurations[ticket.id] || computeLiveDuration(ticket.assignment, ticket.overtime_hours) || 'In Progress' }}
            </span>
          </template>
          <template v-else>
            <span class="px-2 py-0.5 rounded-full bg-amber-100 text-amber-900 border border-amber-200 text-[10px] font-black uppercase tracking-wider inline-flex items-center gap-1">
              <span class="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse"></span>
              Awaiting Rating
            </span>
          </template>
        </div>

        <!-- Location & Requester -->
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

        <!-- In-Progress: Target Duration Meta -->
        <div v-if="activeTab === 'in_progress'" class="flex items-center justify-between text-xs text-slate-500 pt-0.5">
          <span class="text-[11px] font-medium text-slate-500">Target Duration:</span>
          <span class="px-2 py-0.5 rounded bg-slate-100 border border-slate-200 text-[10px] font-bold text-slate-700">
            {{ ticket.working_days || ticket.assignment?.working_days || 1 }} Target {{ (ticket.working_days || ticket.assignment?.working_days || 1) === 1 ? 'Day' : 'Days' }}
            <span v-if="ticket.extension_days > 0" class="text-amber-600 ml-0.5 font-black">+{{ ticket.extension_days }}d</span>
          </span>
        </div>
        <!-- Awaiting-Rating: Completed Date Meta -->
        <div v-else class="flex items-center justify-between text-xs text-slate-500 pt-0.5">
          <span class="text-[11px] font-medium text-slate-500">Completed At:</span>
          <span class="px-2 py-0.5 rounded bg-slate-100 border border-slate-200 text-[10px] font-bold text-slate-700">
            {{ formatCompletedDate(ticket.completed_at || ticket.updated_at) }}
          </span>
        </div>

        <!-- Materials Meta / Liquidation total -->
        <div class="flex items-center justify-between text-xs text-slate-500 pt-0.5">
          <span class="text-[11px] font-medium text-slate-500">
            {{ activeTab === 'in_progress' ? 'Materials:' : 'Liquidated Cost:' }}
          </span>
          <span v-if="ticket.is_labor_only" class="px-2 py-0.5 rounded bg-sky-50 border border-sky-200 text-[10px] font-black text-sky-700">
            Labor Only
          </span>
          <span v-else-if="ticket.materials && ticket.materials.length > 0" class="px-2 py-0.5 rounded bg-emerald-50 border border-emerald-200 text-[10px] font-bold text-emerald-800">
            {{ ticket.materials.length }} part(s) • ₱{{ formatNumber(ticket.total_material_cost || ticket.actual_material_cost || 0) }}
          </span>
          <span v-else class="text-[10px] text-slate-400 italic">
            None recorded
          </span>
        </div>

        <!-- Card Actions -->
        <div class="flex items-center gap-2 pt-1 border-t border-slate-100 flex-wrap sm:flex-nowrap" @click.stop>
          <button
            type="button"
            @click="openJobOrderDocument(ticket)"
            class="py-2.5 px-2.5 min-h-[38px] rounded-xl border border-slate-200 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold text-center transition-all flex items-center justify-center gap-1 cursor-pointer touch-manipulation active:scale-95"
            title="Print / View Job Order"
          >
            <svg xmlns="http://www.w3.org/2000/svg" class="h-3.5 w-3.5 text-slate-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z" />
            </svg>
            <span>Job Order</span>
          </button>

          <template v-if="activeTab === 'in_progress'">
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
              @click="openExtensionModal(ticket)"
              class="flex-1 py-2.5 px-3 min-h-[38px] rounded-xl border border-amber-200 bg-amber-50 hover:bg-amber-100 text-amber-800 text-xs font-black text-center transition-colors cursor-pointer touch-manipulation active:scale-95 flex items-center justify-center"
            >
              Extend
            </button>
            <button
              type="button"
              @click="openNotationModal(ticket)"
              class="flex-1 py-2.5 px-3 min-h-[38px] rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-800 text-xs font-black text-center transition-colors cursor-pointer touch-manipulation active:scale-95 flex items-center justify-center gap-1"
              title="Post update or notation to requestor"
            >
              <svg xmlns="http://www.w3.org/2000/svg" class="h-3.5 w-3.5 text-slate-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M7 8h10M7 12h4m1 8l-4-4H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-3l-4 4z" />
              </svg>
              <span>Update</span>
            </button>
            <button
              type="button"
              @click="openAdjustModal(ticket)"
              class="flex-1 py-2.5 px-2.5 min-h-[38px] rounded-xl border border-emerald-200 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 text-xs font-black text-center transition-colors cursor-pointer touch-manipulation active:scale-95 flex items-center justify-center gap-1"
              title="Adjust ongoing materials and supplies"
            >
              <span>Materials</span>
            </button>
            <button
              type="button"
              @click="openMaterialCompletionModal(ticket)"
              :class="[
                'flex-1 py-2.5 px-3 min-h-[38px] rounded-xl text-white text-xs font-black text-center transition-all shadow-xs active:scale-95 cursor-pointer touch-manipulation flex items-center justify-center',
                themeAccentBg
              ]"
            >
              Complete Job
            </button>
          </template>

          <template v-else>
            <button
              type="button"
              @click="openReceiptModal(ticket)"
              class="flex-1 py-2.5 px-3 min-h-[38px] rounded-xl border border-emerald-200 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 text-xs font-black text-center transition-colors cursor-pointer touch-manipulation active:scale-95 flex items-center justify-center gap-1"
              title="View Material Receipt Slip"
            >
              <svg xmlns="http://www.w3.org/2000/svg" class="h-3.5 w-3.5 text-emerald-700" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
              <span>Receipt Slip</span>
            </button>
            <button
              type="button"
              @click="openDetailsModal(ticket)"
              class="py-2.5 px-3 min-h-[38px] rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-bold text-center transition-colors cursor-pointer touch-manipulation active:scale-95 flex items-center justify-center"
            >
              Details
            </button>
          </template>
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
defineProps({
  activeTab: { type: String, default: 'in_progress' },
  activeTabTickets: { type: Array, default: () => [] },
  currentPage: { type: Number, default: 1 },
  filteredTickets: { type: Array, default: () => [] },
  isCollabActiveTab: Boolean,
  isLeauBorrowed: Boolean,
  liveDurations: { type: Object, default: () => ({}) },
  loading: Boolean,
  paginatedTickets: { type: Array, default: () => [] },
  paginationRange: { type: Object, required: true },
  themeAccentBg: { type: String, default: '' },
  themeBarColor: { type: String, default: '' },
  themeElapsedBadge: { type: String, default: '' },
  themeHoverRow: { type: String, default: '' },
  themeMonoBadge: { type: String, default: '' },
  totalPages: { type: Number, default: 1 },
  changePage: { type: Function, required: true },
  computeLiveDuration: { type: Function, required: true },
  formatCompletedDate: { type: Function, required: true },
  formatNumber: { type: Function, required: true },
  getInitials: { type: Function, required: true },
  handleDirectRegenerate: { type: Function, required: true },
  isTicketHighlighted: { type: Function, required: true },
  openAdjustModal: { type: Function, required: true },
  openDetailsModal: { type: Function, required: true },
  openExtensionModal: { type: Function, required: true },
  openJobOrderDocument: { type: Function, required: true },
  openMaterialCompletionModal: { type: Function, required: true },
  openNotationModal: { type: Function, required: true },
  openReceiptModal: { type: Function, required: true },
});
</script>
