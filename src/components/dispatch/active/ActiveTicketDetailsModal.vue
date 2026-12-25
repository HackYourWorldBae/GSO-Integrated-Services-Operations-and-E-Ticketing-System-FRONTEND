<template>
    <!-- ═══ Full Ticket Details Modal (Matching Approved Tickets Layout) ═══ -->
    <Teleport to="body">
      <div
        v-if="selectedTicketForModal"
        class="fixed inset-0 z-[150] flex items-center justify-center p-3 sm:p-6 bg-slate-950/75 animate-fade-in overflow-y-auto pointer-events-auto"
        @click.self="$emit('close')"
      >
        <div class="bg-white rounded-3xl max-w-3xl w-full shadow-2xl border border-slate-200 animate-scale-up flex flex-col max-h-[calc(100dvh-2rem)] sm:max-h-[88vh] overflow-hidden my-auto">
          
          <!-- Fixed Modal Header -->
          <div class="p-5 sm:p-6 pb-4 border-b border-slate-100 flex items-start justify-between gap-4 shrink-0 bg-white">
            <div>
              <div class="flex flex-wrap items-center gap-2.5 mb-1.5">
                <span
                  :class="[
                    'font-mono text-base sm:text-lg font-black px-3.5 py-1 rounded-xl border',
                    themeMonoBadge
                  ]"
                >
                  #{{ selectedTicketForModal.id }}
                </span>
                <span class="text-xs sm:text-sm font-bold text-slate-400">
                  <template v-if="isModalBorrowing">
                    Picked up on {{ formatDate(modalBorrowingPickupDate) }}
                  </template>
                  <template v-else>
                    Started on {{ formatDate(getTicketStartTime(selectedTicketForModal)) }}
                  </template>
                </span>
                <span
                  v-if="isModalBorrowing"
                  :class="[
                    'px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider border',
                    modalBorrowingStatus === 'overdue'
                      ? 'bg-rose-100 text-rose-800 border-rose-200'
                      : 'bg-blue-100 text-blue-800 border-blue-200'
                  ]"
                >
                  {{ modalBorrowingStatusLabel }}
                </span>
                <span
                  v-else-if="selectedTicketForModal.current_step == 6 || selectedTicketForModal.status === 'resolved'"
                  class="px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-900 text-[10px] font-black uppercase tracking-wider border border-amber-200"
                >
                  ★ Awaiting Requestor Rating
                </span>
                <span
                  v-else
                  class="px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[10px] font-black uppercase tracking-wider border border-emerald-200"
                >
                  Active Dispatch
                </span>
                <span
                  v-if="isCollabTicket(selectedTicketForModal)"
                  class="px-2.5 py-0.5 rounded-full bg-indigo-100 text-indigo-800 text-[10px] font-black uppercase tracking-wider border border-indigo-200 inline-flex items-center gap-1 shadow-2xs"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" class="w-3 h-3 text-indigo-600 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                  </svg>
                  Cross-Unit Collaboration
                </span>
              </div>
              <h3 class="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
                {{ isModalBorrowing ? 'Borrowed Request Details' : isCollabTicket(selectedTicketForModal) ? 'Joint Collaboration Work Details' : ((selectedTicketForModal.current_step == 6 || selectedTicketForModal.status === 'resolved') ? 'Completed Ticket Details' : 'Active Work Details') }}
              </h3>
              <p class="text-xs text-slate-500 font-medium mt-0.5">
                {{ isModalBorrowing ? 'Borrowed item particulars, pickup and return schedule, and borrower information' : isCollabTicket(selectedTicketForModal) ? 'Multi-unit dispatched personnel parameters, active timeline, and institutional particulars' : ((selectedTicketForModal.current_step == 6 || selectedTicketForModal.status === 'resolved') ? 'Job marked completed by dispatch admin. Awaiting client rating and closure from their dashboard.' : 'Real-time assignment parameters, elapsed work tracking, and requester particulars') }}
              </p>
            </div>
            <button
              type="button"
              @click="$emit('close')"
              class="text-slate-400 hover:text-slate-700 p-2 rounded-xl hover:bg-slate-100 transition-colors cursor-pointer shrink-0"
              title="Close modal"
            >
              <svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          <!-- Scrollable Modal Body -->
          <div class="p-5 sm:p-6 overflow-y-auto space-y-4 sm:space-y-5 custom-scrollbar text-xs flex-1">
            
            <!-- Borrowed Request Status & Schedule Card (Active Borrowing) -->
            <div v-if="isModalBorrowing" class="p-4 sm:p-5 rounded-2xl bg-gradient-to-br from-amber-950 via-slate-900 to-slate-900 text-white space-y-3 shadow-xs">
              <div class="flex items-center justify-between">
                <div class="flex items-center gap-2">
                  <span class="text-[10px] font-black uppercase tracking-widest text-amber-300">Borrowed Item Tracking</span>
                </div>
                <span
                  :class="[
                    'px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider border',
                    modalBorrowingStatus === 'overdue'
                      ? 'bg-rose-500/20 text-rose-300 border-rose-500/30'
                      : 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30'
                  ]"
                >
                  {{ modalBorrowingStatusLabel }}
                </span>
              </div>
              <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-white/10 text-xs">
                <div>
                  <span class="text-[9px] text-slate-400 uppercase font-black block">Date Picked Up</span>
                  <span class="font-bold text-white text-sm">{{ formatDate(modalBorrowingPickupDate) }}</span>
                </div>
                <div>
                  <span class="text-[9px] text-amber-300 uppercase font-black block">Expected Return Date</span>
                  <span class="font-bold text-amber-200 text-sm">{{ formatDate(selectedTicketForModal.borrowing?.expected_return_date || selectedTicketForModal.expected_return_date) }}</span>
                </div>
              </div>
            </div>

            <!-- Cross-Unit Collaboration Personnel Section (Separated Per Unit) -->
            <div v-else-if="isCollabTicket(selectedTicketForModal)" class="space-y-3.5">
              <!-- Header Bar -->
              <div class="p-4 sm:p-5 rounded-2xl bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 text-white shadow-xs space-y-3">
                <div class="flex flex-wrap items-center justify-between gap-2">
                  <div class="flex items-center gap-2.5">
                    <span class="inline-flex items-center justify-center w-8 h-8 rounded-xl bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
                      <svg xmlns="http://www.w3.org/2000/svg" class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                      </svg>
                    </span>
                    <div>
                      <span class="text-[10px] font-black uppercase tracking-widest text-indigo-300 block">Cross-Unit Joint Roster</span>
                      <p class="text-sm sm:text-base font-black text-white leading-none mt-0.5">Multi-Unit Dispatched Personnel</p>
                    </div>
                  </div>
                  <div class="flex items-center gap-1.5">
                    <span class="px-2.5 py-1 rounded-full bg-indigo-500/20 text-indigo-200 text-[11px] font-black border border-indigo-500/30">
                      {{ getTotalCollabWorkers(selectedTicketForModal) }} {{ getTotalCollabWorkers(selectedTicketForModal) === 1 ? 'Worker' : 'Total Workers' }}
                    </span>
                    <span class="px-2.5 py-1 rounded-full bg-emerald-500/20 text-emerald-300 text-[10px] font-black uppercase tracking-wider border border-emerald-500/30">
                      {{ liveDurations[selectedTicketForModal.id] || computeLiveDuration(selectedTicketForModal.assignment, selectedTicketForModal.overtime_hours) || 'Working' }}
                    </span>
                  </div>
                </div>

                <!-- Joint Schedule & Scope Details -->
                <div class="pt-2.5 border-t border-white/10 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-300">
                  <div>
                    <span class="text-[9px] text-slate-400 uppercase font-black block">Started On</span>
                    <span class="font-bold text-white text-xs sm:text-sm">{{ formatDate(getTicketStartTime(selectedTicketForModal)) }}</span>
                  </div>
                  <div>
                    <span class="text-[9px] text-slate-400 uppercase font-black block">Target Duration</span>
                    <span class="font-bold text-white text-xs sm:text-sm">{{ selectedTicketForModal.working_days || selectedTicketForModal.assignment?.working_days || 1 }} Day(s)</span>
                  </div>
                  <div v-if="selectedTicketForModal.overtime_hours" class="text-right">
                    <span class="text-[9px] text-slate-400 uppercase font-black block">Overtime</span>
                    <span class="font-bold text-amber-300 text-xs sm:text-sm">{{ selectedTicketForModal.overtime_hours }} hrs</span>
                  </div>
                  <div v-if="selectedTicketForModal.scope_of_work" class="text-right max-w-xs">
                    <span class="text-[9px] text-indigo-300 uppercase font-black block">Collaboration Scope</span>
                    <span class="text-[11px] text-slate-300 line-clamp-1 italic" :title="selectedTicketForModal.scope_of_work">"{{ selectedTicketForModal.scope_of_work }}"</span>
                  </div>
                </div>
              </div>

              <!-- Dedicated Card Per Participating Unit -->
              <div class="space-y-3">
                <div
                  v-for="unitGroup in getCollabUnitsWithWorkers(selectedTicketForModal)"
                  :key="unitGroup.code"
                  :class="[
                    'rounded-2xl border p-4 sm:p-5 transition-all shadow-xs',
                    unitGroup.code === 'LEAU'
                      ? 'bg-emerald-50/40 border-emerald-200/90'
                      : unitGroup.code === 'SSU'
                        ? 'bg-indigo-50/40 border-indigo-200/90'
                        : 'bg-amber-50/40 border-amber-200/90'
                  ]"
                >
                  <!-- Unit Header -->
                  <div
                    class="flex flex-wrap items-center justify-between gap-2 pb-3 border-b"
                    :class="unitGroup.code === 'LEAU' ? 'border-emerald-200/60' : unitGroup.code === 'SSU' ? 'border-indigo-200/60' : 'border-amber-200/60'"
                  >
                    <div class="flex items-center gap-2.5 min-w-0">
                      <span
                        :class="[
                          'font-mono text-xs sm:text-sm font-black px-2.5 py-1 rounded-lg border shrink-0',
                          unitGroup.code === 'LEAU'
                            ? 'bg-emerald-100 text-emerald-900 border-emerald-300'
                            : unitGroup.code === 'SSU'
                              ? 'bg-indigo-100 text-indigo-900 border-indigo-300'
                              : 'bg-amber-100 text-amber-900 border-amber-300'
                        ]"
                      >
                        {{ unitGroup.code }}
                      </span>
                      <div class="min-w-0">
                        <div class="flex items-center gap-1.5 flex-wrap">
                          <h4 class="text-xs sm:text-sm font-black text-slate-900 leading-tight">{{ unitGroup.name }}</h4>
                          <span
                            v-if="unitGroup.isMyUnit"
                            class="px-1.5 py-0.5 rounded text-[9px] font-black uppercase tracking-wider bg-slate-900 text-white"
                          >
                            Your Unit
                          </span>
                        </div>
                        <span class="text-[10px] font-bold text-slate-500 uppercase tracking-wider">
                          {{ unitGroup.roleLabel }}
                        </span>
                      </div>
                    </div>

                    <!-- Dispatch Count / Status Badge -->
                    <div class="flex items-center gap-2">
                      <span
                        v-if="unitGroup.hasDispatched"
                        :class="[
                          'px-2.5 py-1 rounded-full text-[11px] font-black border flex items-center gap-1.5 shadow-2xs',
                          unitGroup.code === 'LEAU'
                            ? 'bg-emerald-100/90 text-emerald-800 border-emerald-300'
                            : unitGroup.code === 'SSU'
                              ? 'bg-indigo-100/90 text-indigo-800 border-indigo-300'
                              : 'bg-amber-100/90 text-amber-800 border-amber-300'
                        ]"
                      >
                        <svg xmlns="http://www.w3.org/2000/svg" class="w-3.5 h-3.5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M5 13l4 4L19 7" />
                        </svg>
                        {{ unitGroup.count }} {{ unitGroup.count === 1 ? 'Worker Assigned' : 'Workers Assigned' }}
                      </span>
                      <span
                        v-else
                        class="px-2.5 py-1 rounded-full text-[11px] font-black bg-rose-100 text-rose-800 border border-rose-200 flex items-center gap-1.5 shadow-2xs"
                      >
                        <svg xmlns="http://www.w3.org/2000/svg" class="w-3.5 h-3.5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                        Awaiting Dispatch
                      </span>
                    </div>
                  </div>

                  <!-- Unit Workers Roster -->
                  <div class="pt-3">
                    <div v-if="unitGroup.workers.length > 0" class="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      <div
                        v-for="(worker, wIdx) in unitGroup.workers"
                        :key="worker.id || wIdx"
                        class="flex items-center gap-3 p-3 rounded-xl bg-white border border-slate-200/80 shadow-2xs hover:border-slate-300 transition-colors"
                      >
                        <!-- Avatar -->
                        <div
                          :class="[
                            'w-9 h-9 rounded-lg flex items-center justify-center font-black text-xs shrink-0 border',
                            unitGroup.code === 'LEAU'
                              ? 'bg-emerald-100 text-emerald-800 border-emerald-200'
                              : unitGroup.code === 'SSU'
                                ? 'bg-indigo-100 text-indigo-800 border-indigo-200'
                                : 'bg-amber-100 text-amber-800 border-amber-200'
                          ]"
                        >
                          {{ getWorkerInitials(worker.name) }}
                        </div>
                        <!-- Info -->
                        <div class="min-w-0 flex-1">
                          <p class="text-xs sm:text-sm font-black text-slate-900 leading-tight truncate">{{ worker.name }}</p>
                          <div class="flex items-center gap-1.5 mt-1 flex-wrap">
                            <span
                              :class="[
                                'inline-flex items-center px-2 py-0.5 rounded-md text-[10px] font-bold border truncate',
                                unitGroup.code === 'LEAU'
                                  ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                                  : unitGroup.code === 'SSU'
                                    ? 'bg-indigo-50 text-indigo-800 border-indigo-200'
                                    : 'bg-amber-50 text-amber-800 border-amber-200'
                              ]"
                            >
                              {{ worker.profession }}
                            </span>
                            <span v-if="worker.contact" class="text-[10px] text-slate-500 font-semibold flex items-center gap-1 truncate">
                              <svg xmlns="http://www.w3.org/2000/svg" class="w-2.5 h-2.5 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                              </svg>
                              {{ worker.contact }}
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>

                    <!-- Empty State for this Unit -->
                    <div
                      v-else
                      class="flex flex-col sm:flex-row items-center justify-between gap-3 p-3.5 rounded-xl bg-white/80 border border-dashed border-slate-300 text-slate-600 text-xs"
                    >
                      <div class="flex items-center gap-2">
                        <svg xmlns="http://www.w3.org/2000/svg" class="w-4 h-4 text-amber-500 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                        <span>No personnel dispatched yet by <strong>{{ unitGroup.code }}</strong> for this active engagement.</span>
                      </div>
                      <button
                        v-if="unitGroup.isMyUnit"
                        type="button"
                        @click="goToDispatchWorkers(selectedTicketForModal)"
                        class="px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-black uppercase tracking-wider transition-all shadow-2xs active:scale-95 cursor-pointer shrink-0 inline-flex items-center gap-1.5"
                      >
                        <svg xmlns="http://www.w3.org/2000/svg" class="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z" />
                        </svg>
                        <span>Dispatch {{ unitGroup.code }} Workers</span>
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <!-- Assigned Personnel & Live Timeline Card (job tickets only — borrowed requests have no field workers) -->
            <div v-else class="p-4 sm:p-5 rounded-2xl bg-gradient-to-br from-slate-900 to-slate-800 text-white space-y-3">
              <div class="flex items-center justify-between">
                <div class="flex items-center gap-2">
                  <span class="text-[10px] font-black uppercase tracking-widest text-slate-400">Active Field Personnel</span>
                  <span v-if="getAssignedWorkers(selectedTicketForModal).length > 0" class="px-2 py-0.5 rounded-full bg-slate-700 text-slate-300 text-[10px] font-black">
                    {{ getAssignedWorkers(selectedTicketForModal).length }} {{ getAssignedWorkers(selectedTicketForModal).length === 1 ? 'Worker' : 'Workers' }}
                  </span>
                </div>
                <span class="px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 text-[10px] font-black uppercase tracking-wider border border-emerald-500/30">
                  {{ liveDurations[selectedTicketForModal.id] || computeLiveDuration(selectedTicketForModal.assignment, selectedTicketForModal.overtime_hours) || 'Working' }}
                </span>
              </div>

              <!-- Workers Grid -->
              <div v-if="getAssignedWorkers(selectedTicketForModal).length > 0" class="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <div
                  v-for="(worker, wIdx) in getAssignedWorkers(selectedTicketForModal)"
                  :key="worker.id || wIdx"
                  class="flex items-center gap-3 p-3 rounded-xl bg-slate-800/90 border border-slate-700/70"
                >
                  <div class="w-9 h-9 rounded-lg bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 flex items-center justify-center font-black text-xs shrink-0">
                    {{ getWorkerInitials(worker.name) }}
                  </div>
                  <div class="min-w-0 flex-1">
                    <p class="text-xs sm:text-sm font-black text-white leading-tight truncate">{{ worker.name }}</p>
                    <div class="flex items-center gap-1.5 mt-1 flex-wrap">
                      <span class="inline-flex items-center px-2 py-0.5 rounded-md bg-emerald-500/15 text-emerald-300 text-[10px] font-bold border border-emerald-500/25 truncate">
                        {{ worker.profession }}
                      </span>
                      <span v-if="worker.contact" class="text-[10px] text-slate-400 truncate">
                        {{ worker.contact }}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
              <div v-else class="text-xs text-slate-400 italic">
                No personnel assigned.
              </div>

              <div class="pt-2 border-t border-white/10 grid grid-cols-2 sm:grid-cols-3 gap-2 text-[11px] text-slate-300">
                <div>
                  <span class="text-[9px] text-slate-400 uppercase font-black block">Start Date</span>
                  <span class="font-bold text-white">{{ formatDate(getTicketStartTime(selectedTicketForModal)) }}</span>
                </div>
                <div>
                  <span class="text-[9px] text-slate-400 uppercase font-black block">Target Duration</span>
                  <span class="font-bold text-white">{{ selectedTicketForModal.working_days || selectedTicketForModal.assignment?.working_days || 1 }} Day(s)</span>
                </div>
                <div>
                  <span class="text-[9px] text-slate-400 uppercase font-black block">Overtime</span>
                  <span class="font-bold text-amber-300">{{ selectedTicketForModal.overtime_hours ? `${selectedTicketForModal.overtime_hours} hrs` : 'None' }}</span>
                </div>
              </div>
            </div>

            <!-- Requester & Location Cards -->
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
              <!-- Requester Profile -->
              <div class="p-4 sm:p-5 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-2">
                <span class="text-xs font-bold uppercase tracking-wider text-slate-500 block">{{ isModalBorrowing ? 'Borrower Profile' : 'Requester Profile' }}</span>
                <p class="text-base sm:text-lg font-black text-slate-900 leading-tight">{{ selectedTicketForModal.requester }}</p>
                <p class="text-xs text-slate-600 font-semibold flex items-center gap-2">
                  <svg class="w-4 h-4 text-slate-400 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"/>
                  </svg>
                  <span class="truncate">{{ selectedTicketForModal.email || 'No institutional email' }}</span>
                </p>
                <a
                  v-if="selectedTicketForModal.contact_number && selectedTicketForModal.contact_number !== 'N/A'"
                  :href="`tel:${selectedTicketForModal.contact_number}`"
                  class="inline-flex items-center gap-2 mt-1 px-3 py-1.5 rounded-xl bg-emerald-50 border border-emerald-200 hover:bg-emerald-100 transition-colors group w-fit"
                >
                  <svg class="w-4 h-4 text-emerald-600 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z"/>
                  </svg>
                  <span class="text-base sm:text-lg font-black font-mono tracking-wide text-emerald-800 group-hover:text-emerald-900">{{ selectedTicketForModal.contact_number }}</span>
                </a>
                <p v-else class="text-xs text-slate-400 font-semibold flex items-center gap-2 mt-1">
                  <svg class="w-4 h-4 text-slate-300 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z"/>
                  </svg>
                  <span>No contact number on file</span>
                </p>
              </div>

              <!-- Designated Location -->
              <div class="p-4 sm:p-5 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-2">
                <span class="text-xs font-bold uppercase tracking-wider text-slate-500 block">{{ isModalBorrowing ? 'Department / College' : 'Designated Location' }}</span>
                <p class="text-base sm:text-lg font-black text-slate-900 leading-tight">
                  {{ selectedTicketForModal.location || selectedTicketForModal.college_building || 'Main Campus' }}
                </p>
                <p class="text-xs text-slate-500 font-semibold flex items-center gap-2">
                  <svg class="w-4 h-4 text-slate-400 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4"/>
                  </svg>
                  <span>{{ isModalBorrowing ? 'Academic Unit / Department' : 'Campus Facility / Building' }}</span>
                </p>
                <!-- Emphasized Room Below Building (Job Requests) / Borrower ID (Borrowing Requests) -->
                <div v-if="!isModalBorrowing">
                  <div v-if="selectedTicketForModal.office_room && selectedTicketForModal.office_room !== 'N/A'" class="pt-0.5">
                    <div class="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-white border border-slate-200/90 shadow-2xs text-slate-800">
                      <svg class="w-4 h-4 text-slate-400 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M18 20V6a2 2 0 00-2-2H8a2 2 0 00-2 2v14 M2 20h20 M14 12v.01" />
                      </svg>
                      <span class="text-xs font-bold text-slate-500">Room / Office:</span>
                      <span class="text-sm sm:text-base font-black text-slate-900 tracking-tight">{{ selectedTicketForModal.office_room }}</span>
                    </div>
                  </div>
                  <p v-else class="text-xs text-slate-400 font-semibold flex items-center gap-2 mt-1">
                    <svg class="w-4 h-4 text-slate-300 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4"/>
                    </svg>
                    <span>No specific room designated</span>
                  </p>
                </div>
                <div v-else>
                  <div
                    v-if="selectedTicketForModal.borrowing?.borrower_id_number || (selectedTicketForModal.office_room && selectedTicketForModal.office_room !== 'N/A')"
                    class="pt-0.5"
                  >
                    <div class="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-white border border-slate-200/90 shadow-2xs text-slate-800">
                      <svg class="w-4 h-4 text-slate-400 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 6H5a2 2 0 00-2 2v9a2 2 0 002 2h14a2 2 0 002-2V8a2 2 0 00-2-2h-5m-4 0V5a2 2 0 114 0v1m-4 0a2 2 0 104 0m-5 8a2 2 0 100-4 2 2 0 000 4zm0 0c1.306 0 2.417.835 2.83 2M9 14a3.001 3.001 0 00-2.83 2M15 11h3m-3 4h2" />
                      </svg>
                      <span class="text-xs font-bold text-slate-500">ID / Office:</span>
                      <span class="text-sm sm:text-base font-black text-slate-900 tracking-tight">{{ selectedTicketForModal.borrowing?.borrower_id_number || selectedTicketForModal.office_room }}</span>
                    </div>
                  </div>
                  <p v-else class="text-xs text-slate-400 font-semibold flex items-center gap-2 mt-1">
                    <svg class="w-4 h-4 text-slate-300 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4"/>
                    </svg>
                    <span>No specific office or ID designated</span>
                  </p>
                </div>
              </div>
            </div>

            <!-- Borrowing Request Particulars -->
            <BorrowingDetailsSection
              v-if="isBorrowingService(selectedTicketForModal)"
              :ticket="selectedTicketForModal"
            />

            <!-- Service & Job Particulars (Non-borrowing requests) -->
            <div v-else class="p-4 sm:p-5 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-2.5">
              <div class="flex items-center justify-between gap-3">
                <span class="text-xs font-bold uppercase tracking-wider text-slate-500">Job Particular &amp; Nature of Work</span>
                <span
                  :class="[
                    'px-3 py-0.5 rounded-full text-xs font-black uppercase tracking-wider border',
                    themeStatusBadge
                  ]"
                >
                  {{ selectedTicketForModal.service || selectedTicketForModal.type }}
                </span>
              </div>
              <p class="text-base sm:text-lg text-slate-900 leading-relaxed font-medium whitespace-pre-wrap bg-white p-4 sm:p-5 rounded-2xl border border-slate-200/80 shadow-2xs">
                {{ selectedTicketForModal.job_description || selectedTicketForModal.description || selectedTicketForModal.title || 'No detailed scope notes provided.' }}
              </p>
            </div>

            <!-- Official Job Order Document Section (Non-borrowing requests) -->
            <div v-if="!isBorrowingService(selectedTicketForModal)" class="p-4 sm:p-5 rounded-2xl bg-white border border-slate-200/90 shadow-2xs space-y-3">
              <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div class="flex items-center gap-3">
                  <div :class="['w-10 h-10 rounded-xl flex items-center justify-center font-bold border shrink-0', themeAttachmentIconBg]">
                    <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                    </svg>
                  </div>
                  <div>
                    <h4 class="text-xs sm:text-sm font-black text-slate-900 leading-tight">
                      Official Job Order (QM-GSO-{{ unitCode }}-01)
                    </h4>
                    <p class="text-[11px] text-slate-500 font-medium mt-0.5">
                      Official job request document filled with requester information, location, designated personnel, and scheduled dates.
                    </p>
                  </div>
                </div>
                <div class="flex items-center gap-2 shrink-0 flex-wrap sm:flex-nowrap">
                  <button
                    type="button"
                    @click="handleDirectRegenerate(selectedTicketForModal)"
                    class="px-3.5 py-2 rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-300 text-xs font-black uppercase tracking-wider transition-all shadow-xs active:scale-95 flex items-center justify-center gap-1.5 cursor-pointer"
                    title="Re-inject latest ticket data and generate fresh document"
                  >
                    <svg class="h-4 w-4 text-amber-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                    </svg>
                    <span>Re-generate</span>
                  </button>

                  <button
                    type="button"
                    @click="openJobOrderDocument(selectedTicketForModal)"
                    class="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-black uppercase tracking-wider transition-all shadow-xs active:scale-95 flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4 text-emerald-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z" />
                    </svg>
                    <span>Print / View Job Order</span>
                  </button>
                </div>
              </div>
            </div>

            <!-- Attachments & Proof Documents -->
            <div class="space-y-2.5">
              <span class="text-xs font-black uppercase tracking-wider text-slate-700 flex items-center gap-2">
                <span :class="['w-2 h-3 rounded-full', themeBarColor]"></span>
                Attached images and documents ({{ (selectedTicketForModal.attachments || []).length }})
              </span>

              <div v-if="!selectedTicketForModal.attachments || selectedTicketForModal.attachments.length === 0" class="p-4 rounded-2xl bg-slate-50 border border-dashed border-slate-200 text-center text-slate-400 text-xs">
                No files or images attached to this ticket.
              </div>

              <div v-else class="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <div
                  v-for="(file, idx) in selectedTicketForModal.attachments"
                  :key="idx"
                  @click="downloadAttachment(file)"
                  :class="[
                    'flex items-center justify-between p-3.5 rounded-2xl bg-white border border-slate-200 cursor-pointer transition-all shadow-2xs group',
                    themeAttachmentHover
                  ]"
                >
                  <div class="flex items-center gap-2.5 truncate">
                    <div :class="['w-8 h-8 rounded-xl flex items-center justify-center shrink-0', themeAttachmentIconBg]">
                      <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15.172 7l-6.586 6.586a2 2 0 102.828 2.828l6.414-6.586a4 4 0 00-5.656-5.656l-6.415 6.585a6 6 0 108.486 8.486L20.5 13"/>
                      </svg>
                    </div>
                    <span class="text-xs font-bold text-slate-800 truncate group-hover:text-slate-900">{{ file.file_name || 'Attachment' }}</span>
                  </div>
                  <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4 text-slate-400 group-hover:text-slate-700 shrink-0 ml-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                  </svg>
                </div>
              </div>
            </div>
          </div>

          <!-- Fixed Modal Footer Actions -->
          <div class="p-4 sm:p-5 bg-slate-50 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3 shrink-0">
            <button
              type="button"
              @click="$emit('close')"
              class="px-5 py-2.5 rounded-xl bg-white border border-slate-200 hover:bg-slate-100 text-slate-700 text-xs font-bold transition-colors cursor-pointer shadow-2xs"
            >
              Close Full Info
            </button>

            <div class="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 w-full sm:w-auto">
              <!-- Borrowed request: return flow only (no job-order / extension / materials / completion) -->
              <template v-if="isModalBorrowing">
                <button
                  type="button"
                  @click="openBorrowReturnModal(selectedTicketForModal)"
                  class="px-5 py-2.5 min-h-[40px] rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-black transition-all shadow-xs active:scale-95 cursor-pointer touch-manipulation flex items-center justify-center gap-1.5"
                  title="Record item return (auto-archives, no rating)"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M5 13l4 4L19 7" />
                  </svg>
                  <span>Mark Returned</span>
                </button>
              </template>

              <template v-else>
              <!-- Collaborating Unit Dispatch Worker Shortcut -->
              <button
                v-if="isCollabTicket(selectedTicketForModal) && canDispatchCollabWorkers(selectedTicketForModal)"
                type="button"
                @click="goToDispatchWorkers(selectedTicketForModal)"
                class="px-4 py-2.5 min-h-[40px] rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-black uppercase tracking-wider transition-all shadow-xs active:scale-95 cursor-pointer touch-manipulation flex items-center justify-center gap-1.5"
              >
                <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z" />
                </svg>
                <span>Dispatch {{ unitCode }} Workers</span>
              </button>

              <button
                type="button"
                @click="openJobOrderDocument(selectedTicketForModal)"
                class="px-4 py-2.5 min-h-[40px] rounded-xl bg-white border border-slate-300 hover:bg-slate-100 text-slate-800 text-xs font-black uppercase tracking-wider transition-all shadow-2xs active:scale-95 cursor-pointer touch-manipulation flex items-center justify-center gap-1.5"
                title="Print official Job Order document"
              >
                <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4 text-slate-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z" />
                </svg>
                <span>Print Job Order</span>
              </button>

              <template v-if="selectedTicketForModal.current_step == 6 || selectedTicketForModal.status === 'resolved'">
                <button
                  type="button"
                  @click="(() => { const t = selectedTicketForModal; $emit('close'); openReceiptModal(t); })()"
                  class="px-5 py-2.5 min-h-[40px] rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-black transition-all shadow-xs active:scale-95 cursor-pointer touch-manipulation flex items-center justify-center gap-1.5"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                  </svg>
                  <span>View Material Receipt</span>
                </button>
              </template>

              <template v-else>
                <button
                  v-if="!isCollabTicket(selectedTicketForModal) || selectedTicketForModal.is_requesting_unit"
                  type="button"
                  @click="(() => { const t = selectedTicketForModal; $emit('close'); openExtensionModal(t); })()"
                  class="px-4 py-2.5 min-h-[40px] rounded-xl bg-amber-50 border border-amber-200 text-amber-800 hover:bg-amber-100 text-xs font-black transition-colors cursor-pointer touch-manipulation flex items-center justify-center"
                >
                  Grant Extension
                </button>
                <button
                  type="button"
                  @click="(() => { const t = selectedTicketForModal; $emit('close'); openNotationModal(t); })()"
                  class="px-4 py-2.5 min-h-[40px] rounded-xl bg-slate-100 border border-slate-200 text-slate-700 hover:bg-slate-200 text-xs font-black transition-colors cursor-pointer touch-manipulation flex items-center justify-center gap-1.5"
                  title="Post update or notation to requestor"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4 text-slate-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M7 8h10M7 12h4m1 8l-4-4H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-3l-4 4z" />
                  </svg>
                  <span>Update / Note</span>
                </button>
                <button
                  v-if="!isCollabTicket(selectedTicketForModal) || selectedTicketForModal.is_requesting_unit"
                  type="button"
                  @click="(() => { const t = selectedTicketForModal; $emit('close'); openAdjustModal(t); })()"
                  class="px-4 py-2.5 min-h-[40px] rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 hover:bg-emerald-100 text-xs font-black transition-colors cursor-pointer touch-manipulation flex items-center justify-center gap-1.5"
                >
                  <span>Adjust Materials</span>
                </button>
                <button
                  v-if="!isCollabTicket(selectedTicketForModal) || selectedTicketForModal.is_requesting_unit"
                  type="button"
                  @click="(() => { const t = selectedTicketForModal; $emit('close'); openMaterialCompletionModal(t); })()"
                  :class="[
                    'px-5 py-2.5 min-h-[40px] rounded-xl text-white text-xs font-black transition-all shadow-xs active:scale-95 cursor-pointer touch-manipulation flex items-center justify-center',
                    themeAccentBg
                  ]"
                >
                  Complete Job
                </button>
              </template>
              </template>
            </div>
          </div>

        </div>
      </div>
    </Teleport>

    <!-- ═══ Borrowed Request Return Modal ═══ -->
    <Teleport to="body">
      <div v-if="borrowReturnTarget" class="fixed inset-0 z-[160] flex items-center justify-center p-4 bg-slate-950/75 animate-fade-in overflow-y-auto pointer-events-auto" @click.self="$emit('close-borrow-return')">
        <div class="bg-white rounded-3xl w-full max-w-md p-5 sm:p-6 shadow-2xl border border-slate-100 my-auto">
          <h3 class="text-lg font-black text-slate-900">Mark Returned — #{{ borrowReturnTarget.ticket_id || borrowReturnTarget.id }}</h3>
          <p class="text-xs text-slate-500 mt-1">Returning auto-archives the ticket as completed. No rating form is shown to the end user.</p>
          <div class="space-y-3 mt-4">
            <div>
              <label class="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-1">Return Condition *</label>
              <select v-model="borrowReturnForm.condition" class="w-full px-4 py-3 min-h-[44px] rounded-xl border border-slate-200 text-sm font-bold focus:outline-none focus:ring-2 focus:ring-emerald-500 cursor-pointer bg-white">
                <option value="excellent">Excellent</option>
                <option value="good">Good</option>
                <option value="fair">Fair</option>
                <option value="damaged">Damaged</option>
                <option value="lost">Lost</option>
              </select>
            </div>
            <div>
              <label class="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-1">Return Notes</label>
              <textarea v-model="borrowReturnForm.notes" rows="2" placeholder="Condition notes, damages, missing parts..." class="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-emerald-500 resize-none" />
            </div>
          </div>
          <div class="flex items-center justify-end gap-2 mt-5">
            <button type="button" @click="$emit('close-borrow-return')" class="px-5 py-3 min-h-[44px] rounded-xl border border-slate-200 text-xs font-black text-slate-600 hover:bg-slate-50 cursor-pointer">Cancel</button>
            <button type="button" @click="doBorrowReturn" :disabled="borrowReturnLoading" class="px-5 py-3 min-h-[44px] rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-black cursor-pointer disabled:opacity-50">
              {{ borrowReturnLoading ? 'Saving...' : 'Confirm Return' }}
            </button>
          </div>
        </div>
      </div>
    </Teleport>

