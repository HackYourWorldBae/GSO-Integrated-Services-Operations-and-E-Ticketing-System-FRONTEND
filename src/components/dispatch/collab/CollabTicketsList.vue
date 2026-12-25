<template>
    <!-- ═══ Desktop Tabular View ═══ -->
    <div class="hidden md:block bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
      <div class="overflow-x-auto">
        <table class="w-full text-left border-collapse">
          <thead>
            <tr class="bg-slate-50 border-b border-slate-200">
              <th class="px-4 py-2.5 text-[10px] font-black uppercase tracking-wider text-slate-400">Ticket Ref</th>
              <th class="px-3 py-2.5 text-[10px] font-black uppercase tracking-wider text-slate-400">Collab Flow</th>
              <th class="px-3 py-2.5 text-[10px] font-black uppercase tracking-wider text-slate-400">Status</th>
              <th v-if="showDurations" class="px-3 py-2.5 text-[10px] font-black uppercase tracking-wider text-slate-400">Elapsed Duration</th>
              <th v-if="showDurations" class="px-3 py-2.5 text-[10px] font-black uppercase tracking-wider text-slate-400">Target Duration</th>
              <th class="px-3 py-2.5 text-[10px] font-black uppercase tracking-wider text-slate-400 text-right">Actions</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-200 border-b border-slate-200 text-xs">
            <tr v-if="loading && tickets.length === 0">
              <td :colspan="showDurations ? 6 : 4" class="py-16 text-center">
                <div class="inline-flex items-center gap-3 px-4 py-2 rounded-full bg-slate-50 border border-slate-200 text-slate-500 text-xs font-semibold">
                  <svg class="animate-spin h-4 w-4 text-indigo-600" fill="none" viewBox="0 0 24 24">
                    <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                    <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Loading collab tickets...
                </div>
              </td>
            </tr>
            <tr v-else-if="paginatedTickets.length === 0">
              <td :colspan="showDurations ? 6 : 4" class="py-16 text-center">
                <div class="max-w-sm mx-auto flex flex-col items-center">
                  <div class="h-12 w-12 rounded-2xl bg-indigo-50 flex items-center justify-center text-indigo-400 mb-3">
                    <svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                    </svg>
                  </div>
                  <p class="text-sm font-bold text-slate-700">No Collab Tickets Here</p>
                  <p class="text-xs text-slate-400 mt-1">
                    {{
                      effectiveMode === 'scheduled' && effectiveScheduleDateFilter !== SCHEDULE_DATE_FILTER.ALL
                        ? 'No joint tickets scheduled in the selected date range.'
                        : 'No joint tickets match this stage right now.'
                    }}
                  </p>
                  <button
                    v-if="effectiveMode === 'scheduled' && effectiveScheduleDateFilter !== SCHEDULE_DATE_FILTER.ALL"
                    type="button"
                    @click="handleEmptyResetDateFilter"
                    class="mt-3 px-3.5 py-2 min-h-[36px] rounded-xl bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border border-indigo-200 text-xs font-bold transition-colors cursor-pointer"
                  >
                    Show All Dates
                  </button>
                </div>
              </td>
            </tr>
            <tr
              v-for="ticket in paginatedTickets"
              :key="ticket.id"
              :id="'collab-ticket-' + ticket.id"
              :class="[
                'transition-all duration-150 group cursor-pointer relative hover:bg-indigo-50/50',
                isTicketHighlighted(ticket) ? 'ring-2 ring-indigo-500 bg-indigo-50/80' : ''
              ]"
              @click="openDetailsModal(ticket)"
            >
              <td class="px-4 py-2.5 whitespace-nowrap relative">
                <span class="absolute left-0 top-2 bottom-2 w-1 rounded-r-sm opacity-0 group-hover:opacity-100 transition-opacity duration-150 bg-indigo-500"></span>
                <div class="relative inline-flex items-center gap-1.5 flex-wrap">
                  <div class="text-base font-black text-slate-900 bg-slate-100 border border-slate-300 px-3 py-1 rounded-lg inline-flex items-center shadow-2xs group-hover:bg-slate-200/90 group-hover:border-slate-400 tabular-nums">
                    #{{ ticket.id }}
                  </div>
                  <span v-if="ticket.is_emergency" class="px-1.5 py-0.5 rounded bg-rose-100 text-rose-700 text-[9px] font-black uppercase tracking-wider border border-rose-200">Emergency</span>
                </div>
              </td>
              <td class="px-3 py-2.5 whitespace-nowrap">
                <div class="flex items-center gap-1.5 flex-wrap">
                  <span :class="['px-2 py-0.5 rounded-md text-[10px] font-black uppercase tracking-wider border', ticket.is_outgoing ? 'bg-amber-50 text-amber-800 border-amber-200' : 'bg-indigo-50 text-indigo-800 border-indigo-200']">
                    {{ ticket.is_outgoing ? 'Outgoing' : 'Incoming' }}
                  </span>
                  <span class="text-[10px] font-bold text-slate-500">{{ ticket.is_outgoing ? (ticket.collaborating_unit_code || '') + ' assist' : (ticket.requesting_unit_code || '') + ' request' }}</span>
                </div>
                <div class="text-[10px] text-slate-400 mt-0.5 truncate max-w-[220px]">{{ ticket.scope_of_work || ticket.collaboration_reason || '' }}</div>
              </td>
              <td class="px-3 py-2.5 whitespace-nowrap">
                <span :class="['px-2 py-0.5 rounded-full text-[10px] font-black border', collabBadge(ticket).cls]">{{ collabBadge(ticket).label }}</span>
                <div v-if="effectiveMode !== 'approved'" class="text-[10px] font-bold mt-0.5" :class="ticket.my_unit_dispatched ? 'text-emerald-700' : 'text-amber-700'">
                  {{ ticket.my_unit_dispatched ? '✓ Your unit dispatched' : '○ Awaiting your dispatch' }}
                </div>
                <div v-if="effectiveMode === 'scheduled' && ticket.implementation_date" class="text-[10px] font-semibold text-slate-500 mt-0.5">
                  Scheduled: <span class="text-slate-700 font-bold">{{ formatDate(ticket.implementation_date) }}</span>
                </div>
              </td>
              <!-- Elapsed Duration (from joint assignments, active collab only) -->
              <td v-if="showDurations" class="px-3 py-2.5 whitespace-nowrap">
                <span class="text-xs font-bold px-2 py-0.5 rounded-lg border inline-flex items-center gap-1.5 w-fit bg-indigo-50/60 border-indigo-200/70 text-indigo-900">
                  <svg xmlns="http://www.w3.org/2000/svg" class="h-3.5 w-3.5 shrink-0 text-indigo-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  <span>{{ elapsedFor(ticket) }}</span>
                </span>
                <span class="block text-[9px] font-black uppercase tracking-wider text-indigo-700 mt-0.5">
                  {{ hasStarted(ticket) ? '● In Progress' : '○ Awaiting Start' }}
                </span>
              </td>
              <!-- Target Duration (requesting unit's turnaround, active collab only) -->
              <td v-if="showDurations" class="px-3 py-2.5 whitespace-nowrap">
                <div class="inline-flex items-center px-2.5 py-1 rounded-lg bg-slate-50 border border-slate-200 text-xs font-bold text-slate-700">
                  <svg xmlns="http://www.w3.org/2000/svg" class="h-3.5 w-3.5 mr-1.5 text-slate-400 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                  </svg>
                  <span>{{ targetDaysFor(ticket) }} {{ targetDaysFor(ticket) === 1 ? 'Day' : 'Days' }}</span>
                </div>
              </td>
              <td class="px-3 py-3 whitespace-nowrap text-right" @click.stop>
                <div class="flex items-center justify-end gap-1.5 flex-wrap">
                  <button
                    type="button"
                    @click="openDetailsModal(ticket)"
                    class="px-3 py-1.5 rounded-xl border border-slate-200 bg-white text-slate-700 hover:border-indigo-300 hover:bg-indigo-50 text-xs font-bold transition-all cursor-pointer"
                  >
                    Full Info
                  </button>
                  <template v-if="canRespond(ticket)">
                    <button
                      type="button"
                      @click="respond(ticket, 'accepted')"
                      :disabled="actionLoading"
                      class="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-black transition-all cursor-pointer disabled:opacity-50"
                    >
                      Accept
                    </button>
                    <button
                      type="button"
                      @click="respond(ticket, 'declined')"
                      :disabled="actionLoading"
                      class="px-3 py-1.5 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 text-xs font-bold transition-all cursor-pointer disabled:opacity-50"
                    >
                      Decline
                    </button>
                  </template>
                  <router-link
                    v-if="showDispatchAction && assignRoute && !ticket.my_unit_dispatched && (effectiveMode === 'approved' ? !ticket.is_outgoing : true)"
                    :to="`${assignRoute}?ticket=${ticket.id}&collab=1`"
                    class="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-white text-xs font-black transition-all shadow-xs bg-indigo-600 hover:bg-indigo-700 cursor-pointer"
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" class="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M13 10V3L4 14h7v7l9-11h-7z" />
                    </svg>
                    <span>Dispatch</span>
                  </router-link>
                  <button
                    v-if="effectiveMode === 'scheduled' && ticket.is_requesting_unit"
                    type="button"
                    @click="startEarly(ticket)"
                    :disabled="actionLoading"
                    class="px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-amber-600 to-amber-700 hover:from-amber-700 hover:to-amber-800 text-white text-xs font-black uppercase tracking-wider transition-all cursor-pointer disabled:opacity-50"
                  >
                    Start Early
                  </button>
                  <!-- In Progress actions (active mode, handled by the parent workspace) -->
                  <template v-if="effectiveMode === 'active' && emitActions">
                    <button
                      type="button"
                      @click="emitAction('job-order', ticket)"
                      class="px-2.5 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 hover:text-slate-900 text-xs font-bold transition-all shadow-2xs active:scale-95 flex items-center gap-1 cursor-pointer border border-slate-200"
                      title="Print / View Job Order"
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" class="h-3.5 w-3.5 text-slate-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z" />
                      </svg>
                      <span>Job Order</span>
                    </button>
                    <button
                      type="button"
                      @click="emitAction('regen', ticket)"
                      class="p-1.5 rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-700 hover:text-amber-900 border border-amber-200 text-xs font-bold transition-all shadow-2xs active:scale-95 flex items-center justify-center cursor-pointer"
                      title="Re-inject ticket data and generate fresh Job Order document"
                    >
                      <svg class="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                      </svg>
                    </button>
                    <button
                      v-if="ticket.is_requesting_unit"
                      type="button"
                      @click="emitAction('extend', ticket)"
                      class="px-2.5 py-1.5 rounded-xl border border-amber-200/80 bg-amber-50 hover:bg-amber-100 text-amber-700 text-xs font-bold transition-all flex items-center gap-1 shadow-2xs cursor-pointer active:scale-95"
                      title="Grant timeline extension with reason"
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" class="h-3.5 w-3.5 text-amber-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                      <span>Extend</span>
                    </button>
                    <button
                      v-if="ticket.is_requesting_unit"
                      type="button"
                      @click="emitAction('materials', ticket)"
                      class="px-2.5 py-1.5 rounded-xl border border-emerald-200 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 text-xs font-bold transition-all flex items-center gap-1 shadow-2xs cursor-pointer active:scale-95"
                      title="Adjust ongoing materials and supplies"
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" class="h-3.5 w-3.5 text-emerald-700" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                      </svg>
                      <span>Materials</span>
                    </button>
                    <button
                      v-if="ticket.is_requesting_unit"
                      type="button"
                      @click="emitAction('complete', ticket)"
                      class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-white text-xs font-black transition-all shadow-xs active:scale-95 cursor-pointer bg-indigo-600 hover:bg-indigo-700"
                      title="Complete Job and log materials used"
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" class="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M5 13l4 4L19 7" />
                      </svg>
                      <span>Complete</span>
                    </button>
                  </template>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
      <div v-if="filteredTickets.length > 0" class="px-6 py-4 bg-slate-50 border-t border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500">
        <div>
          Showing <span class="font-bold text-slate-800">{{ paginationRange.start }}</span> to <span class="font-bold text-slate-800">{{ paginationRange.end }}</span> of <span class="font-bold text-slate-800">{{ filteredTickets.length }}</span> tickets
        </div>
        <div class="flex items-center gap-1.5">
          <button type="button" @click="changePage(currentPage - 1)" :disabled="currentPage === 1" class="px-3 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 disabled:opacity-40 font-bold cursor-pointer">Previous</button>
          <div class="px-3 py-1.5 font-bold text-slate-700">{{ currentPage }} / {{ totalPages }}</div>
          <button type="button" @click="changePage(currentPage + 1)" :disabled="currentPage === totalPages" class="px-3 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 disabled:opacity-40 font-bold cursor-pointer">Next</button>
        </div>
      </div>
    </div>

    <!-- ═══ Mobile Cards ═══ -->
    <div class="md:hidden space-y-3.5">
      <div v-if="loading && tickets.length === 0" class="text-center py-10 bg-white rounded-2xl border border-slate-200">
        <p class="text-xs font-bold text-slate-400">Loading collab tickets...</p>
      </div>
      <div v-else-if="paginatedTickets.length === 0" class="text-center py-10 bg-white rounded-2xl border border-slate-200 px-4">
        <p class="text-sm font-bold text-slate-600">No Collab Tickets</p>
        <p class="text-xs text-slate-400 mt-1">
          {{
            effectiveMode === 'scheduled' && effectiveScheduleDateFilter !== SCHEDULE_DATE_FILTER.ALL
              ? 'No joint tickets scheduled in the selected date range.'
              : 'No matching records found.'
          }}
        </p>
        <button
          v-if="effectiveMode === 'scheduled' && effectiveScheduleDateFilter !== SCHEDULE_DATE_FILTER.ALL"
          type="button"
          @click="handleEmptyResetDateFilter"
          class="mt-3 px-3.5 py-2 min-h-[36px] rounded-xl bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border border-indigo-200 text-xs font-bold transition-colors cursor-pointer"
        >
          Show All Dates
        </button>
      </div>
      <div
        v-for="ticket in paginatedTickets"
        :key="'mob-' + ticket.id"
        :id="'mob-collab-ticket-' + ticket.id"
        :class="[
          'bg-white rounded-xl border p-3.5 cursor-pointer active:scale-[0.99] transition-all',
          isTicketHighlighted(ticket) ? 'border-indigo-500 ring-2 ring-indigo-500/50 bg-indigo-50/40' : 'border-slate-200'
        ]"
        @click="openDetailsModal(ticket)"
      >
        <div class="flex items-center justify-between gap-2">
          <div class="flex items-center gap-2 min-w-0 flex-wrap">
            <span class="text-base font-black text-slate-900 bg-slate-100 border border-slate-300 px-2.5 py-0.5 rounded-lg shrink-0 shadow-2xs tabular-nums">#{{ ticket.id }}</span>
            <span v-if="ticket.is_emergency" class="px-1.5 py-0.5 rounded bg-rose-100 text-rose-700 text-[9px] font-black uppercase tracking-wider border border-rose-200">Emergency</span>
            <span :class="['px-1.5 py-0.5 rounded text-[9px] font-black uppercase tracking-wider border', ticket.is_outgoing ? 'bg-amber-50 text-amber-800 border-amber-200' : 'bg-indigo-50 text-indigo-800 border-indigo-200']">
              {{ ticket.is_outgoing ? 'Outgoing' : 'Incoming' }}
            </span>
          </div>
          <span :class="['px-2 py-0.5 rounded-full text-[10px] font-black border shrink-0', collabBadge(ticket).cls]">{{ collabBadge(ticket).label }}</span>
        </div>
        <div class="mt-2 text-xs text-slate-600 truncate">{{ ticket.requester }} • {{ ticket.location || 'Main Campus' }}</div>
        <div v-if="effectiveMode === 'scheduled' && ticket.implementation_date" class="mt-1 text-[11px] font-bold text-indigo-700">
          Scheduled: {{ formatDate(ticket.implementation_date) }}
        </div>
        <div class="mt-1 text-[11px] text-slate-500 truncate">{{ ticket.scope_of_work || '' }}</div>
        <div v-if="showDurations" class="mt-2 flex items-center justify-between text-[11px] font-bold text-slate-600">
          <span class="inline-flex items-center gap-1 text-indigo-800">
            <svg xmlns="http://www.w3.org/2000/svg" class="h-3 w-3 text-indigo-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            {{ elapsedFor(ticket) }}
          </span>
          <span class="px-2 py-0.5 rounded bg-slate-100 border border-slate-200 text-[10px] text-slate-700">
            {{ targetDaysFor(ticket) }} Target {{ targetDaysFor(ticket) === 1 ? 'Day' : 'Days' }}
          </span>
        </div>
        <div class="mt-2.5 pt-2 border-t border-slate-100 flex items-center justify-end gap-2 flex-wrap" @click.stop>
          <button type="button" @click="openDetailsModal(ticket)" class="px-3.5 py-2 min-h-[38px] rounded-xl border border-slate-200 text-slate-700 text-xs font-bold cursor-pointer">Full Info</button>
          <template v-if="canRespond(ticket)">
            <button type="button" @click="respond(ticket, 'accepted')" :disabled="actionLoading" class="px-3.5 py-2 min-h-[38px] rounded-xl bg-emerald-600 text-white text-xs font-black cursor-pointer disabled:opacity-50">Accept</button>
            <button type="button" @click="respond(ticket, 'declined')" :disabled="actionLoading" class="px-3.5 py-2 min-h-[38px] rounded-xl bg-rose-50 text-rose-700 border border-rose-200 text-xs font-bold cursor-pointer disabled:opacity-50">Decline</button>
          </template>
          <router-link
            v-if="showDispatchAction && assignRoute && !ticket.my_unit_dispatched && (effectiveMode === 'approved' ? !ticket.is_outgoing : true)"
            :to="`${assignRoute}?ticket=${ticket.id}&collab=1`"
            class="px-4 py-2 min-h-[38px] rounded-xl text-white text-xs font-black uppercase inline-flex items-center bg-indigo-600 cursor-pointer"
          >
            Dispatch
          </router-link>
          <button
            v-if="effectiveMode === 'scheduled' && ticket.is_requesting_unit"
            type="button"
            @click="startEarly(ticket)"
            :disabled="actionLoading"
            class="px-4 py-2 min-h-[38px] rounded-xl text-white text-xs font-black bg-amber-600 cursor-pointer disabled:opacity-50"
          >
            Start Early
          </button>
          <template v-if="effectiveMode === 'active' && emitActions">
            <button type="button" @click="emitAction('job-order', ticket)" class="py-2 px-2.5 min-h-[38px] rounded-xl border border-slate-200 bg-slate-100 text-slate-700 text-xs font-bold cursor-pointer">Job Order</button>
            <button
              v-if="ticket.is_requesting_unit"
              type="button"
              @click="emitAction('extend', ticket)"
              class="py-2 px-3 min-h-[38px] rounded-xl border border-amber-200 bg-amber-50 text-amber-800 text-xs font-black cursor-pointer"
            >
              Extend
            </button>
            <button
              v-if="ticket.is_requesting_unit"
              type="button"
              @click="emitAction('materials', ticket)"
              class="py-2 px-2.5 min-h-[38px] rounded-xl border border-emerald-200 bg-emerald-50 text-emerald-800 text-xs font-black cursor-pointer"
            >
              Materials
            </button>
            <button
              v-if="ticket.is_requesting_unit"
              type="button"
              @click="emitAction('complete', ticket)"
              class="py-2 px-3 min-h-[38px] rounded-xl text-white text-xs font-black bg-indigo-600 cursor-pointer"
            >
              Complete Job
            </button>
          </template>
        </div>
      </div>
      <div v-if="filteredTickets.length > 0" class="p-4 bg-white rounded-2xl border border-slate-200 flex items-center justify-between text-xs text-slate-500">
        <div>Page <span class="font-bold text-slate-800">{{ currentPage }}</span> of <span class="font-bold text-slate-800">{{ totalPages }}</span></div>
        <div class="flex items-center gap-1.5">
          <button type="button" @click="changePage(currentPage - 1)" :disabled="currentPage === 1" class="px-3.5 py-2 min-h-[38px] rounded-xl border border-slate-200 font-bold disabled:opacity-40 cursor-pointer">Prev</button>
          <button type="button" @click="changePage(currentPage + 1)" :disabled="currentPage === totalPages" class="px-3.5 py-2 min-h-[38px] rounded-xl border border-slate-200 font-bold disabled:opacity-40 cursor-pointer">Next</button>
        </div>
      </div>
    </div>

