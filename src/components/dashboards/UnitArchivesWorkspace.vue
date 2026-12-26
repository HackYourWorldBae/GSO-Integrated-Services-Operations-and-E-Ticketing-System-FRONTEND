<template>
  <MainLayout>
    <template #header-title>
      <h2 class="text-xl font-bold text-slate-900 tracking-tight truncate">
        Completed Tickets Archives
      </h2>
    </template>

    <template #main-content>
      <div class="space-y-6 animate-fade-in relative pb-12">
        <!-- Search and Filters -->
        <div class="bg-white p-4 sm:p-6 rounded-2xl sm:rounded-[2rem] border border-slate-200 shadow-sm flex flex-col md:flex-row gap-4 items-center">
          <div class="flex-1 w-full relative">
            <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
            <input
              v-model="searchQuery"
              data-tour="archives-search-input"
              type="text"
              :placeholder="searchPlaceholder"
              class="w-full pl-12 pr-4 py-3 min-h-[44px] bg-slate-50 border border-slate-200 rounded-2xl text-base sm:text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-colors"
            />
          </div>
          <div class="flex flex-wrap md:flex-nowrap gap-3 w-full md:w-auto">
            <select v-model="yearFilter" data-tour="archives-filter-year" @change="applyFilter" class="w-full md:w-36 px-4 py-3 min-h-[44px] bg-slate-50 border border-slate-200 rounded-2xl text-base sm:text-sm text-slate-700 font-medium focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-colors cursor-pointer">
              <option value="all">All Years</option>
              <option v-for="yr in availableYears" :key="yr" :value="yr">Year {{ yr }}</option>
            </select>
            <select v-model="serviceFilter" data-tour="archives-filter-service" @change="applyFilter" class="w-full md:w-48 px-4 py-3 min-h-[44px] bg-slate-50 border border-slate-200 rounded-2xl text-base sm:text-sm text-slate-700 font-medium focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-colors cursor-pointer">
              <option value="">All Services</option>
              <option v-for="service in serviceCategories" :key="service" :value="service">{{ service }}</option>
            </select>
            <button @click="applyFilter" class="w-full md:w-auto px-5 py-3 min-h-[44px] bg-slate-800 hover:bg-slate-700 text-white font-bold rounded-2xl transition-colors text-sm whitespace-nowrap cursor-pointer active:scale-95 touch-manipulation flex items-center justify-center">
              Filter
            </button>
            <button
              data-tour="archives-btn-export"
              @click="showExportModal = true"
              type="button"
              class="w-full md:w-auto px-5 py-3 min-h-[44px] bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-2xl shadow-lg shadow-emerald-600/20 active:scale-95 transition-colors text-sm whitespace-nowrap flex items-center justify-center gap-2 cursor-pointer shrink-0 touch-manipulation"
              title="Export Yearly Archives (.ZIP)"
            >
              <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
              </svg>
              <span>Export Archives (.ZIP)</span>
            </button>
          </div>
        </div>

        <!-- Tickets List -->
        <div class="rounded-2xl sm:rounded-[2.5rem] bg-white border border-slate-200 p-4 sm:p-6 md:p-8 overflow-hidden shadow-sm mt-6">
          <div class="hidden md:block overflow-x-auto">
            <table class="w-full text-left border-separate border-spacing-y-4 min-w-[800px]">
              <thead>
                <tr class="border-b border-slate-200">
                  <th class="pb-4 text-[10px] font-black text-slate-400 uppercase tracking-widest px-6">Ticket ID</th>
                  <th class="pb-4 text-[10px] font-black text-slate-400 uppercase tracking-widest px-4">Service</th>
                  <th class="pb-4 text-[10px] font-black text-slate-400 uppercase tracking-widest px-4">Requester</th>
                  <th class="pb-4 text-[10px] font-black text-slate-400 uppercase tracking-widest px-4">Status</th>
                  <th class="pb-4 text-[10px] font-black text-slate-400 uppercase tracking-widest px-4">Completed</th>
                  <th class="pb-4 text-[10px] font-black text-slate-400 uppercase tracking-widest px-6 text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="ticket in paginatedTickets" :key="ticket.id" class="group transition-colors duration-200">
                  <td class="py-5 px-6 bg-slate-50/60 border-y border-l border-slate-200 rounded-l-2xl group-hover:bg-white group-hover:border-emerald-500 group-hover:shadow-md transition-colors">
                    <span class="text-base font-black text-slate-900 bg-slate-100 border border-slate-300 px-2.5 py-0.5 rounded-lg inline-block tabular-nums shadow-2xs">#{{ ticket.ticketId }}</span>
                  </td>
                  <td class="py-5 px-4 bg-slate-50/60 border-y border-slate-200 group-hover:bg-white group-hover:border-emerald-500 transition-colors">
                    <div class="truncate max-w-[150px] sm:max-w-xs text-sm font-bold text-slate-900" :title="ticket.service_type || ticket.service || ticket.title">{{ ticket.service_type || ticket.service || ticket.title }}</div>
                  </td>
                  <td class="py-5 px-4 bg-slate-50/60 border-y border-slate-200 group-hover:bg-white group-hover:border-emerald-500 transition-colors">
                    <span class="text-sm font-bold text-slate-700">{{ ticket.requestedBy }}</span>
                  </td>
                  <td class="py-5 px-4 bg-slate-50/60 border-y border-slate-200 group-hover:bg-white group-hover:border-emerald-500 transition-colors">
                    <span :class="['px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest border whitespace-nowrap', getStatusBadgeClass(ticket)]">
                      {{ ticket.statusLabel }}
                    </span>
                  </td>
                  <td class="py-5 px-4 bg-slate-50/60 border-y border-slate-200 group-hover:bg-white group-hover:border-emerald-500 transition-colors">
                    <span class="text-xs font-bold text-slate-500">{{ ticket.date }}</span>
                  </td>
                  <td class="py-5 px-6 bg-slate-50/60 border-y border-r border-slate-200 rounded-r-2xl group-hover:bg-white group-hover:border-emerald-500 group-hover:shadow-md transition-colors text-right">
                    <button @click="viewDetails(ticket)" class="px-5 py-2.5 bg-white border border-slate-200 text-slate-600 hover:text-emerald-600 hover:bg-emerald-50 text-[10px] font-black uppercase tracking-[0.2em] rounded-xl transition-colors shadow-sm active:scale-95 inline-flex items-center gap-2 cursor-pointer">
                      <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                      </svg>
                      View Details
                    </button>
                  </td>
                </tr>
                <tr v-if="filteredTickets.length === 0">
                  <td colspan="6" class="p-12 text-center bg-slate-50 border border-slate-200 rounded-[2rem]">
                    <div class="w-16 h-16 bg-white border border-slate-200 rounded-full flex items-center justify-center mx-auto mb-4 shadow-sm">
                      <svg xmlns="http://www.w3.org/2000/svg" class="h-8 w-8 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4" />
                      </svg>
                    </div>
                    <h3 class="text-lg font-black text-slate-900 mb-1">No Archived Tickets Found</h3>
                    <p class="text-sm text-slate-500 font-medium">Try adjusting your search or filters.</p>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          <!-- Mobile Card Stack -->
          <div class="block md:hidden space-y-3.5">
            <div v-for="ticket in paginatedTickets" :key="'m-' + ticket.id" class="p-4 rounded-2xl bg-white border border-slate-200/90 shadow-2xs space-y-3">
              <div class="flex items-start justify-between gap-2">
                <div>
                  <span class="text-sm font-black text-slate-900">#{{ ticket.ticketId }}</span>
                  <p class="text-xs font-bold text-slate-800 line-clamp-1 mt-0.5">{{ ticket.service_type || ticket.service || ticket.title }}</p>
                </div>
                <span :class="['px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-wider border whitespace-nowrap shrink-0', getStatusBadgeClass(ticket)]">
                  {{ ticket.statusLabel }}
                </span>
              </div>
              <div class="grid grid-cols-2 gap-2 text-xs py-2 border-y border-slate-100 text-slate-500">
                <div>
                  <span class="text-[10px] uppercase font-bold text-slate-400 block">Requester</span>
                  <span class="font-bold text-slate-700 truncate block">{{ ticket.requestedBy }}</span>
                </div>
                <div>
                  <span class="text-[10px] uppercase font-bold text-slate-400 block">Completed</span>
                  <span class="font-bold text-slate-700 block">{{ ticket.date }}</span>
                </div>
              </div>
              <button
                type="button"
                @click="viewDetails(ticket)"
                class="w-full min-h-[44px] py-2.5 bg-slate-50 hover:bg-emerald-50 border border-slate-200 text-slate-700 hover:text-emerald-700 text-xs font-black uppercase tracking-wider rounded-xl transition-colors flex items-center justify-center gap-2 cursor-pointer touch-manipulation active:scale-[0.99]"
              >
                <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                </svg>
                <span>View Details</span>
              </button>
            </div>
            <div v-if="filteredTickets.length === 0" class="p-8 text-center bg-slate-50 border border-slate-200 rounded-2xl">
              <h3 class="text-base font-black text-slate-900 mb-0.5">No Archived Tickets Found</h3>
              <p class="text-xs text-slate-500">Try adjusting your search or filters.</p>
            </div>
          </div>

          <!-- Pagination Toolbar -->
          <div v-if="filteredTickets.length > 0" class="mt-6 pt-5 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div class="flex items-center gap-3 text-xs text-slate-500">
              <span>Rows per page:</span>
              <select v-model="perPage" @change="currentPage = 1" class="px-2.5 py-1.5 rounded-lg border border-slate-200 bg-slate-50 text-slate-700 text-xs font-bold focus:outline-none focus:border-emerald-500">
                <option :value="5">5</option>
                <option :value="10">10</option>
                <option :value="15">15</option>
                <option :value="25">25</option>
                <option :value="50">50</option>
              </select>
              <span>
                Showing <strong class="text-slate-800">{{ ((currentPage - 1) * perPage) + 1 }}</strong> to
                <strong class="text-slate-800">{{ Math.min(currentPage * perPage, filteredTickets.length) }}</strong> of
                <strong class="text-slate-800">{{ filteredTickets.length }}</strong> tickets
              </span>
            </div>
            <div class="flex items-center gap-1.5">
              <button @click="currentPage = 1" :disabled="currentPage === 1" class="p-2 rounded-xl border border-slate-200 text-slate-500 hover:bg-slate-100 disabled:opacity-40 disabled:cursor-not-allowed transition-colors text-xs font-bold" title="First page">«</button>
              <button @click="currentPage--" :disabled="currentPage === 1" class="px-3 py-2 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-100 disabled:opacity-40 disabled:cursor-not-allowed transition-colors text-xs font-bold flex items-center gap-1">‹ Prev</button>
              <template v-for="(page, idx) in displayedPages" :key="idx">
                <span v-if="page === '...'" class="px-2 text-slate-400 font-bold text-xs">...</span>
                <button v-else @click="currentPage = page" :class="['w-8 h-8 rounded-xl text-xs font-black transition-colors', currentPage === page ? 'bg-emerald-600 text-white shadow-xs' : 'border border-slate-200 text-slate-600 hover:bg-slate-100']">{{ page }}</button>
              </template>
              <button @click="currentPage++" :disabled="currentPage === totalPages" class="px-3 py-2 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-100 disabled:opacity-40 disabled:cursor-not-allowed transition-colors text-xs font-bold flex items-center gap-1">Next ›</button>
              <button @click="currentPage = totalPages" :disabled="currentPage === totalPages" class="p-2 rounded-xl border border-slate-200 text-slate-500 hover:bg-slate-100 disabled:opacity-40 disabled:cursor-not-allowed transition-colors text-xs font-bold" title="Last page">»</button>
            </div>
          </div>
        </div>
      </div>
    </template>

    <template #modal-overlay>
      <Teleport to="body">
        <div v-if="showDetailsModal && selectedTicket" class="fixed inset-0 z-[150] flex items-center justify-center p-3 sm:p-6 bg-slate-950/75 animate-fade-in pointer-events-auto overflow-y-auto" @click.self="closeDetailsModal">
          <div class="bg-white rounded-2xl sm:rounded-[2rem] p-5 sm:p-8 max-w-2xl w-full shadow-2xl transform transition-colors max-h-[calc(100dvh-2rem)] sm:max-h-[88vh] overflow-y-auto custom-scrollbar my-auto" @click.stop>
            <div class="flex items-center justify-between mb-6">
              <h3 class="text-2xl font-black text-slate-900">Archived Ticket Details</h3>
              <button @click="closeDetailsModal" class="p-2 text-slate-400 hover:text-slate-600 bg-slate-100 rounded-full transition-colors active:scale-95 cursor-pointer">
                <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            <div class="space-y-6">
              <div :class="['flex items-center justify-between p-4 rounded-xl border', getBannerClasses(selectedTicket)]">
                <div>
                  <p :class="['text-[10px] font-bold uppercase tracking-widest mb-1', getBannerTextClass(selectedTicket, 'label')]">Status</p>
                  <p :class="['text-lg font-black', getBannerTextClass(selectedTicket, 'value')]">{{ selectedTicket.statusLabel }}</p>
                </div>
                <div class="text-right">
                  <p :class="['text-[10px] font-bold uppercase tracking-widest mb-1', getBannerTextClass(selectedTicket, 'label')]">
                    {{ isCancelled(selectedTicket) ? 'Cancellation Date' : (isDeclined(selectedTicket) ? 'Declined Date' : 'Completed Date') }}
                  </p>
                  <p :class="['text-sm font-bold', getBannerTextClass(selectedTicket, 'value')]">{{ selectedTicket.date }}</p>
                </div>
              </div>

              <div class="grid grid-cols-2 gap-6 bg-slate-50 p-6 rounded-2xl border border-slate-100">
                <div>
                  <p class="text-xs font-bold text-slate-400 uppercase tracking-widest mb-1">Ticket ID</p>
                  <p class="text-base font-semibold text-slate-900">{{ selectedTicket.ticketId }}</p>
                </div>
                <div>
                  <p class="text-xs font-bold text-slate-400 uppercase tracking-widest mb-1">Requested By</p>
                  <p class="text-base font-semibold text-slate-900">{{ selectedTicket.requestedBy }}</p>
                </div>
                <div>
                  <p class="text-xs font-bold text-slate-400 uppercase tracking-widest mb-1">Requester Contact</p>
                  <a
                    v-if="(selectedTicket.contact_number || selectedTicket.contact) && (selectedTicket.contact_number || selectedTicket.contact) !== 'N/A'"
                    :href="`tel:${selectedTicket.contact_number || selectedTicket.contact}`"
                    class="inline-flex items-center gap-2 mt-0.5 px-3 py-1 rounded-xl bg-emerald-50 border border-emerald-200 hover:bg-emerald-100 transition-colors group w-fit"
                  >
                    <svg class="w-4 h-4 text-emerald-600 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z"/>
                    </svg>
                    <span class="text-sm sm:text-base font-black font-mono tracking-wide text-emerald-800 group-hover:text-emerald-900">{{ selectedTicket.contact_number || selectedTicket.contact }}</span>
                  </a>
                  <p v-else class="text-sm font-semibold text-slate-400 mt-1 flex items-center gap-1.5">No contact on file</p>
                </div>
                <div>
                  <p class="text-xs font-bold text-slate-400 uppercase tracking-widest mb-1">Service Type</p>
                  <p class="text-base font-semibold text-slate-900">{{ selectedTicket.service_type || selectedTicket.service || selectedTicket.title }}</p>
                </div>
                <div v-if="!showBorrowing(selectedTicket) && selectedTicket.workingDays">
                  <p class="text-xs font-bold text-slate-400 uppercase tracking-widest mb-1">Target Duration</p>
                  <p class="text-base font-semibold text-emerald-800">{{ selectedTicket.workingDays }} Working Day(s)</p>
                </div>
                <div :class="{ 'col-span-2': showBorrowing(selectedTicket) || !selectedTicket.workingDays }">
                  <p class="text-xs font-bold text-slate-400 uppercase tracking-widest mb-1">Designated Location</p>
                  <p class="text-base font-semibold text-slate-900">{{ selectedTicket.location || selectedTicket.college_building || 'Main Campus' }}</p>
                  <div v-if="selectedTicket.office_room && selectedTicket.office_room !== 'N/A'" class="inline-flex items-center gap-2 mt-1.5 px-3 py-1 rounded-xl bg-slate-100/90 border border-slate-200 text-slate-800">
                    <span class="text-xs font-bold text-slate-500">Room / Office:</span>
                    <span class="text-sm font-black text-slate-900 tracking-tight">{{ selectedTicket.office_room }}</span>
                  </div>
                </div>
                <div v-if="!showBorrowing(selectedTicket) && selectedTicket.assignedWorker && selectedTicket.assignedWorker !== 'Unassigned'" class="col-span-2">
                  <p class="text-xs font-bold text-slate-400 uppercase tracking-widest mb-1">Assigned Personnel</p>
                  <p class="text-base font-semibold text-slate-900">
                    {{ selectedTicket.assignedWorker }}
                    <span v-if="selectedTicket.assignment?.specialty || selectedTicket.assignment?.profession || selectedTicket.assignedProfession" class="text-xs text-slate-500 font-normal">
                      ({{ selectedTicket.assignment?.specialty || selectedTicket.assignment?.profession || selectedTicket.assignedProfession }})
                    </span>
                  </p>
                </div>

                <div v-if="showBorrowing(selectedTicket)" class="col-span-2">
                  <BorrowingDetailsSection :ticket="selectedTicket" />
                </div>
                <div v-else class="col-span-2">
                  <p class="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Job Particulars / Description</p>
                  <div class="p-4 sm:p-5 bg-white border border-slate-200/80 rounded-2xl shadow-2xs">
                    <p class="text-base sm:text-lg font-medium text-slate-900 leading-relaxed">{{ selectedTicket.description }}</p>
                  </div>
                </div>

                <!-- Decline / Cancellation Reason -->
                <div v-if="selectedTicket.declineReason" class="col-span-2">
                  <template v-if="isCancelled(selectedTicket)">
                    <p class="text-xs font-bold text-slate-600 uppercase tracking-widest mb-2">Reason for Cancellation</p>
                    <div class="p-5 bg-slate-50 border-l-4 border-slate-500 rounded-r-xl shadow-xs">
                      <p class="text-sm font-semibold text-slate-800 leading-relaxed">{{ selectedTicket.declineReason }}</p>
                    </div>
                  </template>
                  <template v-else>
                    <p class="text-xs font-bold text-rose-500 uppercase tracking-widest mb-2">Reason for Decline</p>
                    <div class="p-5 bg-rose-50 border-l-4 border-rose-500 rounded-r-xl shadow-xs">
                      <p class="text-sm font-semibold text-rose-800 leading-relaxed">{{ selectedTicket.declineReason }}</p>
                    </div>
                  </template>
                </div>

                <!-- Feedback -->
                <div v-if="selectedTicket.feedback" class="col-span-2 mt-2">
                  <p class="text-xs font-bold text-slate-400 uppercase tracking-widest mb-2">End-User Service Feedback</p>
                  <div class="p-5 bg-white border border-slate-200 rounded-xl shadow-sm">
                    <div class="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                      <div class="flex flex-col items-center p-3 bg-slate-50 rounded-lg">
                        <span class="text-xl font-black text-slate-800">{{ selectedTicket.feedback.quality_rating }} <span class="text-xs text-slate-400">/ 5</span></span>
                        <span class="text-[9px] font-bold text-slate-500 uppercase mt-1">Quality</span>
                      </div>
                      <div class="flex flex-col items-center p-3 bg-slate-50 rounded-lg">
                        <span class="text-xl font-black text-slate-800">{{ selectedTicket.feedback.efficiency_rating }} <span class="text-xs text-slate-400">/ 5</span></span>
                        <span class="text-[9px] font-bold text-slate-500 uppercase mt-1">Efficiency</span>
                      </div>
                      <div class="flex flex-col items-center p-3 bg-slate-50 rounded-lg">
                        <span class="text-xl font-black text-slate-800">{{ selectedTicket.feedback.timeliness_rating }} <span class="text-xs text-slate-400">/ 5</span></span>
                        <span class="text-[9px] font-bold text-slate-500 uppercase mt-1">Timeliness</span>
                      </div>
                    </div>
                    <div v-if="selectedTicket.feedback.remarks" class="pt-4 border-t border-slate-100">
                      <p class="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Additional Remarks</p>
                      <p class="text-sm font-medium text-slate-600 italic">"{{ selectedTicket.feedback.remarks }}"</p>
                    </div>
                  </div>
                </div>

                <!-- Receipt of Materials Used -->
                <div v-if="!showBorrowing(selectedTicket)" class="col-span-2 mt-2">
                  <div class="flex items-center justify-between mb-2">
                    <p class="text-xs font-bold text-slate-400 uppercase tracking-widest">Receipt of Materials Used</p>
                    <button
                      type="button"
                      @click="openReceiptModal(selectedTicket)"
                      class="px-3.5 py-1.5 bg-emerald-50 text-emerald-700 hover:bg-emerald-100 border border-emerald-200 rounded-xl text-[10px] font-black uppercase tracking-wider transition-colors flex items-center gap-1.5 cursor-pointer shadow-xs active:scale-95"
                    >
                      <span>View / Print Receipt Slip</span>
                    </button>
                  </div>
                  <div class="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm">
                    <div v-if="!selectedTicket.materials || selectedTicket.materials.length === 0" class="p-4 text-center text-xs text-slate-500 italic bg-slate-50">
                      Labor &amp; maintenance service only (No materials consumed).
                    </div>
                    <div v-else>
                      <table class="w-full text-left text-xs border-collapse">
                        <thead>
                          <tr class="bg-slate-50 border-b border-slate-200 text-[10px] font-bold text-slate-500 uppercase tracking-wider">
                            <th class="py-2.5 px-3">Item Description</th>
                            <th class="py-2.5 px-3 text-center">Qty</th>
                            <th class="py-2.5 px-3 text-right">Unit Price</th>
                            <th class="py-2.5 px-3 text-right">Amount</th>
                          </tr>
                        </thead>
                        <tbody class="divide-y divide-slate-200 border-b border-slate-200">
                          <tr v-for="(mat, mIdx) in selectedTicket.materials" :key="mIdx" class="hover:bg-slate-50/50">
                            <td class="py-2 px-3 font-semibold text-slate-800">{{ mat.material_name || mat.name }}</td>
                            <td class="py-2 px-3 text-center font-medium text-slate-600">{{ mat.quantity }} {{ mat.unit_measurement || mat.unit || '' }}</td>
                            <td class="py-2 px-3 text-right font-medium text-slate-600">₱{{ formatPrice(mat.unit_price) }}</td>
                            <td class="py-2 px-3 text-right font-bold text-slate-900">₱{{ formatPrice(mat.total_price || (mat.quantity * mat.unit_price)) }}</td>
                          </tr>
                        </tbody>
                        <tfoot>
                          <tr class="bg-emerald-50/70 border-t border-emerald-100 font-bold">
                            <td colspan="3" class="py-2.5 px-3 text-right text-[10px] uppercase tracking-wider text-emerald-800">Total Material Cost:</td>
                            <td class="py-2.5 px-3 text-right text-xs font-black text-emerald-800">₱{{ formatPrice(selectedTicket.total_material_cost) }}</td>
                          </tr>
                        </tfoot>
                      </table>
                    </div>
                  </div>
                </div>

                <!-- FGMU-only Official Job Request Form -->
                <div v-if="enableJobRequestForm && (selectedTicket.feedback || selectedTicket.status === 'closed' || selectedTicket.status === 'resolved')" class="col-span-2 mt-2">
                  <div class="flex items-center justify-between mb-2">
                    <p class="text-xs font-bold text-slate-400 uppercase tracking-widest">Official Job Request Form</p>
                    <button
                      type="button"
                      @click="openJobRequestForm(selectedTicket)"
                      class="px-3.5 py-1.5 bg-emerald-50 text-emerald-700 hover:bg-emerald-100 border border-emerald-200 rounded-xl text-[10px] font-black uppercase tracking-wider transition-colors flex items-center gap-1.5 cursor-pointer shadow-xs active:scale-95"
                    >
                      <span>View / Print Job Request Form</span>
                    </button>
                  </div>
                  <div class="p-4 bg-slate-50 border border-slate-200 rounded-2xl flex items-center justify-between text-xs">
                    <div>
                      <p class="font-bold text-slate-800 text-sm">QM-GSO-FGMU-01 Job Request Form</p>
                      <p class="text-xs text-slate-500 font-medium">Official document filled with job particulars, personnel, and evaluation</p>
                    </div>
                    <button type="button" @click="openJobRequestForm(selectedTicket)" class="text-xs font-bold text-emerald-600 hover:text-emerald-700 underline cursor-pointer">
                      Open Document
                    </button>
                  </div>
                </div>

                <!-- Attachments -->
                <div v-if="selectedTicket.attachments && selectedTicket.attachments.length > 0" class="col-span-2 mt-2">
                  <p class="text-xs font-bold text-slate-400 uppercase tracking-widest mb-2">Attachments &amp; Official Documents</p>
                  <div class="flex flex-col gap-2">
                    <div v-for="att in selectedTicket.attachments" :key="att.id" class="flex items-center justify-between p-3 bg-white border border-slate-200 rounded-xl hover:border-emerald-500 transition-colors shadow-xs group">
                      <div class="flex items-center gap-3 min-w-0 flex-1 cursor-pointer" @click.prevent="downloadAttachment(att)">
                        <div class="flex flex-col overflow-hidden min-w-0 flex-1">
                          <span class="text-xs font-bold text-slate-700 truncate group-hover:text-emerald-700 transition-colors">{{ att.file_name || 'Attachment' }}</span>
                          <span class="text-[10px] font-bold text-slate-400">
                            {{ att.file_size_bytes ? (att.file_size_bytes / 1024).toFixed(1) + ' KB' : 'File' }}
                            <span class="mx-1">•</span>
                            <span :class="isDocxFile(att.file_name, att.file_type) ? 'text-blue-600' : isPdfFile(att.file_name, att.file_type) ? 'text-rose-600' : 'text-slate-500'">
                              {{ isDocxFile(att.file_name, att.file_type) ? 'DOCX (Auto-download)' : isPdfFile(att.file_name, att.file_type) ? 'PDF Document' : 'Attachment' }}
                            </span>
                          </span>
                        </div>
                      </div>
                      <div class="flex items-center gap-1.5 shrink-0 ml-2">
                        <button v-if="isPdfFile(att.file_name, att.file_type)" type="button" @click="downloadAttachment(att)" class="px-2.5 py-1 text-[10px] font-bold text-emerald-700 bg-emerald-50 hover:bg-emerald-100 rounded-lg transition-colors cursor-pointer">Preview</button>
                        <button type="button" @click="downloadAttachmentDirectly(att)" class="px-2.5 py-1 text-[10px] font-bold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors cursor-pointer">Download</button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div class="p-4 bg-slate-100 rounded-xl border border-slate-200 flex items-center gap-3 text-slate-500">
                <p class="text-xs font-semibold">This ticket is archived and viewable in read-only mode for record-keeping purposes.</p>
              </div>
            </div>
          </div>
        </div>
      </Teleport>

      <DocumentViewerModal v-model:isOpen="viewerModal.isOpen" :title="viewerModal.title" :fileName="viewerModal.fileName" :fileBlob="viewerModal.fileBlob" />
      <MaterialReceiptModal v-model:isOpen="showReceiptModal" :ticket="selectedReceiptTicket" />
      <BulkArchiveExportModal v-model:isOpen="showExportModal" :tickets="tickets" :unitCode="unitCode" :initialYear="yearFilter" />
    </template>
  </MainLayout>
