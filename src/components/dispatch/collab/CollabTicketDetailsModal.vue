<template>
    <!-- ═══ Full Comprehensive Collab Ticket Details Modal ═══ -->
    <Teleport to="body">
      <div
        v-if="selectedTicket"
        class="fixed inset-0 z-[150] flex items-center justify-center p-3 sm:p-6 bg-slate-950/75 animate-fade-in overflow-y-auto pointer-events-auto"
        @click.self="$emit('close')"
      >
        <div class="bg-white rounded-3xl max-w-3xl w-full shadow-2xl border border-slate-200 animate-scale-up flex flex-col max-h-[calc(100dvh-2rem)] sm:max-h-[88vh] overflow-hidden my-auto pointer-events-auto" @click.stop>
          
          <!-- Fixed Modal Header -->
          <div class="p-5 sm:p-6 pb-4 border-b border-slate-100 flex items-start justify-between gap-4 shrink-0 bg-white">
            <div>
              <div class="flex flex-wrap items-center gap-2.5 mb-1.5">
                <span class="font-mono text-base sm:text-lg font-black px-3.5 py-1 rounded-xl border text-indigo-700 bg-indigo-50 border-indigo-200">
                  #{{ selectedTicket.id }}
                </span>
                <span v-if="selectedTicket.implementation_date" class="text-xs sm:text-sm font-bold text-slate-400">
                  {{ effectiveMode === 'active' ? 'Started ' : 'Scheduled for ' }}{{ formatDate(selectedTicket.implementation_date) }}
                </span>
                <span :class="['px-2 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider border', collabBadge(selectedTicket).cls]">
                  {{ collabBadge(selectedTicket).label }}
                </span>
                <span class="px-2.5 py-0.5 rounded-full bg-indigo-100 text-indigo-800 text-[10px] font-black uppercase tracking-wider border border-indigo-200 inline-flex items-center gap-1 shadow-2xs">
                  <svg xmlns="http://www.w3.org/2000/svg" class="w-3 h-3 text-indigo-600 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                  </svg>
                  Cross-Unit Collaboration
                </span>
                <span :class="['px-2 py-0.5 rounded text-[10px] font-black uppercase tracking-wider border', selectedTicket.is_outgoing ? 'bg-amber-50 text-amber-800 border-amber-200' : 'bg-indigo-50 text-indigo-800 border-indigo-200']">
                  {{ selectedTicket.is_outgoing ? 'Outgoing Request' : 'Incoming Request' }}
                </span>
              </div>
              <h3 class="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
                {{ selectedTicket.title || selectedTicket.job_description || 'Collaborative Ticket Particulars' }}
              </h3>
              <p class="text-xs text-slate-500 font-medium mt-0.5">
                {{ selectedTicket.requesting_unit_code || 'Unit' }} → {{ selectedTicket.collaborating_unit_code || 'Unit' }} • Requested by {{ selectedTicket.requester || 'Requester' }}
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
            
            <!-- Cross-Unit Collaboration Personnel Section (Separated Per Unit) -->
            <div class="space-y-3.5">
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
                  <div class="flex items-center gap-1.5 flex-wrap">
                    <span class="px-2.5 py-1 rounded-full bg-indigo-500/20 text-indigo-200 text-[11px] font-black border border-indigo-500/30">
                      {{ getTotalCollabWorkers(selectedTicket) }} {{ getTotalCollabWorkers(selectedTicket) === 1 ? 'Worker' : 'Total Workers' }}
                    </span>
                    <span
                      :class="[
                        'px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-wider border',
                        effectiveMode === 'active'
                          ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30'
                          : effectiveMode === 'scheduled'
                            ? 'bg-amber-500/20 text-amber-300 border-amber-500/30'
                            : 'bg-indigo-500/20 text-indigo-300 border-indigo-500/30'
                      ]"
                    >
                      {{ effectiveMode === 'active' ? 'Active Execution' : effectiveMode === 'scheduled' ? 'Scheduled' : 'Awaiting Dispatch' }}
                    </span>
                  </div>
                </div>

                <!-- Joint Schedule & Scope Details -->
                <div class="pt-2.5 border-t border-white/10 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-300">
                  <div class="flex items-center gap-4 flex-wrap">
                    <div v-if="selectedTicket.implementation_date">
                      <span class="text-[9px] text-slate-400 uppercase font-black block">Planned Joint Start Date</span>
                      <span class="font-bold text-white text-xs sm:text-sm">{{ formatDate(selectedTicket.implementation_date) }}</span>
                    </div>
                    <div>
                      <span class="text-[9px] text-slate-400 uppercase font-black block">Target Duration</span>
                      <span class="font-bold text-slate-200 text-xs sm:text-sm">{{ targetDaysFor(selectedTicket) }} {{ targetDaysFor(selectedTicket) === 1 ? 'Day' : 'Days' }}</span>
                    </div>
                    <div v-if="showDurations">
                      <span class="text-[9px] text-indigo-300 uppercase font-black block">Elapsed Working Time</span>
                      <span class="font-bold text-emerald-300 text-xs sm:text-sm flex items-center gap-1">
                        <span class="w-1.5 h-1.5 rounded-full bg-emerald-400"></span>
                        {{ elapsedFor(selectedTicket) }}
                      </span>
                    </div>
                  </div>
                  <div v-if="selectedTicket.scope_of_work || selectedTicket.collaboration_reason" class="text-right max-w-xs">
                    <span class="text-[9px] text-indigo-300 uppercase font-black block">Collaboration Scope</span>
                    <span class="text-[11px] text-slate-300 line-clamp-1 italic" :title="selectedTicket.scope_of_work || selectedTicket.collaboration_reason">
                      "{{ selectedTicket.scope_of_work || selectedTicket.collaboration_reason }}"
                    </span>
                  </div>
                </div>
              </div>

              <!-- Dedicated Card Per Participating Unit -->
              <div class="space-y-3">
                <div
                  v-for="unitGroup in getCollabUnitsWithWorkers(selectedTicket)"
                  :key="unitGroup.code"
                  :class="[
                    'rounded-2xl border p-4 sm:p-5 transition-all shadow-xs',
                    unitGroup.theme.containerClass
                  ]"
                >
                  <!-- Unit Header -->
                  <div
                    class="flex flex-wrap items-center justify-between gap-2 pb-3 border-b"
                    :class="unitGroup.theme.headerBorder"
                  >
                    <div class="flex items-center gap-2.5 min-w-0">
                      <span
                        :class="[
                          'font-mono text-xs sm:text-sm font-black px-2.5 py-1 rounded-lg border shrink-0',
                          unitGroup.theme.badgeClass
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
                          unitGroup.theme.statusClass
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
                            unitGroup.theme.avatarClass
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
                                unitGroup.theme.pillClass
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
                        <span>No personnel dispatched yet by <strong>{{ unitGroup.code }}</strong> for this joint engagement.</span>
                      </div>
                      <button
                        v-if="unitGroup.isMyUnit && showDispatchAction && assignRoute"
                        type="button"
                        @click="goToDispatchWorkers(selectedTicket)"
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

            <!-- Requester & Location Cards -->
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
              <!-- Requester Profile -->
              <div class="p-4 sm:p-5 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-2">
                <span class="text-xs font-bold uppercase tracking-wider text-slate-500 block">Requester Profile</span>
                <p class="text-base sm:text-lg font-black text-slate-900 leading-tight">{{ selectedTicket.requester || 'End User' }}</p>
                <p class="text-xs text-slate-600 font-semibold flex items-center gap-2">
                  <svg class="w-4 h-4 text-slate-400 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"/>
                  </svg>
                  <span class="truncate">{{ selectedTicket.email || 'No institutional email' }}</span>
                </p>
                <a
                  v-if="selectedTicket.contact_number && selectedTicket.contact_number !== 'N/A'"
                  :href="`tel:${selectedTicket.contact_number}`"
                  class="inline-flex items-center gap-2 mt-1 px-3 py-1.5 rounded-xl bg-emerald-50 border border-emerald-200 hover:bg-emerald-100 transition-colors group w-fit"
                >
                  <svg class="w-4 h-4 text-emerald-600 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z"/>
                  </svg>
                  <span class="text-base sm:text-lg font-black font-mono tracking-wide text-emerald-800 group-hover:text-emerald-900">{{ selectedTicket.contact_number }}</span>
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
                <span class="text-[10px] font-black uppercase tracking-wider text-slate-400 block">Designated Location</span>
                <p class="text-base sm:text-lg font-black text-slate-900 leading-tight">
                  {{ selectedTicket.location || selectedTicket.college_building || 'Main Campus' }}
                </p>
                <p class="text-xs text-slate-500 font-semibold flex items-center gap-2">
                  <svg class="w-4 h-4 text-slate-400 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4"/>
                  </svg>
                  <span>Campus Facility / Building</span>
                </p>
                <div v-if="selectedTicket.office_room && selectedTicket.office_room !== 'N/A'" class="pt-0.5">
                  <div class="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-white border border-slate-200/90 shadow-2xs text-slate-800">
                    <svg class="w-4 h-4 text-slate-400 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M18 20V6a2 2 0 00-2-2H8a2 2 0 00-2 2v14 M2 20h20 M14 12v.01" />
                    </svg>
                    <span class="text-xs font-bold text-slate-500">Room / Office:</span>
                    <span class="text-sm sm:text-base font-black text-slate-900 tracking-tight">{{ selectedTicket.office_room }}</span>
                  </div>
                </div>
                <div v-if="selectedTicket.source_of_fund && selectedTicket.source_of_fund !== 'N/A'" class="pt-1">
                  <span class="px-2.5 py-1 rounded-lg bg-amber-50 border border-amber-200 text-amber-900 text-[11px] font-bold inline-block">
                    Fund: {{ selectedTicket.source_of_fund }}
                  </span>
                </div>
              </div>
            </div>

            <!-- Service & Job Particulars -->
            <div class="p-4 sm:p-5 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-2.5">
              <div class="flex items-center justify-between gap-3">
                <span class="text-xs font-bold uppercase tracking-wider text-slate-500">Job Particular &amp; Nature of Work</span>
                <span class="px-3 py-0.5 rounded-full text-xs font-black uppercase tracking-wider border bg-indigo-50 text-indigo-700 border-indigo-200">
                  {{ selectedTicket.service || selectedTicket.service_type || 'General Service' }}
                </span>
              </div>
              <p class="text-base sm:text-lg text-slate-900 leading-relaxed font-medium whitespace-pre-wrap bg-white p-4 sm:p-5 rounded-2xl border border-slate-200/80 shadow-2xs">
                {{ selectedTicket.job_description || selectedTicket.description || selectedTicket.title || 'No detailed scope notes provided.' }}
              </p>
            </div>

            <!-- Official Job Order Document Section -->
            <div class="p-4 sm:p-5 rounded-2xl bg-white border border-slate-200/90 shadow-2xs space-y-3">
              <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div class="flex items-center gap-3">
                  <div class="w-10 h-10 rounded-xl flex items-center justify-center font-bold border shrink-0 bg-indigo-50 text-indigo-700 border-indigo-200">
                    <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                    </svg>
                  </div>
                  <div>
                    <h4 class="text-xs sm:text-sm font-black text-slate-900 leading-tight">
                      Official Job Order (QM-GSO-{{ props.unitCode }}-01)
                    </h4>
                    <p class="text-[11px] text-slate-500 font-medium mt-0.5">
                      Official job request document filled with requester information, location, designated personnel, and scheduled dates.
                    </p>
                  </div>
                </div>
                <div class="flex items-center gap-2 shrink-0 flex-wrap sm:flex-nowrap">
                  <button
                    type="button"
                    @click="openJobOrderDocument(selectedTicket)"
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
                <span class="w-2 h-3 rounded-full bg-indigo-500"></span>
                Attached images and documents ({{ (selectedTicket.attachments || []).length }})
              </span>

              <div v-if="!selectedTicket.attachments || selectedTicket.attachments.length === 0" class="p-4 rounded-2xl bg-slate-50 border border-dashed border-slate-200 text-center text-slate-400 text-xs">
                No files or images attached to this ticket.
              </div>

              <div v-else class="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <div
                  v-for="(file, idx) in selectedTicket.attachments"
                  :key="idx"
                  @click="downloadAttachment(file)"
                  class="flex items-center justify-between p-3.5 rounded-2xl bg-white border border-slate-200 cursor-pointer transition-all shadow-2xs group hover:border-indigo-400 hover:bg-indigo-50/30"
                >
                  <div class="flex items-center gap-2.5 truncate">
                    <div class="w-8 h-8 rounded-xl flex items-center justify-center shrink-0 bg-indigo-50 text-indigo-700">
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

            <div v-if="effectiveMode !== 'approved'" class="p-3.5 rounded-2xl bg-amber-50 border border-amber-200 text-amber-900 text-[11px] font-semibold leading-relaxed">
              Joint tickets auto-start on the implementation date. Only the requesting unit ({{ selectedTicket.requesting_unit_code }}) can start early or mark the ticket complete.
            </div>
          </div>

          <!-- Fixed Modal Footer Actions -->
          <div class="p-4 sm:p-5 bg-slate-50 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3 shrink-0">
            <button type="button" @click="$emit('close')" class="px-5 py-2.5 rounded-xl bg-white border border-slate-200 hover:bg-slate-100 text-slate-700 text-xs font-bold cursor-pointer">
              Close Full Info
            </button>
            <div class="flex items-center gap-2 flex-wrap">
              <template v-if="canRespond(selectedTicket)">
                <button type="button" @click="respond(selectedTicket, 'accepted')" :disabled="actionLoading" class="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-black cursor-pointer disabled:opacity-50">Accept &amp; Coordinate</button>
                <button type="button" @click="respond(selectedTicket, 'declined')" :disabled="actionLoading" class="px-4 py-2.5 rounded-xl bg-white border border-rose-200 text-rose-700 text-xs font-bold cursor-pointer disabled:opacity-50">Decline</button>
              </template>
              <button
                v-if="showDispatchAction && assignRoute && (!selectedTicket.my_unit_dispatched || canDispatchCollabWorkers(selectedTicket))"
                type="button"
                @click="goToDispatchWorkers(selectedTicket)"
                class="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-white text-xs font-black uppercase bg-indigo-600 hover:bg-indigo-700 cursor-pointer shadow-xs active:scale-95"
              >
                <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z" />
                </svg>
                <span>Dispatch {{ props.unitCode }} Workers</span>
              </button>
              <button
                type="button"
                @click="openJobOrderDocument(selectedTicket)"
                class="px-4 py-2.5 rounded-xl bg-white border border-slate-300 hover:bg-slate-100 text-slate-800 text-xs font-black uppercase tracking-wider transition-all shadow-2xs active:scale-95 cursor-pointer flex items-center justify-center gap-1.5"
                title="Print official Job Order document"
              >
                <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4 text-slate-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z" />
                </svg>
                <span>Print Job Order</span>
              </button>
              <button
                v-if="effectiveMode === 'scheduled' && selectedTicket.is_requesting_unit"
                type="button"
                @click="startEarly(selectedTicket)"
                :disabled="actionLoading"
                class="px-5 py-2.5 rounded-xl bg-gradient-to-r from-amber-600 to-amber-700 hover:from-amber-700 hover:to-amber-800 text-white text-xs font-black uppercase cursor-pointer disabled:opacity-50 shadow-xs active:scale-95 flex items-center gap-1.5"
              >
                <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z" />
                </svg>
                <span>Start Job Early</span>
              </button>
              <button
                v-if="effectiveMode === 'active' && selectedTicket.is_requesting_unit && emitActions"
                type="button"
                @click="emitAction('complete', selectedTicket); $emit('close')"
                class="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-black uppercase cursor-pointer shadow-xs active:scale-95 flex items-center gap-1.5"
              >
                <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M5 13l4 4L19 7" />
                </svg>
                <span>Complete Job</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </Teleport>

</template>

<script setup>
defineProps({
  selectedTicket: { type: Object, default: null },
  actionLoading: { type: [String, Number, null], default: null },
  assignRoute: { type: String, default: '' },
  effectiveMode: { type: String, default: 'approved' },
  emitActions: Boolean,
  showDispatchAction: Boolean,
  showDurations: Boolean,
  canDispatchCollabWorkers: { type: Function, required: true },
  canRespond: { type: Function, required: true },
  collabBadge: { type: Function, required: true },
  downloadAttachment: { type: Function, required: true },
  elapsedFor: { type: Function, required: true },
  emitAction: { type: Function, required: true },
  formatDate: { type: Function, required: true },
  getCollabUnitsWithWorkers: { type: Function, required: true },
  getTotalCollabWorkers: { type: Function, required: true },
  getWorkerInitials: { type: Function, required: true },
  goToDispatchWorkers: { type: Function, required: true },
  openJobOrderDocument: { type: Function, required: true },
  respond: { type: Function, required: true },
  startEarly: { type: Function, required: true },
  targetDaysFor: { type: Function, required: true },
});

defineEmits(['close']);
</script>
