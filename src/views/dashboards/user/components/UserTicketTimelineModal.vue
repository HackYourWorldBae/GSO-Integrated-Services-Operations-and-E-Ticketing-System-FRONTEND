<template>
        <Teleport to="body">
          <Transition name="modal">
            <div
              v-if="selectedTicket"
              role="dialog"
              aria-modal="true"
              aria-labelledby="ticket-timeline-modal-title"
              class="fixed inset-0 z-[150] flex items-center justify-center p-3 sm:p-6 bg-slate-950/75 animate-fade-in overflow-y-auto pointer-events-auto"
              @click.self="closeTimeline"
            >
              <div class="bg-white rounded-3xl w-full max-w-xl shadow-2xl flex flex-col max-h-[calc(100dvh-2rem)] sm:max-h-[88vh] overflow-hidden my-auto" @click.stop>

                <!-- Modal Header -->
                <div class="flex items-start justify-between px-6 pt-6 pb-5 border-b border-slate-100 shrink-0">
                  <div class="flex items-start gap-4">
                    <!-- Status icon -->
                    <div class="w-12 h-12 rounded-2xl flex items-center justify-center flex-shrink-0" :class="getStatusBg(selectedTicket.status)">
                      <svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6" :class="getStatusColor(selectedTicket.status)" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 5v2m0 4v2m0 4v2M5 5a2 2 0 00-2 2v3a2 2 0 110 4v3a2 2 0 002 2h14a2 2 0 002-2v-3a2 2 0 110-4V7a2 2 0 00-2-2H5z" />
                      </svg>
                    </div>
                    <div>
                      <h3 id="ticket-timeline-modal-title" class="text-lg font-black text-slate-900 leading-tight">{{ selectedTicket.title || selectedTicket.service }}</h3>
                      
                      <!-- Categories / Service Type in Modal -->
                      <div class="flex flex-wrap gap-1.5 mt-2" v-if="selectedTicket.title && selectedTicket.title !== selectedTicket.service">
                        <span class="px-2 py-0.5 bg-slate-100 text-slate-600 rounded text-[10px] font-bold uppercase tracking-wider border border-slate-200">{{ selectedTicket.service }}</span>
                      </div>
                      <div class="flex items-center gap-2 mt-1.5 flex-wrap">
                        <span class="text-xs font-mono font-bold text-slate-600">#{{ selectedTicket.ticketId }}</span>
                        <span class="text-slate-400">·</span>
                        <span class="text-xs font-bold text-slate-600">{{ selectedTicket.unit }}</span>
                        <span v-if="selectedTicket.is_approval_delayed" class="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wide border bg-amber-100 text-amber-900 border-amber-300 shadow-2xs">
                          <span class="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse"></span>
                          Approval Delayed
                        </span>
                        <span v-else :class="['inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wide border', getStatusBadge(selectedTicket.status)]">
                          <span class="w-1.5 h-1.5 rounded-full" :class="getStatusDot(selectedTicket.status)"></span>
                          {{ selectedTicket.statusLabel }}
                        </span>
                        <span v-if="selectedTicket.is_recategorized" class="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wide border bg-sky-100 text-sky-900 border-sky-300 shadow-2xs">
                          <svg xmlns="http://www.w3.org/2000/svg" class="h-3 w-3 text-sky-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4" />
                          </svg>
                          Recategorized
                        </span>
                        <!-- Live Tracking Pulse Indicator -->
                        <span v-if="syncDegraded" class="inline-flex items-center gap-1.5 text-[10px] font-bold text-amber-700 bg-amber-50 px-2 py-0.5 rounded-md border border-amber-300">
                          <span class="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse"></span>
                          <span>Reconnecting...</span>
                        </span>
                        <span v-else class="inline-flex items-center gap-1.5 text-[10px] font-semibold text-slate-500 bg-slate-50 px-2 py-0.5 rounded-md border border-slate-200">
                          <span class="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
                          <span>Live Sync</span>
                        </span>
                      </div>
                    </div>
                  </div>
                  <div class="flex items-center gap-2">
                    <!-- Manual Sync Button -->
                    <button
                      type="button"
                      @click="syncOpenTicket(null, { manual: true })"
                      :disabled="isManualSyncing"
                      class="px-3 py-1.5 bg-slate-100 hover:bg-emerald-50 text-slate-600 hover:text-emerald-700 text-xs font-bold rounded-xl border border-slate-200 hover:border-emerald-200 transition-all flex items-center gap-1.5 active:scale-95 cursor-pointer disabled:opacity-60"
                      title="Force refresh status from server"
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" class="h-3.5 w-3.5" :class="{ 'animate-spin text-emerald-600': isManualSyncing }" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                      </svg>
                      <span class="hidden sm:inline">{{ isManualSyncing ? 'Syncing...' : 'Sync Status' }}</span>
                    </button>

                    <button
                      v-if="selectedTicket.status === 'pending'"
                      @click="promptCancelTicket(selectedTicket)"
                      class="px-3 py-1.5 bg-rose-50 hover:bg-rose-100 text-rose-600 text-xs font-bold rounded-xl border border-rose-200/80 transition-all flex items-center gap-1 active:scale-95"
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" class="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
                      </svg>
                      {{ isIncidentTicket(selectedTicket) ? 'Cancel Report' : 'Cancel Request' }}
                    </button>
                    <button
                      type="button"
                      @click="closeTimeline"
                      aria-label="Close ticket timeline"
                      class="min-w-[40px] min-h-[40px] flex items-center justify-center text-slate-500 hover:text-slate-800 hover:bg-slate-100 rounded-xl transition-all active:scale-95 flex-shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
                      </svg>
                    </button>
                  </div>
                </div>

                <!-- Modal Body -->
                <div class="flex-1 overflow-y-auto custom-scrollbar p-6 space-y-6">

                  <!-- ========== TIMELINE STEPS ========== -->
                  <div>
                    <!-- Recategorization Notice Banner in Modal -->
                    <div v-if="selectedTicket.is_recategorized" class="mb-5 p-4 bg-sky-50 border border-sky-200 rounded-2xl flex items-start gap-3 animate-fade-in shadow-xs">
                      <div class="p-2 bg-sky-100 rounded-xl text-sky-700 shrink-0 mt-0.5">
                        <svg xmlns="http://www.w3.org/2000/svg" class="h-4.5 w-4.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4" />
                        </svg>
                      </div>
                      <div class="flex-1 min-w-0">
                        <div class="flex items-center gap-2 mb-1 flex-wrap">
                          <span class="text-[10px] font-black text-sky-900 uppercase tracking-widest">Nature of Work Adjusted by Administration</span>
                          <span class="px-2 py-0.5 rounded-full text-[9px] font-black bg-sky-200 text-sky-900 border border-sky-300 uppercase tracking-wider">
                            Updated
                          </span>
                        </div>
                        <p class="text-xs text-sky-950 font-semibold leading-relaxed">
                          Adjusted from <strong class="line-through text-slate-500">{{ selectedTicket.original_service_type || 'previous service' }}</strong> to <strong class="text-sky-900">{{ selectedTicket.service }}</strong> to match your problem description.
                        </p>
                        <p v-if="selectedTicket.recategorization_reason" class="text-xs text-sky-900 font-medium mt-1 italic">
                          <span class="font-bold not-italic text-[10px] uppercase tracking-wider text-sky-950">Admin Note:</span> "{{ selectedTicket.recategorization_reason }}"
                        </p>
                        <p v-if="selectedTicket.recategorized_at" class="text-[11px] text-sky-700 font-medium mt-1">
                          Updated on {{ formatDateTime(selectedTicket.recategorized_at) }}
                        </p>
                      </div>
                    </div>

                    <!-- Approval Delay Notice Banner in Modal -->
                    <div v-if="selectedTicket.is_approval_delayed" class="mb-5 p-4 bg-amber-50 border border-amber-200 rounded-2xl flex items-start gap-3 animate-fade-in shadow-xs">
                      <div class="p-2 bg-amber-100 rounded-xl text-amber-700 shrink-0 mt-0.5">
                        <svg xmlns="http://www.w3.org/2000/svg" class="h-4.5 w-4.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                      </div>
                      <div class="flex-1 min-w-0">
                        <div class="flex items-center gap-2 mb-1 flex-wrap">
                          <span class="text-[10px] font-black text-amber-900 uppercase tracking-widest">Approval Deferred / Delayed</span>
                          <span class="px-2 py-0.5 rounded-full text-[9px] font-black bg-amber-200 text-amber-900 border border-amber-300 uppercase tracking-wider">
                            In Queue
                          </span>
                        </div>
                        <p class="text-xs text-amber-950 font-semibold leading-relaxed">
                          Approval for this request is temporarily held: <strong>{{ selectedTicket.approval_delay_reason || 'Awaiting materials procurement or clearance' }}</strong>.
                        </p>
                        <p class="text-xs text-amber-800 font-medium mt-1">
                          The department will proceed with review once requirements are satisfied. You do not need to resubmit.
                        </p>
                        <div v-if="isOcularNotation(selectedTicket.notation)" class="mt-2.5 p-3 rounded-xl bg-white border border-sky-200 text-slate-800 space-y-1">
                          <div class="flex items-center gap-2">
                            <span class="w-2 h-2 rounded-full bg-sky-500"></span>
                            <span class="text-[10px] font-black uppercase tracking-wider text-sky-900">Communicated Inspection Result</span>
                          </div>
                          <p class="text-xs text-slate-700 whitespace-pre-line leading-relaxed font-medium">
                            {{ selectedTicket.notation }}
                          </p>
                        </div>
                      </div>
                    </div>

                    <!-- Ocular Materials Needed Checklist in Modal -->
                    <RequestorMaterialsChecklist
                      v-if="selectedTicket"
                      :ticket="selectedTicket"
                      @confirmed="handleMaterialsConfirmed"
                    />

                    <!-- Official Timeline Extension Notice Banner in Modal -->
                    <div v-if="!isUnscheduledTicket(selectedTicket) && selectedTicket.is_extended && selectedTicket.extension_days > 0" class="mb-5 p-4 bg-amber-50 border border-amber-200 rounded-2xl flex items-start gap-3 animate-fade-in">
                      <div class="p-2 bg-amber-100 rounded-xl text-amber-700 shrink-0 mt-0.5">
                        <svg xmlns="http://www.w3.org/2000/svg" class="h-4.5 w-4.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                      </div>
                      <div class="flex-1 min-w-0">
                        <div class="flex items-center gap-2 mb-1 flex-wrap">
                          <span class="text-[10px] font-black text-amber-800 uppercase tracking-widest">Timeline Extension Notice</span>
                          <span class="px-2 py-0.5 rounded-full text-[9px] font-black bg-amber-200 text-amber-800 border border-amber-300 uppercase tracking-wider">
                            +{{ selectedTicket.extension_days }} Working Day(s)
                          </span>
                        </div>
                        <p class="text-xs text-amber-900 font-semibold leading-relaxed">
                          Target completion adjusted to <strong>{{ formatDate(selectedTicket.effective_target_date || selectedTicket.target_completion_date) }}</strong> (total duration: {{ selectedTicket.workingDays }} working days).
                        </p>
                        <p v-if="selectedTicket.extension_reason" class="text-xs text-amber-800 font-medium mt-1 italic">
                          <span class="font-bold not-italic text-[10px] uppercase tracking-wider text-amber-900">Reason:</span> "{{ selectedTicket.extension_reason }}"
                        </p>
                      </div>
                    </div>

                    <!-- Official Staff Notation / News Update Notice Banner in Modal -->
                    <div
                      v-if="selectedTicket.notation || selectedTicket.hasNotation"
                      :class="[
                        'mb-5 p-4 rounded-2xl flex items-start gap-3 animate-fade-in shadow-xs border',
                        isOcularNotation(selectedTicket.notation)
                          ? 'bg-sky-50/80 border-sky-200'
                          : 'bg-indigo-50/80 border-indigo-200'
                      ]"
                    >
                      <div
                        :class="[
                          'p-2 rounded-xl shrink-0 mt-0.5',
                          isOcularNotation(selectedTicket.notation)
                            ? 'bg-sky-100 text-sky-700'
                            : 'bg-indigo-100 text-indigo-700'
                        ]"
                      >
                        <svg v-if="isOcularNotation(selectedTicket.notation)" xmlns="http://www.w3.org/2000/svg" class="h-4.5 w-4.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
                        </svg>
                        <svg v-else xmlns="http://www.w3.org/2000/svg" class="h-4.5 w-4.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M7 8h10M7 12h4m1 8l-4-4H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-3l-4 4z" />
                        </svg>
                      </div>
                      <div class="flex-1 min-w-0">
                        <div class="flex items-center gap-2 mb-1 flex-wrap">
                          <span
                            :class="[
                              'text-[10px] font-black uppercase tracking-widest',
                              isOcularNotation(selectedTicket.notation) ? 'text-sky-900' : 'text-indigo-900'
                            ]"
                          >
                            {{ isOcularNotation(selectedTicket.notation) ? 'Ocular Assessment & Inspection Result' : (selectedTicket.unit ? `${selectedTicket.unit} Official Notation / Update` : 'Official Ticket Update / Recommendation') }}
                          </span>
                          <span
                            :class="[
                              'px-2 py-0.5 rounded-full text-[9px] font-black uppercase tracking-wider border',
                              isOcularNotation(selectedTicket.notation)
                                ? 'bg-sky-200 text-sky-900 border-sky-300'
                                : 'bg-indigo-200 text-indigo-900 border-indigo-300'
                            ]"
                          >
                            {{ isOcularNotation(selectedTicket.notation) ? 'Site Inspection Complete' : `From ${selectedTicket.unit || 'GSO'} Staff` }}
                          </span>
                        </div>
                        <p
                          :class="[
                            'text-xs sm:text-sm text-slate-800 font-medium leading-relaxed bg-white/90 p-3 rounded-xl border shadow-2xs whitespace-pre-line',
                            isOcularNotation(selectedTicket.notation) ? 'border-sky-200/80' : 'border-indigo-100 italic'
                          ]"
                        >
                          {{ selectedTicket.notation }}
                        </p>
                      </div>
                    </div>

                    <!-- Compact Key Request Details Summary & Form Toggle (Always Accessible) -->
                    <div class="mb-5 p-4 bg-slate-50 border border-slate-200 rounded-2xl space-y-3">
                      <div class="flex items-center justify-between gap-2 flex-wrap">
                        <p class="text-[11px] font-black text-slate-600 uppercase tracking-wider">Request Summary</p>
                        <button
                          type="button"
                          @click="$emit('toggle-digital-form')"
                          class="px-3 py-1.5 min-h-[34px] bg-white border border-slate-300 hover:border-emerald-400 hover:bg-emerald-50 text-slate-700 hover:text-emerald-800 text-xs font-bold rounded-lg transition-all inline-flex items-center gap-1.5 cursor-pointer"
                        >
                          <svg xmlns="http://www.w3.org/2000/svg" class="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                          </svg>
                          {{ showDigitalForm ? (isIncidentTicket(selectedTicket) ? 'Hide Report' : 'Hide Digital Ticket') : (isIncidentTicket(selectedTicket) ? 'View Report' : 'View Digital Ticket') }}
                        </button>
                      </div>

                      <div class="grid grid-cols-2 sm:grid-cols-3 gap-2.5 text-xs">
                        <div v-if="selectedTicket.location || selectedTicket.where">
                          <span class="block text-[10px] font-bold uppercase tracking-wider text-slate-500">Location</span>
                          <span class="font-bold text-slate-900">{{ selectedTicket.location || selectedTicket.where }}</span>
                        </div>
                        <div v-if="selectedTicket.office_room && !isIncidentTicket(selectedTicket)">
                          <span class="block text-[10px] font-bold uppercase tracking-wider text-slate-500">Office / Room</span>
                          <span class="font-bold text-slate-900">{{ selectedTicket.office_room }}</span>
                        </div>
                        <div v-if="!isUnscheduledTicket(selectedTicket) && selectedTicket.implementationDate">
                          <span class="block text-[10px] font-bold uppercase tracking-wider text-slate-500">Scheduled Date</span>
                          <span class="font-bold text-emerald-800">{{ selectedTicket.implementationDate }}</span>
                        </div>
                        <div v-if="!isUnscheduledTicket(selectedTicket) && (selectedTicket.effective_target_date || selectedTicket.target_completion_date)">
                          <span class="block text-[10px] font-bold uppercase tracking-wider text-slate-500">Target Completion</span>
                          <span class="font-bold text-slate-900">{{ formatDate(selectedTicket.effective_target_date || selectedTicket.target_completion_date) }}</span>
                        </div>
                        <div v-if="!isUnscheduledTicket(selectedTicket) && selectedTicket.assignedWorker">
                          <span class="block text-[10px] font-bold uppercase tracking-wider text-slate-500">Assigned Team</span>
                          <span class="font-bold text-slate-900">{{ selectedTicket.assignedWorker }}</span>
                        </div>
                        <div v-if="selectedTicket.borrowing?.date_needed">
                          <span class="block text-[10px] font-bold uppercase tracking-wider text-slate-500">Pickup Date</span>
                          <span class="font-bold text-slate-900">{{ formatDate(selectedTicket.borrowing.date_needed) }}</span>
                        </div>
                        <div v-if="selectedTicket.borrowing?.expected_return_date">
                          <span class="block text-[10px] font-bold uppercase tracking-wider text-slate-500">Return Due</span>
                          <span class="font-bold text-slate-900">{{ formatDate(selectedTicket.borrowing.expected_return_date) }}</span>
                        </div>
                      </div>

                      <div v-if="showDigitalForm" class="pt-2 border-t border-slate-200 animate-fade-in">
                        <div v-if="selectedTicket.unit === 'SSU' || isIncidentTicket(selectedTicket)" class="space-y-3">
                          <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            <FormRow label="Incident Type" :value="selectedTicket.incident_type || selectedTicket.title || 'Security Incident'" />
                            <FormRow v-if="selectedTicket.who" label="Person(s) Involved" :value="selectedTicket.who" />
                            <FormRow label="When" :value="selectedTicket.when" />
                            <FormRow label="Where" :value="selectedTicket.where" />
                            <FormRow v-if="selectedTicket.incident_issues" label="Related Issues" :value="selectedTicket.incident_issues" />
                            <FormRow label="Narrative (How)" :value="selectedTicket.how || selectedTicket.description" full />
                          </div>
                          <AttachmentList v-if="selectedTicket.attachments?.length" :attachments="selectedTicket.attachments" @download="downloadAttachment" />
                        </div>
                        <DigitalFormCard v-else :ticket="selectedTicket" color="emerald" @download="downloadAttachment" />
                      </div>
                    </div>

                    <p class="text-[11px] font-black text-slate-600 uppercase tracking-widest mb-4">{{ isIncidentTicket(selectedTicket) ? 'Report Progress' : 'Request Progress' }}</p>
                    <div class="relative space-y-6">
                      <!-- Continuous vertical connecting line behind all dots -->
                      <div class="absolute top-4 bottom-4 left-4 -translate-x-1/2 w-0.5 bg-slate-200 pointer-events-none"></div>

                      <div v-for="(step, index) in getSteps(selectedTicket)" :key="index" class="relative flex items-start gap-4">
                        <!-- Step dot -->
                        <div :class="[
                          'relative z-10 shrink-0 w-8 h-8 rounded-full flex items-center justify-center ring-4 ring-white text-xs font-black transition-all duration-500',
                          isStepCompleted(selectedTicket, index)
                            ? 'bg-emerald-500 text-white shadow-emerald-500/30 shadow-md'
                            : isStepActive(selectedTicket, index)
                              ? getActiveDot(selectedTicket.status) + ' shadow-md'
                              : 'bg-slate-200 text-slate-400'
                        ]">
                          <svg v-if="isStepCompleted(selectedTicket, index)" xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
                            <path fill-rule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clip-rule="evenodd" />
                          </svg>
                          <span v-else class="leading-none">{{ index + 1 }}</span>
                        </div>

                        <!-- Step content -->
                        <div :class="['flex-1 min-w-0 pt-1 pb-1', !isStepCompleted(selectedTicket, index) && !isStepActive(selectedTicket, index) ? 'opacity-40' : '']">
                          <div class="flex items-center gap-2">
                            <h4 :class="['font-bold text-sm leading-tight', isStepCompleted(selectedTicket, index) || isStepActive(selectedTicket, index) ? 'text-slate-900' : 'text-slate-400']">
                              {{ step.label }}
                            </h4>
                            <span v-if="isStepActive(selectedTicket, index)" :class="['px-2 py-0.5 rounded-full text-[9px] font-black uppercase tracking-widest', getActiveStepBadge(selectedTicket.status)]">
                              Current
                            </span>
                            <span v-else-if="isStepCompleted(selectedTicket, index) && (index === getSteps(selectedTicket).length - 1 || step.label === 'Job Finished')" class="px-2 py-0.5 rounded-full text-[9px] font-black uppercase tracking-widest bg-emerald-100 text-emerald-700">
                              Completed
                            </span>
                          </div>
                          <!-- Dynamic step description for completed & active steps -->
                          <p
                            v-if="step.label === 'Ticket Declined' || step.label === 'Request Cancelled'"
                            class="text-xs font-semibold leading-relaxed mt-1"
                            :class="step.label === 'Ticket Declined' ? 'text-rose-700' : 'text-slate-700'"
                          >
                            {{ getStepDescription(selectedTicket, step, index) }}
                          </p>
                          <p
                            v-else-if="isStepCompleted(selectedTicket, index) || isStepActive(selectedTicket, index)"
                            class="text-xs text-slate-600 font-medium leading-relaxed mt-1"
                          >
                            {{ getStepDescription(selectedTicket, step, index) }}
                          </p>

                          <!-- ---- SSU: Incident Report Step 3 — Dynamic investigation/notation tags ---- -->
                          <template v-if="(selectedTicket.unit === 'SSU' || isIncidentTicket(selectedTicket)) && index === 2 && selectedTicket.currentStep >= 3">
                            <div class="mt-3 flex flex-wrap gap-2">
                              <span
                                v-if="selectedTicket.isUnderInvestigation"
                                class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest bg-violet-100 text-violet-700 border border-violet-200"
                              >
                                <span class="w-1.5 h-1.5 rounded-full bg-violet-500 animate-pulse"></span>
                                Under Investigation
                              </span>
                              <span
                                v-if="selectedTicket.hasNotation"
                                class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest bg-blue-100 text-blue-700 border border-blue-200"
                              >
                                <svg xmlns="http://www.w3.org/2000/svg" class="h-3 w-3" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M5 13l4 4L19 7" /></svg>
                                Notation Added
                              </span>
                            </div>
                          </template>

                        </div>
                      </div>
                    </div>
                  </div>



                  <!-- ========== AWAITING RATING NOTICE IN TIMELINE ========== -->
                  <div
                    v-if="isFeedbackEligible(selectedTicket) && !selectedTicket.isClosed"
                    class="bg-amber-50/90 border-2 border-amber-200 rounded-3xl p-5 sm:p-6 text-left space-y-4 shadow-sm animate-fade-in"
                  >
                    <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                      <div class="flex items-start gap-3.5">
                        <div class="w-10 h-10 bg-amber-500 rounded-xl flex items-center justify-center text-white shrink-0 shadow-sm shadow-amber-500/30">
                          <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z" />
                          </svg>
                        </div>
                        <div>
                          <div class="flex items-center gap-2 mb-1">
                            <span class="px-2 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-amber-200/80 text-amber-900 border border-amber-300">Action Required</span>
                          </div>
                          <h4 class="font-black text-slate-900 text-base sm:text-lg tracking-tight">Service Complete — Evaluation Required</h4>
                          <p class="text-xs sm:text-sm text-slate-600 mt-1">The service has been completed by the assigned team. Please rate the service using the evaluation extension on the ticket card to finalize and close this ticket.</p>
                        </div>
                      </div>
                      <button
                        type="button"
                        @click="triggerRatingFromModal(selectedTicket)"
                        class="px-4 py-2 bg-amber-500 hover:bg-amber-600 active:scale-95 text-white font-black text-xs uppercase tracking-wider rounded-xl transition-all shadow-sm shrink-0 flex items-center gap-1.5 cursor-pointer self-start sm:self-center"
                      >
                        <span>Rate on Ticket</span>
                        <svg xmlns="http://www.w3.org/2000/svg" class="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M19 9l-7 7-7-7" />
                        </svg>
                      </button>
                    </div>
                  </div>

                  <!-- ========== TICKET CLOSED STATE ========== -->
                  <div
                    v-if="selectedTicket.isClosed || selectedTicket.status === 'closed' || selectedTicket.status === 'completed' || (selectedTicket.unit === 'SSU' && selectedTicket.service === 'Incident Report' && selectedTicket.currentStep >= 4)"
                    class="bg-slate-50 border border-slate-200 rounded-2xl p-8 flex flex-col items-center text-center"
                  >
                    <div class="w-14 h-14 bg-emerald-100 rounded-2xl flex items-center justify-center mb-4">
                      <svg xmlns="http://www.w3.org/2000/svg" class="h-7 w-7 text-emerald-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                    </div>
                    <h4 class="font-black text-slate-900 text-base mb-1">Ticket Resolved</h4>
                    <p v-if="selectedTicket.unit === 'SSU' && selectedTicket.service === 'Incident Report'" class="text-sm text-slate-500">
                      This incident report has been resolved and archived by the SSU staff.
                    </p>
                    <p v-else class="text-sm text-slate-500">
                      Thank you for your feedback! This ticket has been successfully closed.
                    </p>
                  </div>

                </div>
              </div>
            </div>
          </Transition>
        </Teleport>