</template>

<script setup>
import BorrowingDetailsSection from '@/components/dispatch/BorrowingDetailsSection.vue';

defineProps({
  selectedTicketForModal: { type: Object, default: null },
  borrowReturnTarget: { type: Object, default: null },
  borrowReturnLoading: Boolean,
  unitCode: { type: String, required: true },
  isModalBorrowing: Boolean,
  liveDurations: { type: Object, default: () => ({}) },
  modalBorrowingPickupDate: { type: String, default: '' },
  modalBorrowingStatus: { type: String, default: '' },
  modalBorrowingStatusLabel: { type: String, default: '' },
  themeAccentBg: { type: String, default: '' },
  themeAttachmentHover: { type: String, default: '' },
  themeAttachmentIconBg: { type: String, default: '' },
  themeBarColor: { type: String, default: '' },
  themeMonoBadge: { type: String, default: '' },
  themeStatusBadge: { type: String, default: '' },
  canDispatchCollabWorkers: { type: Function, required: true },
  computeLiveDuration: { type: Function, required: true },
  doBorrowReturn: { type: Function, required: true },
  downloadAttachment: { type: Function, required: true },
  formatDate: { type: Function, required: true },
  getAssignedWorkers: { type: Function, required: true },
  getCollabUnitsWithWorkers: { type: Function, required: true },
  getTicketStartTime: { type: Function, required: true },
  getTotalCollabWorkers: { type: Function, required: true },
  getWorkerInitials: { type: Function, required: true },
  goToDispatchWorkers: { type: Function, required: true },
  handleDirectRegenerate: { type: Function, required: true },
  isBorrowingService: { type: Function, required: true },
  isCollabTicket: { type: Function, required: true },
  openAdjustModal: { type: Function, required: true },
  openBorrowReturnModal: { type: Function, required: true },
  openExtensionModal: { type: Function, required: true },
  openJobOrderDocument: { type: Function, required: true },
  openMaterialCompletionModal: { type: Function, required: true },
  openNotationModal: { type: Function, required: true },
  openReceiptModal: { type: Function, required: true },
});

const borrowReturnForm = defineModel('borrowReturnForm', { type: Object, required: true });

defineEmits(['close', 'close-borrow-return']);
</script>