</template>

<script setup>
import { ref, shallowRef, reactive, computed, onMounted, watch, defineAsyncComponent } from 'vue';
import { useRoute } from 'vue-router';
import MainLayout from '@/layouts/DashboardPageShell.vue';
import DocumentViewerModal from '@/components/DocumentViewerModal.vue';
import MaterialReceiptModal from '@/components/MaterialReceiptModal.vue';
import BorrowingDetailsSection from '@/components/dispatch/BorrowingDetailsSection.vue';
const BulkArchiveExportModal = defineAsyncComponent(() => import('@/components/BulkArchiveExportModal.vue'));
import { getTicketYear, getAvailableYearsFromTickets } from '@/utils/archiveDateHelpers';
import { isDocxFile, isPdfFile, handleAttachmentClick, downloadAttachmentDirectly } from '@/utils/attachmentHelper';
import { isBorrowingService, getBorrowingStatusLabel } from '@/utils/borrowing';
import { fetchArchives as fetchArchivesApi, fetchTicket } from '@/api/tickets';
import { fetchAttachmentBlob } from '@/api/attachments';
import { toast } from '@/utils/toast';

const props = defineProps({
  unitCode: { type: String, required: true },
  unitId: { type: Number, required: true },
  services: { type: Array, default: () => [] },
  searchPlaceholder: { type: String, default: 'Search Full Ticket Number' },
  enableJobRequestForm: { type: Boolean, default: false },
  enableBorrowingDetails: { type: Boolean, default: false },
});