</template>

<script setup>
import RequestorMaterialsChecklist from '@/components/RequestorMaterialsChecklist.vue';
import { FormRow, AttachmentList, DigitalFormCard } from './UserTicketFormPrimitives';

defineProps({
  selectedTicket: { type: Object, default: null },
  isManualSyncing: Boolean,
  syncDegraded: Boolean,
  showDigitalForm: Boolean,
  closeTimeline: { type: Function, required: true },
  downloadAttachment: { type: Function, required: true },
  formatDate: { type: Function, required: true },
  formatDateTime: { type: Function, required: true },
  getActiveDot: { type: Function, required: true },
  getActiveStepBadge: { type: Function, required: true },
  getStatusBadge: { type: Function, required: true },
  getStatusBg: { type: Function, required: true },
  getStatusColor: { type: Function, required: true },
  getStatusDot: { type: Function, required: true },
  getStepDescription: { type: Function, required: true },
  getSteps: { type: Function, required: true },
  handleMaterialsConfirmed: { type: Function, required: true },
  isFeedbackEligible: { type: Function, required: true },
  isIncidentTicket: { type: Function, required: true },
  isOcularNotation: { type: Function, required: true },
  isStepActive: { type: Function, required: true },
  isStepCompleted: { type: Function, required: true },
  isUnscheduledTicket: { type: Function, required: true },
  promptCancelTicket: { type: Function, required: true },
  syncOpenTicket: { type: Function, required: true },
  triggerRatingFromModal: { type: Function, required: true },
});

defineEmits(['toggle-digital-form']);
</script>