</template>

<script setup>
import { SCHEDULE_DATE_FILTER } from '@/utils/scheduleDateFilter';

defineProps({
  actionLoading: { type: [String, Number, null], default: null },
  assignRoute: { type: String, default: '' },
  currentPage: { type: Number, default: 1 },
  effectiveMode: { type: String, default: 'approved' },
  effectiveScheduleDateFilter: { type: String, default: 'all' },
  filteredTickets: { type: Array, default: () => [] },
  loading: Boolean,
  paginatedTickets: { type: Array, default: () => [] },
  paginationRange: { type: Object, required: true },
  showDispatchAction: Boolean,
  showDurations: Boolean,
  emitActions: Boolean,
  tickets: { type: Array, default: () => [] },
  totalPages: { type: Number, default: 1 },
  canRespond: { type: Function, required: true },
  changePage: { type: Function, required: true },
  collabBadge: { type: Function, required: true },
  elapsedFor: { type: Function, required: true },
  emitAction: { type: Function, required: true },
  formatDate: { type: Function, required: true },
  handleEmptyResetDateFilter: { type: Function, required: true },
  hasStarted: { type: Function, required: true },
  isTicketHighlighted: { type: Function, required: true },
  openDetailsModal: { type: Function, required: true },
  respond: { type: Function, required: true },
  startEarly: { type: Function, required: true },
  targetDaysFor: { type: Function, required: true },
});
</script>