const route = useRoute();
const tickets = shallowRef([]);
const showExportModal = ref(false);

const viewerModal = reactive({ isOpen: false, title: '', fileName: '', fileBlob: null });
const showReceiptModal = ref(false);
const selectedReceiptTicket = ref(null);

const showBorrowing = (ticket) => props.enableBorrowingDetails && isBorrowingService(ticket);
const isCancelled = (ticket) => ticket.status === 'cancelled' || String(ticket.statusLabel || '').toLowerCase().includes('cancel');
const isDeclined = (ticket) => ticket.status === 'declined' || ticket.status === 'rejected';

const getStatusBadgeClass = (ticket) => {
  if (isDeclined(ticket)) return 'bg-rose-50 text-rose-600 border-rose-200';
  if (isCancelled(ticket)) return 'bg-slate-100 text-slate-700 border-slate-300';
  return 'bg-emerald-50 text-emerald-600 border-emerald-200';
};

const getBannerClasses = (ticket) => {
  if (isCancelled(ticket)) return 'bg-slate-100 border-slate-200';
  if (isDeclined(ticket)) return 'bg-rose-50 border-rose-100';
  return 'bg-emerald-50 border-emerald-100';
};

const getBannerTextClass = (ticket, kind) => {
  if (isCancelled(ticket)) return kind === 'label' ? 'text-slate-500' : 'text-slate-800';
  if (isDeclined(ticket)) return kind === 'label' ? 'text-rose-600' : 'text-rose-700';
  return kind === 'label' ? 'text-emerald-600' : 'text-emerald-700';
};

