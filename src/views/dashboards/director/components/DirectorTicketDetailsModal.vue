<template>
  <!-- ======================= DETAILS MODAL ======================= -->
  <Teleport to="body">
    <div v-if="selectedTicketForModal" class="fixed inset-0 z-[150] flex items-center justify-center p-3 sm:p-6 bg-slate-950/75 animate-fade-in overflow-y-auto pointer-events-auto" @click.self="closeDetailsModal">
      <div class="bg-white rounded-3xl max-w-3xl w-full shadow-2xl border border-slate-200 animate-scale-up flex flex-col max-h-[calc(100dvh-2rem)] sm:max-h-[88vh] overflow-hidden my-auto">
        
        <!-- Modal Header -->
        <div class="p-5 sm:p-6 pb-4 border-b border-slate-100 flex items-start justify-between gap-4 shrink-0 bg-white">
          <div>
            <div class="flex flex-wrap items-center gap-2.5 mb-1.5">
              <span class="font-mono text-base sm:text-lg font-black text-emerald-800 bg-emerald-50 px-3.5 py-1 rounded-xl border border-emerald-200">
                #{{ selectedTicketForModal.ticketId }}
              </span>
              <span
                v-if="selectedTicketForModal.is_approval_delayed"
                class="px-2.5 py-0.5 rounded-md bg-amber-100 border border-amber-300 text-amber-800 text-[10px] font-black uppercase tracking-wider flex items-center gap-1"
              >
                <svg class="w-3 h-3 text-amber-700" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                Approval Delayed
              </span>
              <span
                v-if="selectedTicketForModal.is_escalated_to_director"
                class="px-2.5 py-0.5 rounded-md bg-purple-100 border border-purple-300 text-purple-800 text-[10px] font-black uppercase tracking-wider flex items-center shadow-2xs"
              >
                {{ isFgmu ? 'With Director' : 'Escalated to Director' }}
              </span>
              <span
                v-if="isCollabTicket(selectedTicketForModal)"
                class="px-2.5 py-0.5 rounded-md bg-indigo-100 border border-indigo-300 text-indigo-800 text-[10px] font-black uppercase tracking-wider flex items-center gap-1 shadow-2xs"
                title="Cross-Unit Collaboration Ticket"
              >
                <svg class="w-3 h-3 text-indigo-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"/></svg>
                <span>Cross-Unit Collab</span>
              </span>
              <span
                v-if="selectedTicketForModal.is_emergency"
                class="px-2 py-0.5 rounded-md bg-rose-100 text-rose-700 text-[10px] font-black uppercase tracking-wider animate-pulse"
              >
                Emergency
              </span>
              <span class="text-xs sm:text-sm font-bold text-slate-400">
                Submitted on {{ selectedTicketForModal.date }}
              </span>
            </div>
            <h3 class="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">Full Ticket Information</h3>
          </div>
          <button @click="closeDetailsModal" class="text-slate-400 hover:text-slate-700 p-2 rounded-xl hover:bg-slate-100 transition-colors cursor-pointer shrink-0" title="Close modal">
            <svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <!-- Scrollable Modal Body -->
        <div class="p-5 sm:p-6 overflow-y-auto space-y-4 sm:space-y-5 custom-scrollbar text-xs flex-1">
          <!-- Cross-Unit Collaboration Notice Banner -->
          <div v-if="isCollabTicket(selectedTicketForModal)" class="p-4 rounded-2xl bg-indigo-50 border border-indigo-200 text-indigo-950 space-y-1.5">
            <div class="flex items-center gap-2 font-black text-sm sm:text-base tracking-wide text-indigo-900">
              <svg class="w-5 h-5 text-indigo-600 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"/></svg>
              <span>Cross-Unit Collaboration Request</span>
            </div>
            <p class="text-xs sm:text-sm text-indigo-800 font-medium leading-relaxed">
              This service ticket involves collaborative execution across multiple units ({{ selectedTicketForModal.collaborating_unit_code || 'FGMU & LEAU' }}). Dispatched personnel and tasks are coordinated jointly.
            </p>
          </div>

          <!-- Escalation Notice Banner -->
          <div v-if="selectedTicketForModal.is_escalated_to_director" class="p-4 rounded-2xl bg-purple-50 border border-purple-200 text-purple-900 space-y-1.5">
            <div class="flex items-center gap-2 font-black text-sm sm:text-base tracking-wide text-purple-900">
              <span>{{ isFgmu ? 'Endorsed for Director Approval' : 'Escalated to Director for Executive Approval' }}</span>
            </div>
            <p class="text-xs sm:text-sm text-purple-900 font-bold leading-relaxed">
              Justification: {{ selectedTicketForModal.escalation_reason || 'Executive review requested for heavy or important task.' }}
            </p>
            <p v-if="selectedTicketForModal.escalated_by_name" class="text-xs text-purple-700 font-medium">
              {{ isFgmu ? 'Submitted' : 'Escalated' }} by {{ selectedTicketForModal.escalated_by_name }} on {{ formatDate(selectedTicketForModal.escalated_at) }}.
            </p>
          </div>

          <!-- Approval Delay Notice Banner -->
          <div v-if="selectedTicketForModal.is_approval_delayed" class="p-4 rounded-2xl bg-amber-50 border border-amber-200 text-amber-900 space-y-2">
            <div class="flex items-center gap-2 font-black text-sm sm:text-base tracking-wide text-amber-900">
              <svg class="w-5 h-5 text-amber-600 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
              <span>Delay Reason: {{ selectedTicketForModal.approval_delay_reason || 'Pending Materials / Procurement' }}</span>
            </div>
            <p v-if="selectedTicketForModal.delayed_by_first_name" class="text-xs sm:text-sm text-amber-700 font-medium leading-relaxed">
              Deferred by {{ selectedTicketForModal.delayed_by_first_name }} {{ selectedTicketForModal.delayed_by_last_name }} on {{ formatDate(selectedTicketForModal.approval_delayed_at) }}. Ticket is held outside general queue until directly approved once ready.
            </p>
            <div v-if="isOcularInspection(selectedTicketForModal)" class="pt-1.5 flex items-center justify-between gap-3 flex-wrap">
              <span class="text-xs text-amber-800 font-medium">Conducted an ocular inspection? Record findings or list needed materials for the requestor.</span>
              <div class="flex items-center gap-2 flex-wrap">
                <button
                  type="button"
                  @click="openOcularInspectionModal(selectedTicketForModal)"
                  class="px-4 py-2 bg-sky-600 hover:bg-sky-700 text-white text-xs font-black uppercase tracking-wider rounded-xl transition-all shadow-sm flex items-center gap-1.5 cursor-pointer active:scale-95"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
                  </svg>
                  <span>Update Requestor of Inspection Result</span>
                </button>
                <button
                  type="button"
                  @click="openOcularMaterialsModal(selectedTicketForModal)"
                  class="px-4 py-2 bg-amber-600 hover:bg-amber-700 text-white text-xs font-black uppercase tracking-wider rounded-xl transition-all shadow-sm flex items-center gap-1.5 cursor-pointer active:scale-95"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
                  </svg>
                  <span>{{ selectedTicketForModal.required_materials?.length ? `Edit Materials Needed (${selectedTicketForModal.required_materials.length})` : 'List Materials Needed' }}</span>
                </button>
              </div>
            </div>
          </div>

          <!-- Requester & Location Cards -->
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
            <div class="p-4 sm:p-5 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-2">
              <span class="text-xs font-bold uppercase tracking-wider text-slate-500 block">Requester Profile</span>
              <p class="text-base sm:text-lg font-black text-slate-900 leading-tight">{{ selectedTicketForModal.requestedBy }}</p>
              <p class="text-xs text-slate-600 font-semibold flex items-center gap-2">
                <svg class="w-4 h-4 text-slate-400 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"/></svg>
                <span class="truncate">{{ selectedTicketForModal.email || 'No institutional email' }}</span>
              </p>
              <a
                v-if="(selectedTicketForModal.contact || selectedTicketForModal.contact_number) && (selectedTicketForModal.contact || selectedTicketForModal.contact_number) !== 'N/A'"
                :href="`tel:${selectedTicketForModal.contact || selectedTicketForModal.contact_number}`"
                class="inline-flex items-center gap-2 mt-1 px-3 py-1.5 rounded-xl bg-emerald-50 border border-emerald-200 hover:bg-emerald-100 transition-colors group w-fit"
              >
                <svg class="w-4 h-4 text-emerald-600 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z"/>
                </svg>
                <span class="text-base sm:text-lg font-black font-mono tracking-wide text-emerald-800 group-hover:text-emerald-900">{{ selectedTicketForModal.contact || selectedTicketForModal.contact_number }}</span>
              </a>
              <p v-else class="text-xs text-slate-400 font-semibold flex items-center gap-2 mt-1">
                <svg class="w-4 h-4 text-slate-300 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z"/>
                </svg>
                <span>No contact number on file</span>
              </p>
            </div>

            <div class="p-4 sm:p-5 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-2">
              <span class="text-xs font-bold uppercase tracking-wider text-slate-500 block">
                {{ isBorrowingService(selectedTicketForModal) ? 'Department / College' : 'Designated Location' }}
              </span>
              <p class="text-base sm:text-lg font-black text-slate-900 leading-tight">
                {{ selectedTicketForModal.location || selectedTicketForModal.college_building || 'Main Campus' }}
              </p>
              <p class="text-xs text-slate-500 font-semibold flex items-center gap-2">
                <svg class="w-4 h-4 text-slate-400 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4"/>
                </svg>
                <span>{{ isBorrowingService(selectedTicketForModal) ? 'Academic Unit / Department' : 'Campus Facility / Building' }}</span>
              </p>
              <!-- Emphasized Room Below Building (Job Requests) / Borrower ID (Borrowing Requests) -->
              <div v-if="!isBorrowingService(selectedTicketForModal)">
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

          <!-- Assigned Personnel Banner (if assigned) -->
          <div v-if="getAssignedWorkers(selectedTicketForModal).length > 0" class="p-4 sm:p-5 rounded-2xl bg-slate-900 text-white space-y-3">
            <div class="flex items-center justify-between gap-3 flex-wrap">
              <div class="flex items-center gap-2">
                <span class="text-[10px] font-black uppercase tracking-widest text-emerald-400">Assigned Personnel</span>
                <span class="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 text-[10px] font-black">
                  {{ getAssignedWorkers(selectedTicketForModal).length }} {{ getAssignedWorkers(selectedTicketForModal).length === 1 ? 'Worker' : 'Workers' }}
                </span>
              </div>
              <span v-if="selectedTicketForModal.assignment?.implementation_date" class="text-xs font-bold text-slate-300">
                Scheduled: {{ formatDate(selectedTicketForModal.assignment?.implementation_date) }}
              </span>
            </div>

            <!-- Structured Worker Cards -->
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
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
          </div>

          <!-- Borrowing Request Particulars (Item, Quantity, Purpose, Schedule, Borrower) -->
          <BorrowingDetailsSection
            v-if="isBorrowingService(selectedTicketForModal)"
            :ticket="selectedTicketForModal"
          />

          <!-- Service & Particulars -->
          <div v-else class="p-4 sm:p-5 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-2.5">
            <div class="flex items-center justify-between gap-3 flex-wrap">
              <span class="text-xs font-bold uppercase tracking-wider text-slate-500">Job Particular &amp; Nature of Work</span>
              <div class="flex items-center gap-2">
                <span class="px-3 py-0.5 rounded-full bg-emerald-100 text-emerald-900 text-xs font-black uppercase tracking-wider border border-emerald-200">
                  {{ selectedTicketForModal.service }}
                </span>
                <button
                  v-if="activeTab === 'pending' && !isDirector && !selectedTicketForModal.is_escalated_to_director"
                  type="button"
                  @click="openRecategorizeModal(selectedTicketForModal); closeDetailsModal()"
                  class="px-2.5 py-1 rounded-lg bg-sky-100 hover:bg-sky-200 text-sky-800 border border-sky-200 text-[11px] font-bold flex items-center gap-1 transition-all cursor-pointer shadow-2xs"
                  title="Change nature of work to match description"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" class="h-3.5 w-3.5 text-sky-700" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                  </svg>
                  <span>Change Nature of Work</span>
                </button>
              </div>
            </div>
            <p class="text-base sm:text-lg text-slate-900 leading-relaxed font-medium whitespace-pre-wrap bg-white p-4 sm:p-5 rounded-2xl border border-slate-200/80 shadow-2xs">
              {{ selectedTicketForModal.description || selectedTicketForModal.title || 'No additional job description provided.' }}
            </p>
            <div v-if="selectedTicketForModal.is_recategorized" class="p-2.5 rounded-xl bg-sky-50 border border-sky-200 text-[11px] text-sky-900 flex items-start gap-2">
              <svg class="w-4 h-4 text-sky-600 shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>
              <div>
                <span class="font-bold">Recategorized from:</span> <del class="text-slate-500 font-semibold">{{ selectedTicketForModal.original_service_type }}</del>
                <span v-if="selectedTicketForModal.recategorization_reason" class="block text-sky-800 mt-0.5"><span class="font-bold">Reason:</span> {{ selectedTicketForModal.recategorization_reason }}</span>
              </div>
            </div>
          </div>

          <!-- Ocular Inspection Findings Card -->
          <div
            v-if="selectedTicketForModal.staff_notation || selectedTicketForModal.notation"
            class="p-4 rounded-2xl bg-sky-50/80 border border-sky-200 text-xs space-y-2"
          >
            <div class="flex items-center justify-between gap-2">
              <div class="flex items-center gap-2">
                <span class="w-2 h-3 rounded-full bg-sky-600"></span>
                <span class="text-xs font-black uppercase tracking-wider text-sky-900">
                  Ocular Inspection Result / Findings
                </span>
              </div>
              <span class="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-sky-100 text-sky-800 border border-sky-300">
                Recorded
              </span>
            </div>
            <p class="text-sm text-slate-800 whitespace-pre-wrap bg-white p-3.5 rounded-xl border border-sky-100 leading-relaxed font-medium">
              {{ selectedTicketForModal.staff_notation || selectedTicketForModal.notation }}
            </p>
          </div>

          <!-- Ocular Assessment Required Materials Summary -->
          <div
            v-if="selectedTicketForModal.required_materials && selectedTicketForModal.required_materials.length > 0"
            :class="[
              'p-4 rounded-2xl border space-y-3',
              selectedTicketForModal.required_materials_status === 'requestor_ready'
                ? 'bg-emerald-50/75 border-emerald-200'
                : 'bg-amber-50/75 border-amber-200'
            ]"
          >
            <div class="flex items-center justify-between gap-2 flex-wrap">
              <div class="flex items-center gap-2">
                <span
                  :class="[
                    'w-2 h-3 rounded-full',
                    selectedTicketForModal.required_materials_status === 'requestor_ready' ? 'bg-emerald-600' : 'bg-amber-600'
                  ]"
                ></span>
                <span class="text-xs font-black uppercase tracking-wider text-slate-800">
                  Materials Needed After Ocular Assessment ({{ selectedTicketForModal.required_materials.length }})
                </span>
              </div>
              <span
                :class="[
                  'px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider border',
                  selectedTicketForModal.required_materials_status === 'requestor_ready'
                    ? 'bg-emerald-100 text-emerald-800 border-emerald-200'
                    : 'bg-amber-100 text-amber-900 border-amber-300'
                ]"
              >
                {{
                  selectedTicketForModal.required_materials_status === 'requestor_ready'
                    ? 'Requestor Confirmed On-Hand'
                    : 'Awaiting Requestor Confirmation'
                }}
              </span>
            </div>

            <div v-if="selectedTicketForModal.required_materials_notes" class="p-2.5 rounded-xl bg-white/90 border border-slate-200/80 text-xs text-slate-700">
              <span class="font-bold text-slate-900">Inspector Note:</span> {{ selectedTicketForModal.required_materials_notes }}
            </div>

            <div class="space-y-1.5">
              <div
                v-for="(item, mIdx) in selectedTicketForModal.required_materials"
                :key="item.id || mIdx"
                class="flex items-center justify-between gap-3 p-2.5 rounded-xl bg-white border border-slate-200/80 text-xs"
              >
                <div class="min-w-0 flex-1">
                  <div class="flex items-center gap-1.5 flex-wrap">
                    <span class="font-bold text-slate-900">{{ item.material_name }}</span>
                    <span
                      v-if="item.is_requestor_provided"
                      class="px-1.5 py-0.5 rounded bg-emerald-100 text-emerald-800 text-[9px] font-bold uppercase"
                    >
                      Checked
                    </span>
                  </div>
                  <p v-if="item.remarks" class="text-[11px] text-slate-500 mt-0.5">{{ item.remarks }}</p>
                </div>
                <div class="flex items-center gap-1.5 shrink-0">
                  <span class="px-2 py-0.5 rounded-md bg-slate-100 border border-slate-200 text-slate-800 font-black tabular-nums">
                    {{ item.quantity }} {{ item.unit_measurement || 'pcs' }}
                  </span>
                  <span
                    :class="[
                      'px-2 py-0.5 rounded-md text-[10px] font-bold',
                      item.inventory_status === 'empty'
                        ? 'bg-rose-500/10 text-rose-600'
                        : item.inventory_status === 'short'
                          ? 'bg-amber-500/10 text-amber-700'
                          : 'bg-slate-100 text-slate-600'
                    ]"
                  >
                    {{ item.inventory_status === 'empty' ? 'Empty' : item.inventory_status === 'short' ? 'Short Stock' : 'Not in Catalog' }}
                  </span>
                </div>
              </div>
            </div>

            <div v-if="selectedTicketForModal.requestor_materials_note" class="text-xs text-emerald-900 italic font-medium pt-1">
              Requestor Note: "{{ selectedTicketForModal.requestor_materials_note }}"
            </div>
          </div>

          <!-- Attachments / Proof Documents -->
          <div v-if="selectedTicketForModal.attachments && selectedTicketForModal.attachments.length > 0" class="space-y-2.5">
            <span class="text-xs font-black uppercase tracking-wider text-slate-700 flex items-center gap-2">
              <span class="w-2 h-3 rounded-full bg-emerald-600"></span>
              Attached images and documents ({{ selectedTicketForModal.attachments.length }})
            </span>
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <div
                v-for="(file, idx) in selectedTicketForModal.attachments"
                :key="idx"
                @click="downloadAttachment(file)"
                class="flex items-center justify-between p-3.5 rounded-2xl bg-white border border-slate-200 hover:border-emerald-500 hover:bg-emerald-50/40 cursor-pointer transition-all shadow-2xs group"
              >
                <div class="flex items-center gap-2.5 truncate">
                  <div class="w-8 h-8 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center shrink-0">
                    <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15.172 7l-6.586 6.586a2 2 0 102.828 2.828l6.414-6.586a4 4 0 00-5.656-5.656l-6.415 6.585a6 6 0 108.486 8.486L20.5 13"/></svg>
                  </div>
                  <span class="text-xs font-bold text-slate-800 truncate group-hover:text-emerald-900">{{ file.file_name || 'Attachment' }}</span>
                </div>
                <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4 text-slate-400 group-hover:text-emerald-600 shrink-0 ml-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                </svg>
              </div>
            </div>
          </div>
        </div>

        <!-- Fixed Modal Footer Actions -->
        <div class="p-4 sm:p-5 bg-slate-50 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3 shrink-0">
          <button @click="closeDetailsModal" class="px-5 py-2.5 rounded-xl bg-white border border-slate-200 hover:bg-slate-100 text-slate-700 text-xs font-bold transition-colors cursor-pointer shadow-2xs">
            Close Full Info
          </button>

          <!-- Director Actions: Delay, Decline, and Approve -->
          <template v-if="isDirector">
            <!-- Approval Requests (Pending) -->
            <div v-if="activeTab === 'pending' && selectedTicketForModal?.is_escalated_to_director" class="flex items-center gap-2 flex-wrap">
              <!-- Return to Unit (Unit Head) - Shown only on LEAU -->
              <button
                v-if="selectedTicketForModal?.is_escalated_to_director && isTicketLeau(selectedTicketForModal)"
                @click="openDeescalateModal(selectedTicketForModal); closeDetailsModal()"
                class="px-3.5 py-2.5 rounded-xl border border-purple-300 bg-purple-50 text-purple-800 text-xs font-bold hover:bg-purple-100 transition-all cursor-pointer flex items-center gap-1.5"
                title="Return Request to Unit Head"
              >
                <svg class="h-4 w-4 text-purple-700" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 10h10a8 8 0 018 8v2M3 10l6 6m-6-6l6-6"/></svg>
                <span>Return to Unit</span>
              </button>
              <button
                @click="openDelayModal(selectedTicketForModal); closeDetailsModal()"
                class="px-3.5 py-2.5 rounded-xl border border-amber-300 bg-amber-50 text-amber-800 text-xs font-bold hover:bg-amber-100 transition-all cursor-pointer flex items-center gap-1"
                title="Delay Approval"
              >
                <svg xmlns="http://www.w3.org/2000/svg" class="h-3.5 w-3.5 text-amber-700" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <span>Delay Approval</span>
              </button>
              <button
                @click="openDeclineModal(selectedTicketForModal); closeDetailsModal()"
                class="px-4 py-2.5 rounded-xl border border-rose-200 bg-rose-50 text-rose-700 text-xs font-bold hover:bg-rose-100 transition-all cursor-pointer flex items-center gap-1.5"
                title="Decline Request"
              >
                <svg xmlns="http://www.w3.org/2000/svg" class="h-3.5 w-3.5 text-rose-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
                </svg>
                <span>Decline Request</span>
              </button>
              <button
                @click="initiateApproval(selectedTicketForModal); closeDetailsModal()"
                class="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-black uppercase tracking-wider shadow-md shadow-emerald-600/20 transition-all cursor-pointer flex items-center gap-1.5"
                title="Executive Approve Request"
              >
                <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M5 13l4 4L19 7" />
                </svg>
                <span>Approve Request</span>
              </button>
            </div>

            <!-- Approval Delays (Delayed) -->
            <div v-else-if="activeTab === 'delayed' && selectedTicketForModal?.is_escalated_to_director" class="flex items-center gap-2">
              <button
                @click="openDeclineModal(selectedTicketForModal); closeDetailsModal()"
                class="px-4 py-2.5 rounded-xl border border-rose-200 bg-rose-50 text-rose-700 text-xs font-bold hover:bg-rose-100 transition-all cursor-pointer flex items-center gap-1.5"
                title="Decline Request"
              >
                <svg xmlns="http://www.w3.org/2000/svg" class="h-3.5 w-3.5 text-rose-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
                </svg>
                <span>Decline Request</span>
              </button>
              <button
                @click="initiateApproval(selectedTicketForModal); closeDetailsModal()"
                class="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-black uppercase tracking-wider shadow-md shadow-emerald-600/20 transition-all cursor-pointer flex items-center gap-1.5"
                title="Executive Approve Request"
              >
                <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M5 13l4 4L19 7" />
                </svg>
                <span>Approve Request</span>
              </button>
            </div>
          </template>

          <!-- Non-Director Actions -->
          <template v-else>
            <!-- New Requests Tab Actions (Job Requests) -->
            <div v-if="selectedCategory === 'job' && (activeTab === 'new' || activeTab === 'new_requests')" class="flex items-center gap-2 flex-wrap">
              <button
                @click="openSetForInspectionFromModal"
                class="px-4 py-2.5 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-xs font-bold transition-all shadow-md shadow-sky-600/20 cursor-pointer flex items-center gap-1.5 active:scale-95"
                title="Set this new job request for ocular inspection"
              >
                <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
                </svg>
                <span>Set for Inspection</span>
              </button>

              <button
                v-if="selectedCategory === 'job' && !selectedTicketForModal.is_escalated_to_director"
                @click="openRecategorizeModal(selectedTicketForModal); closeDetailsModal()"
                class="px-3.5 py-2.5 rounded-xl border border-sky-300 bg-sky-50 text-sky-800 text-xs font-bold hover:bg-sky-100 transition-all cursor-pointer flex items-center gap-1.5"
                title="Change Nature of Work / Recategorize Ticket"
              >
                <svg xmlns="http://www.w3.org/2000/svg" class="h-3.5 w-3.5 text-sky-700" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                </svg>
                <span>Recategorize</span>
              </button>

              <button
                @click="openDelayModal(selectedTicketForModal); closeDetailsModal()"
                class="px-3.5 py-2.5 rounded-xl border border-amber-300 bg-amber-50 text-amber-800 text-xs font-bold hover:bg-amber-100 transition-all cursor-pointer flex items-center gap-1.5 active:scale-95"
                title="Delay Approval"
              >
                <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4 text-amber-700" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <span>Delay</span>
              </button>

              <button
                @click="openDeclineModal(selectedTicketForModal); closeDetailsModal()"
                class="px-4 py-2.5 rounded-xl border border-rose-200 bg-rose-50 text-rose-700 text-xs font-bold hover:bg-rose-100 transition-all cursor-pointer flex items-center gap-1.5 active:scale-95"
                title="Decline Request"
              >
                <svg xmlns="http://www.w3.org/2000/svg" class="h-3.5 w-3.5 text-rose-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
                </svg>
                <span>Decline Request</span>
              </button>
            </div>

            <!-- Under Inspection Tab Actions (Job Requests) -->
            <div v-else-if="activeTab === 'under_inspection'" class="flex items-center gap-2 flex-wrap">
              <button
                @click="openOcularInspectionModal(selectedTicketForModal); closeDetailsModal()"
                class="px-3.5 py-2.5 rounded-xl border border-sky-300 bg-sky-50 text-sky-800 text-xs font-bold hover:bg-sky-100 transition-all cursor-pointer flex items-center gap-1.5"
                title="Update Requestor with Ocular Inspection Result"
              >
                <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4 text-sky-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
                </svg>
                <span>Inspection Result</span>
              </button>

              <button
                @click="openOcularMaterialsModal(selectedTicketForModal); closeDetailsModal()"
                class="px-3.5 py-2.5 rounded-xl border border-amber-300 bg-amber-50 text-amber-900 text-xs font-bold hover:bg-amber-100 transition-all cursor-pointer flex items-center gap-1.5"
                title="List needed materials from short/empty GSO inventory for the requestor"
              >
                <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4 text-amber-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
                </svg>
                <span>{{ selectedTicketForModal.required_materials?.length ? `Materials (${selectedTicketForModal.required_materials.length})` : 'Materials Needed' }}</span>
              </button>

              <button
                v-if="selectedCategory === 'job' && !selectedTicketForModal.is_escalated_to_director"
                @click="openRecategorizeModal(selectedTicketForModal); closeDetailsModal()"
                class="px-3.5 py-2.5 rounded-xl border border-sky-300 bg-sky-50 text-sky-800 text-xs font-bold hover:bg-sky-100 transition-all cursor-pointer flex items-center gap-1.5"
                title="Change Nature of Work / Recategorize Ticket"
              >
                <svg xmlns="http://www.w3.org/2000/svg" class="h-3.5 w-3.5 text-sky-700" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                </svg>
                <span>Recategorize</span>
              </button>

              <button
                v-if="!selectedTicketForModal.is_escalated_to_director"
                @click="openDelayModal(selectedTicketForModal); closeDetailsModal()"
                class="px-3.5 py-2.5 rounded-xl border border-amber-300 bg-amber-50 text-amber-800 text-xs font-bold hover:bg-amber-100 transition-all cursor-pointer flex items-center gap-1"
              >
                <svg xmlns="http://www.w3.org/2000/svg" class="h-3.5 w-3.5 text-amber-700" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <span>Delay</span>
              </button>
              <button @click="openDeclineModal(selectedTicketForModal); closeDetailsModal()" class="px-4 py-2.5 rounded-xl border border-rose-200 bg-rose-50 text-rose-700 text-xs font-bold hover:bg-rose-100 transition-all cursor-pointer">
                Decline Request
              </button>

              <button
                v-if="isFgmu"
                @click="canRequestApprovalOrDirectApprove(selectedTicketForModal) ? (openEscalateModal(selectedTicketForModal), closeDetailsModal()) : promptOcularRequirement(selectedTicketForModal)"
                :class="[
                  'px-5 py-2.5 rounded-xl text-xs font-black uppercase tracking-wider shadow-md transition-all cursor-pointer flex items-center gap-1.5',
                  canRequestApprovalOrDirectApprove(selectedTicketForModal)
                    ? 'bg-purple-600 hover:bg-purple-700 text-white shadow-purple-600/20'
                    : 'bg-slate-200 text-slate-500 shadow-none'
                ]"
                :title="canRequestApprovalOrDirectApprove(selectedTicketForModal) ? 'Request Director Approval' : 'Inspection result or materials needed required before requesting approval'"
              >
                <svg class="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 10l7-7m0 0l7 7m-7-7v18"/></svg>
                <span>Request Director Approval</span>
              </button>
              <template v-else>
                <button
                  @click="canRequestApprovalOrDirectApprove(selectedTicketForModal) ? (openEscalateModal(selectedTicketForModal), closeDetailsModal()) : promptOcularRequirement(selectedTicketForModal)"
                  class="px-3.5 py-2.5 rounded-xl border border-purple-300 bg-purple-50 text-purple-800 text-xs font-bold hover:bg-purple-100 transition-all cursor-pointer flex items-center gap-1.5"
                  title="Request Director Approval"
                >
                  <svg class="h-4 w-4 text-purple-700" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 10l7-7m0 0l7 7m-7-7v18"/></svg>
                  <span>Request Director Approval</span>
                </button>
                <button
                  @click="canRequestApprovalOrDirectApprove(selectedTicketForModal) ? (initiateApproval(selectedTicketForModal), closeDetailsModal()) : promptOcularRequirement(selectedTicketForModal)"
                  :class="[
                    'px-5 py-2.5 rounded-xl text-white text-xs font-black uppercase tracking-wider shadow-md transition-all cursor-pointer',
                    canRequestApprovalOrDirectApprove(selectedTicketForModal)
                      ? 'bg-emerald-600 hover:bg-emerald-700 shadow-emerald-600/20'
                      : 'bg-slate-300 text-slate-600 shadow-none'
                  ]"
                >
                  Approve Request
                </button>
              </template>
            </div>

            <!-- Pending Tab Actions (Job and Borrowing) -->
            <div v-else-if="activeTab === 'pending'" class="flex items-center gap-2 flex-wrap">
              <button
                v-if="!selectedTicketForModal.is_borrowing && !isBorrowingService(selectedTicketForModal)"
                @click="openOcularInspectionModal(selectedTicketForModal); closeDetailsModal()"
                class="px-3.5 py-2.5 rounded-xl border border-sky-300 bg-sky-50 text-sky-800 text-xs font-bold hover:bg-sky-100 transition-all cursor-pointer flex items-center gap-1.5"
                title="Update Requestor with Ocular Inspection Result"
              >
                <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4 text-sky-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
                </svg>
                <span>Inspection Result</span>
              </button>

              <button
                v-if="!selectedTicketForModal.is_borrowing && !isBorrowingService(selectedTicketForModal)"
                @click="openOcularMaterialsModal(selectedTicketForModal); closeDetailsModal()"
                class="px-3.5 py-2.5 rounded-xl border border-amber-300 bg-amber-50 text-amber-900 text-xs font-bold hover:bg-amber-100 transition-all cursor-pointer flex items-center gap-1.5"
                title="List needed materials from short/empty GSO inventory for the requestor"
              >
                <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4 text-amber-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
                </svg>
                <span>{{ selectedTicketForModal.required_materials?.length ? `Materials (${selectedTicketForModal.required_materials.length})` : 'Materials Needed' }}</span>
              </button>
              <!-- Request Director Approval (For LEAU: formerly Escalate to Director) -->
              <button
                v-if="!selectedTicketForModal.is_escalated_to_director && !isFgmu"
                @click="openEscalateModal(selectedTicketForModal); closeDetailsModal()"
                class="px-3.5 py-2.5 rounded-xl border border-purple-300 bg-purple-50 text-purple-800 text-xs font-bold hover:bg-purple-100 transition-all cursor-pointer flex items-center gap-1.5"
                title="Request Director Approval"
              >
                <svg class="h-4 w-4 text-purple-700" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 10l7-7m0 0l7 7m-7-7v18"/></svg>
                <span>Request Director Approval</span>
              </button>

              <!-- Recall Escalation (Unit Head only, for escalated tickets) -->
              <button
                v-if="selectedTicketForModal.is_escalated_to_director"
                @click="openDeescalateModal(selectedTicketForModal); closeDetailsModal()"
                class="px-3.5 py-2.5 rounded-xl border border-amber-300 bg-amber-50 text-amber-800 text-xs font-bold hover:bg-amber-100 transition-all cursor-pointer flex items-center gap-1.5"
              >
                <svg class="h-4 w-4 text-amber-700" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 10h10a8 8 0 018 8v2M3 10l6 6m-6-6l6-6"/></svg>
                <span>{{ isFgmu ? 'Recall Request' : 'Recall Escalation' }}</span>
              </button>

              <button
                v-if="selectedCategory === 'job' && !selectedTicketForModal.is_escalated_to_director"
                @click="openRecategorizeModal(selectedTicketForModal); closeDetailsModal()"
                class="px-3.5 py-2.5 rounded-xl border border-sky-300 bg-sky-50 text-sky-800 text-xs font-bold hover:bg-sky-100 transition-all cursor-pointer flex items-center gap-1.5"
                title="Change Nature of Work / Recategorize Ticket"
              >
                <svg xmlns="http://www.w3.org/2000/svg" class="h-3.5 w-3.5 text-sky-700" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                </svg>
                <span>Recategorize</span>
              </button>
              <button
                v-if="!selectedTicketForModal.is_escalated_to_director"
                @click="openDelayModal(selectedTicketForModal); closeDetailsModal()"
                class="px-3.5 py-2.5 rounded-xl border border-amber-300 bg-amber-50 text-amber-800 text-xs font-bold hover:bg-amber-100 transition-all cursor-pointer flex items-center gap-1"
              >
                <svg xmlns="http://www.w3.org/2000/svg" class="h-3.5 w-3.5 text-amber-700" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <span>Delay</span>
              </button>
              <button @click="openDeclineModal(selectedTicketForModal); closeDetailsModal()" class="px-4 py-2.5 rounded-xl border border-rose-200 bg-rose-50 text-rose-700 text-xs font-bold hover:bg-rose-100 transition-all cursor-pointer">
                Decline Request
              </button>
              <button
                v-if="selectedTicketForModal.is_escalated_to_director"
                disabled
                class="px-5 py-2.5 rounded-xl border border-purple-200 bg-purple-50 text-purple-700 text-xs font-bold cursor-not-allowed opacity-80 flex items-center gap-1.5"
              >
                <svg class="h-4 w-4 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <span>Awaiting Director's Approval</span>
              </button>
              <!-- For FGMU (Both Job & Borrowing): Request Director Approval -->
              <button
                v-else-if="isFgmu"
                @click="openEscalateModal(selectedTicketForModal); closeDetailsModal()"
                class="px-5 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-700 text-white text-xs font-black uppercase tracking-wider shadow-md shadow-purple-600/20 transition-all cursor-pointer flex items-center gap-1.5"
                title="Request Director Approval"
              >
                <svg class="h-4 w-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 10l7-7m0 0l7 7m-7-7v18"/></svg>
                <span>Request Director Approval</span>
              </button>
              <!-- For LEAU: Direct Approve button -->
              <button
                v-else
                @click="initiateApproval(selectedTicketForModal); closeDetailsModal()"
                class="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-black uppercase tracking-wider shadow-md shadow-emerald-600/20 transition-all cursor-pointer"
              >
                Approve Request
              </button>
            </div>

            <!-- Delayed Actions (Job and Borrowing) -->
            <div v-else-if="activeTab === 'delayed'" class="flex items-center gap-2 flex-wrap">
              <button
                v-if="!selectedTicketForModal.is_borrowing && !isBorrowingService(selectedTicketForModal)"
                @click="openOcularInspectionModal(selectedTicketForModal); closeDetailsModal()"
                class="px-3.5 py-2.5 rounded-xl border border-sky-300 bg-sky-50 text-sky-800 text-xs font-bold hover:bg-sky-100 transition-all cursor-pointer flex items-center gap-1.5"
                title="Update Requestor with Ocular Inspection Result"
              >
                <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4 text-sky-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
                </svg>
                <span>Inspection Result</span>
              </button>

              <button
                v-if="!selectedTicketForModal.is_borrowing && !isBorrowingService(selectedTicketForModal)"
                @click="openOcularMaterialsModal(selectedTicketForModal); closeDetailsModal()"
                class="px-3.5 py-2.5 rounded-xl border border-amber-300 bg-amber-50 text-amber-900 text-xs font-bold hover:bg-amber-100 transition-all cursor-pointer flex items-center gap-1.5"
                title="List needed materials from short/empty GSO inventory for the requestor"
              >
                <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4 text-amber-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
                </svg>
                <span>{{ selectedTicketForModal.required_materials?.length ? `Materials (${selectedTicketForModal.required_materials.length})` : 'Materials Needed' }}</span>
              </button>
              <button @click="openDeclineModal(selectedTicketForModal); closeDetailsModal()" class="px-4 py-2.5 rounded-xl border border-rose-200 bg-rose-50 text-rose-700 text-xs font-bold hover:bg-rose-100 transition-all cursor-pointer">
                Decline
              </button>
              <button
                v-if="selectedTicketForModal.is_escalated_to_director"
                disabled
                class="px-5 py-2.5 rounded-xl border border-purple-200 bg-purple-50 text-purple-700 text-xs font-bold cursor-not-allowed opacity-80 flex items-center gap-1.5"
              >
                <svg class="h-4 w-4 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <span>Awaiting Director's Approval</span>
              </button>
              <button
                v-else-if="isFgmu"
                @click="openEscalateModal(selectedTicketForModal); closeDetailsModal()"
                class="px-5 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-700 text-white text-xs font-black uppercase tracking-wider shadow-md shadow-purple-600/20 transition-all cursor-pointer flex items-center gap-1.5"
                title="Request Director Approval"
              >
                <svg class="h-4 w-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 10l7-7m0 0l7 7m-7-7v18"/></svg>
                <span>Request Director Approval</span>
              </button>
              <button
                v-else
                @click="initiateApproval(selectedTicketForModal); closeDetailsModal()"
                class="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-black uppercase tracking-wider shadow-md shadow-emerald-600/20 transition-all cursor-pointer"
              >
                Approve
              </button>
            </div>

            <!-- Job Active Actions -->
            <div v-else-if="selectedCategory === 'job' && activeTab === 'active'">
              <button @click="openExtensionModal(selectedTicketForModal); closeDetailsModal()" class="px-5 py-2.5 rounded-xl bg-amber-600 hover:bg-amber-500 text-white text-xs font-black uppercase tracking-wider flex items-center gap-1.5 shadow-md shadow-amber-600/20 transition-all cursor-pointer">
                <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <span>Extend Timeline</span>
              </button>
            </div>
          </template>
        </div>

      </div>
    </div>
  </Teleport>
</template>

<script setup>
import BorrowingDetailsSection from '@/components/dispatch/BorrowingDetailsSection.vue';

defineProps({
  activeTab: { type: String, required: true },
  canRequestApprovalOrDirectApprove: { type: Function, required: true },
  closeDetailsModal: { type: Function, required: true },
  downloadAttachment: { type: Function, required: true },
  formatDate: { type: Function, required: true },
  getAssignedWorkers: { type: Function, required: true },
  getWorkerInitials: { type: Function, required: true },
  initiateApproval: { type: Function, required: true },
  isBorrowingService: { type: Function, required: true },
  isCollabTicket: { type: Function, required: true },
  isDirector: Boolean,
  isFgmu: Boolean,
  isOcularInspection: { type: Function, required: true },
  isTicketLeau: { type: Function, required: true },
  openDeclineModal: { type: Function, required: true },
  openDeescalateModal: { type: Function, required: true },
  openDelayModal: { type: Function, required: true },
  openEscalateModal: { type: Function, required: true },
  openExtensionModal: { type: Function, required: true },
  openOcularInspectionModal: { type: Function, required: true },
  openOcularMaterialsModal: { type: Function, required: true },
  openRecategorizeModal: { type: Function, required: true },
  openSetForInspectionFromModal: { type: Function, required: true },
  promptOcularRequirement: { type: Function, required: true },
  selectedCategory: { type: String, required: true },
  selectedTicketForModal: { type: Object, default: null },
});
</script>