const openReceiptModal = (ticket) => {
  selectedReceiptTicket.value = ticket;
  showReceiptModal.value = true;
};

const formatPrice = (val) =>
  Number(val || 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

const openJobRequestForm = async (ticket) => {
  try {
    const ticketId = ticket.ticketId || ticket.id;
    viewerModal.title = `${props.unitCode} Job Request Form - #${ticketId}`;

    const existingDocxAtt = (ticket.attachments || []).find((a) =>
      a.file_name &&
      (a.file_name.toLowerCase().includes('job request form') || a.file_name.toLowerCase().includes('job_order') || a.file_name.toLowerCase().includes('fgmu')) &&
      a.file_name.toLowerCase().endsWith('.docx')
    );
    const existingPdfAtt = (ticket.attachments || []).find((a) =>
      a.file_name &&
      (a.file_name.toLowerCase().includes('job request form') || a.file_name.toLowerCase().includes('fgmu')) &&
      a.file_name.toLowerCase().endsWith('.pdf')
    );

    if (existingDocxAtt) {
      viewerModal.fileName = existingDocxAtt.file_name;
      const response = await fetchAttachmentBlob(existingDocxAtt.id);
      viewerModal.fileBlob = response.data;
    } else if (existingPdfAtt) {
      viewerModal.fileName = existingPdfAtt.file_name;
      const response = await fetchAttachmentBlob(existingPdfAtt.id);
      viewerModal.fileBlob = new Blob([response.data], { type: 'application/pdf' });
    } else {
      viewerModal.fileName = `${props.unitCode} Job Request Form - #${ticketId}.docx`;
      const { generateFgmuJobRequestFormDocxBlob } = await import('@/utils/fgmuDocxGenerator');
      viewerModal.fileBlob = await generateFgmuJobRequestFormDocxBlob(ticket, ticket.feedback);
    }

    viewerModal.isOpen = true;
  } catch (err) {
    console.error(`Failed to open ${props.unitCode} Job Request Form:`, err);
    toast.error('Failed to load Job Request Form document preview.');
  }
};

const downloadAttachment = async (att) => {
  await handleAttachmentClick(att, (blob, targetAtt) => {
    viewerModal.title = targetAtt.file_name || 'Document Attachment';
    viewerModal.fileName = targetAtt.file_name || 'attachment.pdf';
    viewerModal.fileBlob = blob;
    viewerModal.isOpen = true;
  });
};

const fetchArchives = async () => {
  try {
    const response = await fetchArchivesApi(props.unitCode);
    if (response.data?.data?.tickets) {
      tickets.value = response.data.data.tickets.map((t) => ({
        id: t.id,
        ticketId: t.id,
        title: t.title,
        service: t.service_type,
        service_type: t.service_type,
        description: t.description,
        date: new Date(t.submitted_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
        submitted_at: t.submitted_at,
        completed_at: t.completed_at || t.updated_at,
        requester: t.requester || t.requestedBy || t.requested_by || (t.user ? `${t.user.first_name || ''} ${t.user.last_name || ''}`.trim() : '') || 'End User',
        requestedBy: t.requester || t.requestedBy || t.requested_by || t.details?.end_user || (t.user ? `${t.user.first_name || ''} ${t.user.last_name || ''}`.trim() : '') || (t.first_name || t.last_name ? `${t.first_name || ''} ${t.last_name || ''}`.trim() : '') || 'End User',
        contact_number: t.contact_number || t.requester_contact || t.details?.contact_number || t.details?.contact_no || t.user?.contact_number || 'N/A',
        status: t.status,
        statusLabel: props.enableBorrowingDetails && isBorrowingService(t) ? getBorrowingStatusLabel(t) : t.status_label,
        declineReason: t.decline_reason || t.cancellation_reason || '',
        cancellationReason: (t.status === 'cancelled' || String(t.status_label || '').toLowerCase().includes('cancel')) ? (t.cancellation_reason || t.decline_reason || '') : '',
        location: t.location || t.details?.college_building || 'N/A',
        office_room: t.office_room || t.details?.office_room || 'N/A',
        attachments: t.attachments || [],
        borrowing: t.borrowing || null,
        assignedWorker: t.assignment?.personnel_name || t.assignments?.[0]?.assigned_to_name || 'Unassigned',
        assignedProfession: t.assignment?.specialty || t.assignment?.profession || t.assignments?.[0]?.specialty || null,
        assignment: t.assignment || null,
        assignments: t.assignments || [],
        details: t.details || null,
        materials: t.materials || [],
        total_material_cost: t.total_material_cost || 0,
        workingDays: t.working_days || t.project_working_days || t.assignment?.working_days || null,
        working_days: t.working_days || t.project_working_days || t.assignment?.working_days || null,
        feedback: t.feedback || null,
        unit_code: props.unitCode,
        unit_id: props.unitId,
      }));
      checkRouteQueryTicket();
    }
  } catch (error) {
    console.error(`Failed to fetch ${props.unitCode} archives:`, error);
  }
};

const searchQuery = ref('');
const serviceFilter = ref('');
const yearFilter = ref('all');
const activeSearchQuery = ref('');
const activeServiceFilter = ref('');
const activeYearFilter = ref('all');
const currentPage = ref(1);
const perPage = ref(10);
const showDetailsModal = ref(false);
const selectedTicket = ref(null);

const checkRouteQueryTicket = () => {
  const targetId = route.query.ticket || route.query.ticketId || route.query.highlight;
  if (!targetId) return;
  const targetStr = String(targetId).toLowerCase().trim().replace(/^#/, '');
  const match = tickets.value.find((t) =>
    String(t.ticketId || '').toLowerCase().trim().replace(/^#/, '') === targetStr ||
    String(t.id || '').toLowerCase().trim().replace(/^#/, '') === targetStr
  );
  if (match) {
    viewDetails(match);
  } else {
    searchQuery.value = String(targetId).replace(/^#/, '').trim();
    applyFilter();
  }
};

watch(() => [route.query.ticket, route.query.ticketId, route.query.highlight, route.query._t], () => {
  checkRouteQueryTicket();
});

onMounted(() => {
  fetchArchives();
});

const availableYears = computed(() => getAvailableYearsFromTickets(tickets.value));

const serviceCategories = computed(() => {
  const set = new Set(props.services);
  tickets.value.forEach((t) => {
    if (t.service && t.service.trim()) set.add(t.service.trim());
  });
  return Array.from(set);
});

const applyFilter = () => {
  activeSearchQuery.value = searchQuery.value.trim().toLowerCase();
  activeServiceFilter.value = serviceFilter.value;
  activeYearFilter.value = yearFilter.value;
  currentPage.value = 1;
};

watch(searchQuery, applyFilter);

const filteredTickets = computed(() =>
  tickets.value.filter((ticket) => {
    let match = true;
    if (activeSearchQuery.value) {
      const q = activeSearchQuery.value;
      match =
        (ticket.ticketId && String(ticket.ticketId).toLowerCase().includes(q)) ||
        (ticket.requestedBy && ticket.requestedBy.toLowerCase().includes(q)) ||
        (ticket.service && ticket.service.toLowerCase().includes(q)) ||
        (ticket.title && ticket.title.toLowerCase().includes(q)) ||
        (ticket.location && ticket.location.toLowerCase().includes(q));
    }
    if (match && activeServiceFilter.value) {
      match = (ticket.service || ticket.service_type || '').trim().toLowerCase() === activeServiceFilter.value.trim().toLowerCase();
    }
    if (match && activeYearFilter.value && activeYearFilter.value !== 'all') {
      match = getTicketYear(ticket) === String(activeYearFilter.value);
    }
    return match;
  })
);

const totalPages = computed(() => Math.ceil(filteredTickets.value.length / perPage.value) || 1);
const paginatedTickets = computed(() => {
  const start = (currentPage.value - 1) * perPage.value;
  return filteredTickets.value.slice(start, start + perPage.value);
});

const displayedPages = computed(() => {
  const current = currentPage.value;
  const total = totalPages.value;
  if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1);
  const pages = [1];
  if (current > 3) pages.push('...');
  for (let i = Math.max(2, current - 1); i <= Math.min(total - 1, current + 1); i++) pages.push(i);
  if (current < total - 2) pages.push('...');
  pages.push(total);
  return pages;
});

const viewDetails = async (ticket) => {
  if (!ticket) return;
  selectedTicket.value = ticket;
  showDetailsModal.value = true;

  if (showBorrowing(ticket) && (!ticket.borrowing || !ticket.borrowing.item_name_requested)) {
    try {
      const res = await fetchTicket(ticket.ticketId || ticket.id);
      const freshTicket = res.data?.data?.ticket || res.data?.data;
      if (freshTicket && selectedTicket.value && String(selectedTicket.value.ticketId || selectedTicket.value.id) === String(ticket.ticketId || ticket.id)) {
        selectedTicket.value = {
          ...selectedTicket.value,
          ...freshTicket,
          borrowing: isBorrowingService(freshTicket) ? (freshTicket.borrowing || null) : null,
        };
      }
    } catch (err) {
      console.warn('Could not refresh archived borrowing ticket details:', err);
    }
  }
};

const closeDetailsModal = () => {
  showDetailsModal.value = false;
  selectedTicket.value = null;
};
</script>

<style scoped>
.animate-fade-in {
  animation: fadeIn 0.4s cubic-bezier(0.16, 1, 0.3, 1) forwards;
}

@keyframes fadeIn {
  from { opacity: 0; transform: translateY(20px); }
  to { opacity: 1; transform: translateY(0); }
}

.custom-scrollbar::-webkit-scrollbar {
  width: 6px;
}
.custom-scrollbar::-webkit-scrollbar-track {
  background: transparent;
}
.custom-scrollbar::-webkit-scrollbar-thumb {
  background: rgba(16, 185, 129, 0.2);
  border-radius: 10px;
}
</style>
