<template>
  <MainLayout>

    <template #header-title>
      <h2 class="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight truncate">
        Completed Tickets
      </h2>
    </template>

    <template #main-content>
      <div class="space-y-5 animate-fade-in relative pb-12">

        <!-- Search, Unit Filters & Refresh -->
        <div data-tour="completed-search-card" class="bg-white p-4 sm:p-5 rounded-2xl border border-slate-300 shadow-sm space-y-3.5">
          <div class="flex flex-col md:flex-row gap-3 items-stretch md:items-center">
            <div class="flex-1 w-full relative">
              <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500 pointer-events-none" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
              <input
                data-tour="completed-search-input"
                v-model="searchQuery"
                type="text"
                aria-label="Search completed tickets"
                placeholder="Search by ID, service, description, or location..."
                class="w-full pl-11 pr-10 py-3 bg-slate-50 border border-slate-300 rounded-xl text-base sm:text-sm font-medium text-slate-900 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all min-h-[44px] shadow-2xs"
              />
              <button
                v-if="searchQuery"
                type="button"
                @click="searchQuery = ''"
                aria-label="Clear search"
                class="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-500 hover:text-slate-800 cursor-pointer"
              >
                <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            <!-- Unit Filter Pills -->
            <div class="flex items-center gap-2 flex-wrap">
              <button
                v-for="u in unitFilters"
                :key="u.value"
                type="button"
                @click="unitFilter = u.value"
                :class="[
                  'min-h-[44px] px-4 py-2 rounded-xl text-xs sm:text-sm font-black border transition-colors cursor-pointer shadow-2xs',
                  unitFilter === u.value
                    ? 'bg-slate-900 text-white border-slate-900'
                    : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
                ]"
              >
                {{ u.label }}
              </button>
            </div>

            <!-- Manual Refresh Button -->
            <button
              type="button"
              @click="handleManualRefresh"
              :disabled="isRefreshing"
              aria-label="Refresh completed tickets"
              title="Refresh completed tickets"
              class="min-h-[44px] min-w-[44px] p-2.5 rounded-xl border border-slate-300 hover:bg-slate-50 text-slate-600 hover:text-slate-900 transition-colors flex items-center justify-center disabled:opacity-50 shrink-0 cursor-pointer shadow-2xs"
            >
              <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" :class="{ 'animate-spin text-emerald-600': isRefreshing }" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
              </svg>
            </button>
          </div>
        </div>

        <!-- Error Banner -->
        <div
          v-if="loadError"
          role="alert"
          class="p-4 bg-rose-50 border border-rose-200 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-3"
        >
          <p class="text-sm font-semibold text-rose-900">{{ loadError }}</p>
          <button
            type="button"
            @click="loadCompletedTickets"
            class="min-h-[40px] px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-black uppercase tracking-wider shrink-0 cursor-pointer"
          >
            Retry
          </button>
        </div>

        <!-- Tickets List Container -->
        <div data-tour="completed-table-card" class="rounded-2xl sm:rounded-3xl bg-white border border-slate-300 p-4 sm:p-6 md:p-7 overflow-hidden shadow-sm">

          <!-- Initial Loading Skeleton -->
          <div v-if="isInitialLoading" class="space-y-3" aria-busy="true" aria-label="Loading completed tickets">
            <div v-for="n in 4" :key="n" class="p-5 bg-slate-50 border border-slate-200 rounded-2xl animate-pulse flex items-center justify-between gap-4">
              <div class="space-y-2 flex-1">
                <div class="h-4 w-32 bg-slate-200 rounded"></div>
                <div class="h-4 w-64 max-w-full bg-slate-200 rounded"></div>
              </div>
              <div class="h-7 w-24 bg-slate-200 rounded-full"></div>
            </div>
          </div>

          <template v-else>
            <!-- Desktop Table -->
            <div class="hidden md:block overflow-x-auto">
              <table class="w-full text-left border-separate border-spacing-y-3 min-w-[700px]">
                <thead>
                  <tr>
                    <th class="pb-3 text-xs font-black text-slate-600 uppercase tracking-wider px-5">Ticket ID</th>
                    <th class="pb-3 text-xs font-black text-slate-600 uppercase tracking-wider px-4">Service</th>
                    <th class="pb-3 text-xs font-black text-slate-600 uppercase tracking-wider px-4">Status</th>
                    <th class="pb-3 text-xs font-black text-slate-600 uppercase tracking-wider px-4">Finalized Date</th>
                    <th class="pb-3 text-xs font-black text-slate-600 uppercase tracking-wider px-5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="ticket in tickets" :key="ticket.id" data-tour="completed-ticket-row" class="group transition-all duration-150">
                    <td class="py-4 px-5 bg-slate-50/70 border-y border-l border-slate-300 rounded-l-2xl group-hover:bg-white group-hover:border-emerald-500 transition-all">
                      <div class="flex items-center gap-2">
                        <span class="text-sm font-black text-slate-900 font-mono">#{{ ticket.ticketId }}</span>
                        <span class="px-2 py-0.5 rounded-md bg-white border border-slate-300 text-[11px] font-black text-slate-700 uppercase">
                          {{ ticket.unit }}
                        </span>
                      </div>
                    </td>
                    <td class="py-4 px-4 bg-slate-50/70 border-y border-slate-300 group-hover:bg-white group-hover:border-emerald-500 transition-all">
                      <div class="truncate max-w-xs text-sm font-bold text-slate-900" :title="ticket.service_type || ticket.service || ticket.title">
                        {{ ticket.service_type || ticket.service || ticket.title }}
                      </div>
                      <div v-if="ticket.is_recategorized" class="text-[11px] font-bold text-sky-700 mt-0.5">
                        Adjusted by Admin
                      </div>
                    </td>
                    <td class="py-4 px-4 bg-slate-50/70 border-y border-slate-300 group-hover:bg-white group-hover:border-emerald-500 transition-all">
                      <span :class="['px-3 py-1 rounded-full text-xs font-black uppercase tracking-wider border whitespace-nowrap', getOutcomeBadgeClass(ticket)]">
                        {{ ticket.statusLabel }}
                      </span>
                    </td>
                    <td class="py-4 px-4 bg-slate-50/70 border-y border-slate-300 group-hover:bg-white group-hover:border-emerald-500 transition-all">
                      <span class="text-sm font-bold text-slate-700">{{ ticket.date }}</span>
                    </td>
                    <td class="py-4 px-5 bg-slate-50/70 border-y border-r border-slate-300 rounded-r-2xl group-hover:bg-white group-hover:border-emerald-500 transition-all text-right">
                      <div class="inline-flex items-center justify-end gap-2">
                        <button
                          data-tour="completed-btn-track"
                          type="button"
                          @click="openTicketModal(ticket, 'timeline')"
                          class="px-3.5 py-2 bg-white hover:bg-emerald-50 text-slate-700 hover:text-emerald-800 font-bold rounded-xl border border-slate-300 hover:border-emerald-300 transition-all text-xs active:scale-95 inline-flex items-center gap-1.5 cursor-pointer shadow-2xs min-h-[38px]"
                        >
                          <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
                          </svg>
                          Track Progress
                        </button>
                        <button
                          data-tour="completed-btn-details"
                          type="button"
                          @click="openTicketModal(ticket, 'details')"
                          class="px-3.5 py-2 bg-white border border-slate-300 text-slate-700 hover:text-emerald-800 hover:bg-emerald-50 hover:border-emerald-300 text-xs font-bold rounded-xl transition-all shadow-2xs active:scale-95 inline-flex items-center gap-1.5 cursor-pointer min-h-[38px]"
                        >
                          <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                          </svg>
                          View Details
                        </button>
                      </div>
                    </td>
                  </tr>
                  <tr v-if="tickets.length === 0">
                    <td colspan="5" class="p-12 text-center bg-slate-50 border border-slate-200 rounded-2xl">
                      <div class="w-14 h-14 bg-white border border-slate-200 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-2xs">
                        <svg xmlns="http://www.w3.org/2000/svg" class="h-7 w-7 text-slate-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
                          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4" />
                        </svg>
                      </div>
                      <h3 class="text-lg font-black text-slate-900 mb-1">No Completed Tickets</h3>
                      <p class="text-sm text-slate-600 font-medium">
                        {{ searchQuery || unitFilter !== 'ALL' ? 'Try clearing your search or unit filter.' : "You don't have any completed or archived tickets yet." }}
                      </p>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>

            <!-- Mobile Card List -->
            <div class="block md:hidden space-y-3.5">
              <div
                v-for="ticket in tickets"
                :key="'m-' + ticket.id"
                class="p-4 sm:p-5 rounded-2xl bg-slate-50/80 border border-slate-300 hover:border-emerald-500 hover:bg-white transition-all shadow-sm space-y-3"
              >
                <div class="flex items-center justify-between gap-2 flex-wrap">
                  <div class="flex items-center gap-1.5">
                    <span class="px-2.5 py-0.5 rounded-md bg-slate-200 border border-slate-300 text-slate-900 text-xs font-black uppercase tracking-wider">
                      {{ ticket.unit }}
                    </span>
                    <span class="text-sm font-mono font-black text-slate-900">#{{ ticket.ticketId }}</span>
                  </div>
                  <div class="flex items-center gap-1.5 flex-wrap">
                    <span v-if="ticket.is_recategorized" class="px-2 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-sky-50 text-sky-800 border border-sky-200">
                      Adjusted
                    </span>
                    <span :class="['px-3 py-1 rounded-full text-xs font-black uppercase tracking-wider border whitespace-nowrap', getOutcomeBadgeClass(ticket)]">
                      {{ ticket.statusLabel }}
                    </span>
                  </div>
                </div>

                <div>
                  <h4 class="text-base font-black text-slate-900 leading-snug">
                    {{ ticket.service_type || ticket.service || ticket.title }}
                  </h4>
                  <p v-if="ticket.description && ticket.description !== (ticket.service_type || ticket.service)" class="text-sm text-slate-600 line-clamp-2 mt-1.5 leading-relaxed font-medium">
                    {{ ticket.description }}
                  </p>
                </div>

                <div class="flex items-center gap-1.5 text-xs sm:text-sm text-slate-600 font-semibold pt-2 border-t border-slate-200/80">
                  <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4 text-slate-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2-2v12a2 2 0 002 2z" />
                  </svg>
                  <span>{{ getDateFieldLabel(ticket) }}: {{ ticket.date }}</span>
                </div>

                <div class="grid grid-cols-2 gap-2.5 pt-1">
                  <button
                    type="button"
                    @click="openTicketModal(ticket, 'timeline')"
                    class="w-full py-2.5 px-3 bg-white hover:bg-emerald-50 text-emerald-800 font-black rounded-xl border border-emerald-200 hover:border-emerald-300 transition-all text-xs sm:text-sm active:scale-95 flex items-center justify-center gap-1.5 cursor-pointer shadow-2xs min-h-[44px] touch-manipulation"
                  >
                    <span>Track</span>
                  </button>
                  <button
                    type="button"
                    @click="openTicketModal(ticket, 'details')"
                    class="w-full py-2.5 px-3 bg-white hover:bg-slate-100 text-slate-700 font-black rounded-xl border border-slate-300 hover:border-slate-400 transition-all text-xs sm:text-sm active:scale-95 flex items-center justify-center gap-1.5 cursor-pointer shadow-2xs min-h-[44px] touch-manipulation"
                  >
                    <span>Details</span>
                  </button>
                </div>
              </div>

              <div v-if="tickets.length === 0" class="p-8 text-center bg-slate-50 border border-slate-200 rounded-2xl">
                <h4 class="text-base font-black text-slate-900 mb-1">No Completed Tickets</h4>
                <p class="text-xs text-slate-600 font-medium">
                  {{ searchQuery || unitFilter !== 'ALL' ? 'Try clearing your search or unit filter.' : "You don't have any completed or archived tickets yet." }}
                </p>
              </div>
            </div>

            <!-- Server-Side Pagination Toolbar (fixed to use serverTotal) -->
            <div v-if="serverTotal > 0" class="mt-6 pt-5 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-4">
              <div class="flex items-center gap-3 text-xs text-slate-600 flex-wrap">
                <label for="completed-per-page">Rows per page:</label>
                <select
                  id="completed-per-page"
                  v-model.number="perPage"
                  class="px-2.5 py-1.5 rounded-lg border border-slate-300 bg-slate-50 text-slate-800 text-xs font-bold focus:outline-none focus:border-emerald-500 cursor-pointer min-h-[36px]"
                >
                  <option :value="5">5</option>
                  <option :value="10">10</option>
                  <option :value="15">15</option>
                  <option :value="25">25</option>
                  <option :value="50">50</option>
                </select>
                <span>
                  Showing <strong class="text-slate-900">{{ pageStart }}</strong> to
                  <strong class="text-slate-900">{{ pageEnd }}</strong> of
                  <strong class="text-slate-900">{{ serverTotal }}</strong> tickets
                </span>
              </div>

              <div class="flex items-center gap-1.5">
                <button
                  type="button"
                  @click="currentPage = 1"
                  :disabled="currentPage === 1"
                  class="p-2 min-w-[36px] min-h-[36px] rounded-xl border border-slate-300 text-slate-600 hover:bg-slate-100 disabled:opacity-40 disabled:cursor-not-allowed transition-all text-xs font-bold cursor-pointer"
                  title="First page"
                >
                  «
                </button>
                <button
                  type="button"
                  @click="currentPage--"
                  :disabled="currentPage === 1"
                  class="px-3 py-2 min-h-[36px] rounded-xl border border-slate-300 text-slate-700 hover:bg-slate-100 disabled:opacity-40 disabled:cursor-not-allowed transition-all text-xs font-bold flex items-center gap-1 cursor-pointer"
                >
                  ‹ Prev
                </button>

                <template v-for="(page, idx) in displayedPages" :key="idx">
                  <span v-if="page === '...'" class="px-2 text-slate-500 font-bold text-xs">...</span>
                  <button
                    v-else
                    type="button"
                    @click="currentPage = page"
                    :class="[
                      'w-9 h-9 rounded-xl text-xs font-black transition-all cursor-pointer',
                      currentPage === page
                        ? 'bg-emerald-600 text-white shadow-xs'
                        : 'border border-slate-300 text-slate-700 hover:bg-slate-100'
                    ]"
                  >
                    {{ page }}
                  </button>
                </template>

                <button
                  type="button"
                  @click="currentPage++"
                  :disabled="currentPage === totalPages"
                  class="px-3 py-2 min-h-[36px] rounded-xl border border-slate-300 text-slate-700 hover:bg-slate-100 disabled:opacity-40 disabled:cursor-not-allowed transition-all text-xs font-bold flex items-center gap-1 cursor-pointer"
                >
                  Next ›
                </button>
                <button
                  type="button"
                  @click="currentPage = totalPages"
                  :disabled="currentPage === totalPages"
                  class="p-2 min-w-[36px] min-h-[36px] rounded-xl border border-slate-300 text-slate-600 hover:bg-slate-100 disabled:opacity-40 disabled:cursor-not-allowed transition-all text-xs font-bold cursor-pointer"
                  title="Last page"
                >
                  »
                </button>
              </div>
            </div>
          </template>
        </div>
      </div>
    </template>

    <template #modal-overlay>
      <!-- Unified Tabbed Archive Ticket Modal (Details | Progress Timeline) -->
      <Teleport to="body">
        <div
          v-if="activeModalTicket"
          role="dialog"
          aria-modal="true"
          aria-labelledby="archive-modal-title"
          class="fixed inset-0 z-[9990] flex items-center justify-center p-3 sm:p-6 bg-slate-950/75 animate-fade-in pointer-events-auto overflow-y-auto"
          @click.self="closeTicketModal"
        >
          <div class="bg-white rounded-3xl w-full max-w-2xl shadow-2xl flex flex-col max-h-[calc(100dvh-2rem)] sm:max-h-[88vh] overflow-hidden pointer-events-auto my-auto" @click.stop>

            <!-- Modal Header -->
            <div class="px-5 sm:px-7 pt-5 sm:pt-6 pb-4 border-b border-slate-200 shrink-0 space-y-4">
              <div class="flex items-start justify-between gap-3">
                <div class="min-w-0">
                  <div class="flex items-center gap-2 flex-wrap mb-1">
                    <span class="px-2 py-0.5 rounded-md font-mono font-black text-xs text-slate-800 bg-slate-100 border border-slate-300">
                      #{{ activeModalTicket.ticketId }}
                    </span>
                    <span class="px-2 py-0.5 rounded-md text-xs font-black uppercase bg-slate-100 text-slate-700 border border-slate-200">
                      {{ activeModalTicket.unit }}
                    </span>
                    <span :class="['px-2.5 py-0.5 rounded-full text-[11px] font-black uppercase tracking-wide border', getOutcomeBadgeClass(activeModalTicket)]">
                      {{ activeModalTicket.statusLabel }}
                    </span>
                  </div>
                  <h3 id="archive-modal-title" class="text-lg sm:text-xl font-black text-slate-900 leading-tight">
                    {{ activeModalTicket.service_type || activeModalTicket.service || activeModalTicket.title }}
                  </h3>
                </div>
                <button
                  type="button"
                  @click="closeTicketModal"
                  aria-label="Close ticket modal"
                  class="w-11 h-11 min-w-[44px] min-h-[44px] flex items-center justify-center text-slate-500 hover:text-slate-900 bg-slate-100 hover:bg-slate-200 rounded-xl transition-colors cursor-pointer shrink-0"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>

              <!-- Tabs -->
              <div class="flex items-center gap-2" role="tablist">
                <button
                  type="button"
                  role="tab"
                  :aria-selected="activeModalTab === 'details'"
                  @click="activeModalTab = 'details'"
                  :class="[
                    'min-h-[40px] px-4 py-2 rounded-xl text-xs font-black uppercase tracking-wider transition-colors cursor-pointer',
                    activeModalTab === 'details'
                      ? 'bg-slate-900 text-white shadow-2xs'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  ]"
                >
                  Details
                </button>
                <button
                  type="button"
                  role="tab"
                  :aria-selected="activeModalTab === 'timeline'"
                  @click="activeModalTab = 'timeline'"
                  :class="[
                    'min-h-[40px] px-4 py-2 rounded-xl text-xs font-black uppercase tracking-wider transition-colors cursor-pointer',
                    activeModalTab === 'timeline'
                      ? 'bg-slate-900 text-white shadow-2xs'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  ]"
                >
                  Progress Timeline
                </button>
              </div>
            </div>

            <!-- Modal Body -->
            <div class="flex-1 overflow-y-auto custom-scrollbar p-5 sm:p-7 space-y-6">

              <!-- ===== DETAILS TAB ===== -->
              <template v-if="activeModalTab === 'details'">
                <div :class="['flex items-center justify-between p-4 rounded-xl border gap-4 flex-wrap', getOutcomePanelClass(activeModalTicket)]">
                  <div>
                    <p class="text-[11px] font-bold uppercase tracking-wider opacity-80">Outcome Status</p>
                    <p class="text-lg font-black">{{ activeModalTicket.statusLabel }}</p>
                  </div>
                  <div class="flex items-center gap-5 text-right flex-wrap">
                    <div>
                      <p class="text-[11px] font-bold uppercase tracking-wider opacity-80">Submitted</p>
                      <p class="text-sm font-bold">{{ activeModalTicket.submittedDate }}</p>
                    </div>
                    <div>
                      <p class="text-[11px] font-bold uppercase tracking-wider opacity-80">{{ getDateFieldLabel(activeModalTicket) }}</p>
                      <p class="text-sm font-bold">{{ activeModalTicket.date }}</p>
                    </div>
                  </div>
                </div>

                <div class="grid grid-cols-1 sm:grid-cols-2 gap-5 bg-slate-50 p-5 rounded-2xl border border-slate-200">
                  <div>
                    <p class="text-xs font-bold text-slate-600 uppercase tracking-wider mb-1">Ticket ID</p>
                    <p class="text-base font-black text-slate-900 font-mono">#{{ activeModalTicket.ticketId }}</p>
                  </div>
                  <div>
                    <p class="text-xs font-bold text-slate-600 uppercase tracking-wider mb-1">{{ isIncidentTicket(activeModalTicket) ? 'Reported By' : 'Requested By' }}</p>
                    <p class="text-base font-black text-slate-900">{{ activeModalTicket.requestedBy }}</p>
                  </div>
                  <div>
                    <p class="text-xs font-bold text-slate-600 uppercase tracking-wider mb-1">Contact Number</p>
                    <a
                      v-if="activeModalTicket.contact_number && activeModalTicket.contact_number !== 'N/A'"
                      :href="`tel:${activeModalTicket.contact_number}`"
                      class="inline-flex items-center gap-2 mt-0.5 px-3 py-1 rounded-xl bg-emerald-50 border border-emerald-200 hover:bg-emerald-100 transition-colors w-fit"
                    >
                      <span class="text-sm font-black font-mono text-emerald-800">{{ activeModalTicket.contact_number }}</span>
                    </a>
                    <p v-else class="text-sm font-semibold text-slate-500 mt-1">No contact on file</p>
                  </div>
                  <div>
                    <p class="text-xs font-bold text-slate-600 uppercase tracking-wider mb-1">Unit Assigned</p>
                    <p class="text-base font-black text-slate-900">{{ activeModalTicket.unit }}</p>
                  </div>
                  <div v-if="!isIncidentTicket(activeModalTicket) && !isBorrowingService(activeModalTicket) && activeModalTicket.workingDays">
                    <p class="text-xs font-bold text-slate-600 uppercase tracking-wider mb-1">Target Duration</p>
                    <div class="flex items-center gap-1.5 flex-wrap">
                      <p class="text-base font-black text-emerald-800">{{ activeModalTicket.workingDays }} Working Day(s)</p>
                      <span v-if="activeModalTicket.extension_days > 0" class="px-2 py-0.5 rounded-full text-xs font-bold bg-amber-100 text-amber-900 border border-amber-200">
                        +{{ activeModalTicket.extension_days }}d Ext
                      </span>
                    </div>
                  </div>
                  <div v-if="!isIncidentTicket(activeModalTicket) && !isBorrowingService(activeModalTicket) && (activeModalTicket.effective_target_date || activeModalTicket.target_completion_date)">
                    <p class="text-xs font-bold text-slate-600 uppercase tracking-wider mb-1">Target Completion Date</p>
                    <p class="text-base font-black text-slate-900">{{ formatDate(activeModalTicket.effective_target_date || activeModalTicket.target_completion_date) }}</p>
                  </div>

                  <!-- Borrowing Details Summary -->
                  <template v-if="isBorrowingService(activeModalTicket)">
                    <div v-if="activeModalTicket.borrowing?.item_name_requested || activeModalTicket.item_name_requested">
                      <p class="text-xs font-bold text-slate-600 uppercase tracking-wider mb-1">Item(s) Borrowed</p>
                      <p class="text-base font-black text-slate-900">{{ activeModalTicket.borrowing?.item_name_requested || activeModalTicket.item_name_requested }}</p>
                    </div>
                    <div v-if="activeModalTicket.borrowing?.assigned_quantity || activeModalTicket.borrowing?.quantity_needed || activeModalTicket.quantity_needed">
                      <p class="text-xs font-bold text-slate-600 uppercase tracking-wider mb-1">Quantity</p>
                      <p class="text-base font-black text-slate-900">{{ activeModalTicket.borrowing?.assigned_quantity || activeModalTicket.borrowing?.quantity_needed || activeModalTicket.quantity_needed || 1 }} unit(s)</p>
                    </div>
                    <div v-if="activeModalTicket.borrowing?.date_needed || activeModalTicket.date_needed">
                      <p class="text-xs font-bold text-slate-600 uppercase tracking-wider mb-1">Date Needed / Pickup</p>
                      <p class="text-base font-black text-slate-900">{{ formatDate(activeModalTicket.borrowing?.date_needed || activeModalTicket.date_needed) }}</p>
                    </div>
                    <div v-if="activeModalTicket.borrowing?.returned_at || activeModalTicket.returned_at || activeModalTicket.borrowing?.expected_return_date || activeModalTicket.expected_return_date">
                      <p class="text-xs font-bold text-slate-600 uppercase tracking-wider mb-1">Return Date</p>
                      <p class="text-base font-black text-slate-900">{{ formatDate(activeModalTicket.borrowing?.returned_at || activeModalTicket.returned_at || activeModalTicket.borrowing?.expected_return_date || activeModalTicket.expected_return_date) }}</p>
                    </div>
                    <div v-if="activeModalTicket.borrowing?.return_condition" class="sm:col-span-2">
                      <p class="text-xs font-bold text-slate-600 uppercase tracking-wider mb-1">Return Inspection Condition</p>
                      <span class="inline-block px-3 py-1 bg-emerald-50 text-emerald-800 border border-emerald-200 text-xs font-bold rounded-lg uppercase">
                        {{ activeModalTicket.borrowing.return_condition }}
                      </span>
                    </div>
                  </template>

                  <!-- Incident Particulars -->
                  <template v-if="isIncidentTicket(activeModalTicket)">
                    <div>
                      <p class="text-xs font-bold text-slate-600 uppercase tracking-wider mb-1">Incident Type</p>
                      <p class="text-base font-black text-slate-900">{{ activeModalTicket.incident_type || activeModalTicket.title || 'Security Incident' }}</p>
                    </div>
                    <div v-if="activeModalTicket.who">
                      <p class="text-xs font-bold text-slate-600 uppercase tracking-wider mb-1">Person(s) Involved</p>
                      <p class="text-base font-black text-slate-900">{{ activeModalTicket.who }}</p>
                    </div>
                    <div v-if="activeModalTicket.when">
                      <p class="text-xs font-bold text-slate-600 uppercase tracking-wider mb-1">When</p>
                      <p class="text-base font-black text-slate-900">{{ activeModalTicket.when }}</p>
                    </div>
                    <div v-if="activeModalTicket.where">
                      <p class="text-xs font-bold text-slate-600 uppercase tracking-wider mb-1">Where</p>
                      <p class="text-base font-black text-slate-900">{{ activeModalTicket.where }}</p>
                    </div>
                  </template>

                  <!-- Description -->
                  <div v-if="activeModalTicket.description" class="sm:col-span-2">
                    <p class="text-xs font-bold text-slate-600 uppercase tracking-wider mb-2">{{ isIncidentTicket(activeModalTicket) ? 'Narrative Statement (How)' : (isBorrowingService(activeModalTicket) ? 'Purpose of Use Details' : 'Job Particulars / Description') }}</p>
                    <div class="p-4 bg-white border border-slate-200 rounded-xl shadow-2xs">
                      <p class="text-sm sm:text-base font-medium text-slate-900 leading-relaxed whitespace-pre-line">{{ activeModalTicket.description }}</p>
                    </div>
                  </div>

                  <!-- Recategorization Notice -->
                  <div v-if="activeModalTicket.is_recategorized" class="sm:col-span-2">
                    <p class="text-xs font-bold text-sky-800 uppercase tracking-wider mb-2">Nature of Work Adjusted by Administration</p>
                    <div class="p-4 bg-sky-50 border border-sky-200 rounded-xl">
                      <p class="text-xs font-medium text-sky-950 leading-relaxed">
                        Adjusted from <strong class="line-through text-slate-600">{{ activeModalTicket.original_service_type || 'previous service' }}</strong> to <strong class="text-sky-900">{{ activeModalTicket.service_type || activeModalTicket.service }}</strong>.
                      </p>
                      <p v-if="activeModalTicket.recategorization_reason" class="text-xs text-sky-900 font-medium italic mt-1">
                        Admin Note: "{{ activeModalTicket.recategorization_reason }}"
                      </p>
                    </div>
                  </div>

                  <!-- Official Notation -->
                  <div v-if="activeModalTicket.notation || activeModalTicket.hasNotation" class="sm:col-span-2">
                    <p class="text-xs font-bold text-indigo-800 uppercase tracking-wider mb-2">
                      {{ activeModalTicket.unit ? `${activeModalTicket.unit} Staff Notation / Update` : 'Official Ticket Notation / Update' }}
                    </p>
                    <div class="p-4 bg-indigo-50/80 border border-indigo-200 rounded-xl">
                      <p class="text-sm text-slate-800 font-medium italic leading-relaxed whitespace-pre-line">
                        "{{ activeModalTicket.notation }}"
                      </p>
                    </div>
                  </div>

                  <!-- Decline / Cancellation Reason -->
                  <div v-if="activeModalTicket.declineReason" class="sm:col-span-2">
                    <p class="text-xs font-bold uppercase tracking-wider mb-2" :class="isCancelledTicket(activeModalTicket) ? 'text-slate-700' : 'text-rose-700'">
                      {{ isCancelledTicket(activeModalTicket) ? 'Reason for Cancellation' : 'Reason for Decline' }}
                    </p>
                    <div :class="['p-4 border-l-4 rounded-r-xl', isCancelledTicket(activeModalTicket) ? 'bg-slate-100 border-slate-500 text-slate-800' : 'bg-rose-50 border-rose-500 text-rose-900']">
                      <p class="text-sm font-semibold leading-relaxed">{{ activeModalTicket.declineReason }}</p>
                    </div>
                  </div>

                  <!-- Feedback / Rating -->
                  <div v-if="activeModalTicket.feedback" class="sm:col-span-2">
                    <p class="text-xs font-bold text-slate-600 uppercase tracking-wider mb-2">Your Service Feedback</p>
                    <div class="p-4 bg-white border border-slate-200 rounded-xl space-y-3">
                      <div class="grid grid-cols-3 gap-3">
                        <div class="flex flex-col items-center p-3 bg-slate-50 rounded-lg">
                          <span class="text-lg font-black text-slate-900">{{ activeModalTicket.feedback.quality_rating }} <span class="text-xs text-slate-500">/ 5</span></span>
                          <span class="text-[11px] font-bold text-slate-600 uppercase mt-0.5">Quality</span>
                        </div>
                        <div class="flex flex-col items-center p-3 bg-slate-50 rounded-lg">
                          <span class="text-lg font-black text-slate-900">{{ activeModalTicket.feedback.efficiency_rating }} <span class="text-xs text-slate-500">/ 5</span></span>
                          <span class="text-[11px] font-bold text-slate-600 uppercase mt-0.5">Efficiency</span>
                        </div>
                        <div class="flex flex-col items-center p-3 bg-slate-50 rounded-lg">
                          <span class="text-lg font-black text-slate-900">{{ activeModalTicket.feedback.timeliness_rating }} <span class="text-xs text-slate-500">/ 5</span></span>
                          <span class="text-[11px] font-bold text-slate-600 uppercase mt-0.5">Timeliness</span>
                        </div>
                      </div>
                      <div v-if="activeModalTicket.feedback.remarks" class="pt-3 border-t border-slate-100">
                        <p class="text-[11px] font-bold text-slate-600 uppercase tracking-wider mb-1">Your Remarks</p>
                        <p class="text-sm font-medium text-slate-700 italic">"{{ activeModalTicket.feedback.remarks }}"</p>
                      </div>
                    </div>
                  </div>

                  <!-- Submitted Attachments -->
                  <div v-if="userAttachments.length > 0" class="sm:col-span-2">
                    <p class="text-xs font-bold text-slate-600 uppercase tracking-wider mb-2">Submitted Attachments</p>
                    <div class="flex flex-col gap-2">
                      <div v-for="att in userAttachments" :key="att.id" class="flex items-center justify-between p-3 bg-white border border-slate-200 rounded-xl hover:border-emerald-500 transition-colors gap-2">
                        <div class="flex items-center gap-3 min-w-0 flex-1 cursor-pointer" @click.prevent="downloadAttachment(att)">
                          <div class="w-8 h-8 rounded-lg flex items-center justify-center shrink-0 bg-emerald-50 text-emerald-700">
                            <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
                              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
                            </svg>
                          </div>
                          <div class="flex flex-col overflow-hidden min-w-0 flex-1">
                            <span class="text-xs font-bold text-slate-800 truncate">{{ att.file_name || 'Attachment' }}</span>
                            <span class="text-[11px] font-medium text-slate-600">
                              {{ att.file_size_bytes ? (att.file_size_bytes / 1024).toFixed(1) + ' KB' : 'File' }}
                              <span class="mx-1">•</span>
                              <span>{{ isDocxFile(att.file_name, att.file_type) ? 'DOCX (Auto-download)' : isPdfFile(att.file_name, att.file_type) ? 'PDF Document' : 'Attachment' }}</span>
                            </span>
                          </div>
                        </div>
                        <div class="flex items-center gap-1.5 shrink-0">
                          <button
                            v-if="isPdfFile(att.file_name, att.file_type)"
                            type="button"
                            @click="downloadAttachment(att)"
                            class="px-2.5 py-1.5 text-xs font-bold text-emerald-800 bg-emerald-50 hover:bg-emerald-100 rounded-lg cursor-pointer"
                          >
                            Preview
                          </button>
                          <button
                            type="button"
                            @click="downloadAttachmentDirectly(att)"
                            class="px-2.5 py-1.5 text-xs font-bold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg cursor-pointer"
                          >
                            Download
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                <div class="p-4 bg-slate-100 rounded-xl border border-slate-200 flex items-center gap-3 text-slate-700">
                  <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 shrink-0 text-slate-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  <p class="text-xs font-semibold">This ticket is archived and viewable in read-only mode for your records.</p>
                </div>
              </template>

              <!-- ===== TIMELINE TAB ===== -->
              <template v-else>
                <div v-if="!isIncidentTicket(activeModalTicket) && activeModalTicket.is_extended && activeModalTicket.extension_days > 0" class="p-4 bg-amber-50 border border-amber-200 rounded-2xl flex items-start gap-3">
                  <div class="p-2 bg-amber-100 rounded-xl text-amber-800 shrink-0 mt-0.5">
                    <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                  </div>
                  <div class="flex-1 min-w-0 text-xs">
                    <p class="font-black text-amber-900 uppercase tracking-wider mb-1">Timeline Extension Notice (+{{ activeModalTicket.extension_days }} Working Day(s))</p>
                    <p class="text-amber-950 font-semibold leading-relaxed">
                      Target completion adjusted to <strong>{{ formatDate(activeModalTicket.effective_target_date || activeModalTicket.target_completion_date) }}</strong> (total duration: {{ activeModalTicket.workingDays }} working days).
                    </p>
                    <p v-if="activeModalTicket.extension_reason" class="text-amber-900 font-medium mt-1 italic">Reason: "{{ activeModalTicket.extension_reason }}"</p>
                  </div>
                </div>

                <div>
                  <p class="text-xs font-black text-slate-600 uppercase tracking-widest mb-4">
                    {{ isIncidentTicket(activeModalTicket) ? 'Report Progress' : 'Request Progress' }}
                  </p>
                  <div class="relative space-y-5">
                    <div class="absolute top-4 bottom-4 left-4 -translate-x-1/2 w-0.5 bg-slate-200 pointer-events-none"></div>

                    <div v-for="(step, index) in getSteps(activeModalTicket)" :key="index" class="relative flex items-start gap-4">
                      <div
                        class="relative z-10 shrink-0 w-8 h-8 rounded-full flex items-center justify-center ring-4 ring-white text-xs font-black shadow-sm"
                        :class="getTimelineDotClass(activeModalTicket, index, getSteps(activeModalTicket).length)"
                      >
                        <svg v-if="isCancelledTicket(activeModalTicket) && index === getSteps(activeModalTicket).length - 1" xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
                          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M6 18L18 6M6 6l12 12" />
                        </svg>
                        <svg v-else-if="isDeclinedTicket(activeModalTicket) && index === getSteps(activeModalTicket).length - 1" xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
                          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M6 18L18 6M6 6l12 12" />
                        </svg>
                        <svg v-else xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
                          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="3" d="M5 13l4 4L19 7" />
                        </svg>
                      </div>

                      <div class="flex-1 min-w-0 pt-0.5 pb-1">
                        <div class="flex items-center gap-2 flex-wrap">
                          <h4 class="font-bold text-sm leading-tight text-slate-900">{{ step.label }}</h4>
                          <span
                            v-if="index === getSteps(activeModalTicket).length - 1"
                            :class="['px-2 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider', getOutcomeBadgeClass(activeModalTicket)]"
                          >
                            {{ isCancelledTicket(activeModalTicket) ? 'Cancelled' : (isDeclinedTicket(activeModalTicket) ? 'Declined' : 'Completed') }}
                          </span>
                        </div>
                        <p
                          v-if="step.description"
                          class="text-xs font-medium leading-relaxed mt-1"
                          :class="(isDeclinedTicket(activeModalTicket) && index === getSteps(activeModalTicket).length - 1) ? 'text-rose-700 font-semibold' : 'text-slate-600'"
                        >
                          {{ step.description }}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>

                <div class="bg-slate-50 border border-slate-200 rounded-2xl p-6 flex flex-col items-center text-center">
                  <h4 class="font-black text-slate-900 text-sm mb-1">
                    {{ isCancelledTicket(activeModalTicket) ? 'Ticket Cancelled & Archived' : (isDeclinedTicket(activeModalTicket) ? 'Ticket Declined & Archived' : 'Ticket Finalized & Archived') }}
                  </h4>
                  <p class="text-xs text-slate-600 leading-relaxed">
                    {{ isCancelledTicket(activeModalTicket) ? 'This service request was cancelled and archived for record-keeping.' : (isDeclinedTicket(activeModalTicket) ? 'This service request was declined and moved to archives.' : 'Thank you for using GSO E-Ticketing. This service request has been completed and archived.') }}
                  </p>
                </div>
              </template>

            </div>
          </div>
        </div>
      </Teleport>

      <!-- Document & Attachment Viewer Modal -->
      <DocumentViewerModal
        v-model:isOpen="viewerModal.isOpen"
        :title="viewerModal.title"
        :fileName="viewerModal.fileName"
        :fileBlob="viewerModal.fileBlob"
      />
    </template>
  </MainLayout>
</template>

<script setup>
import { ref, shallowRef, reactive, computed, onMounted, onUnmounted, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import MainLayout from '@/layouts/DashboardPageShell.vue';
import DocumentViewerModal from '@/components/DocumentViewerModal.vue';
import { parseDateLocal } from '@/utils/workCalendar';
import { isDocxFile, isPdfFile, handleAttachmentClick, downloadAttachmentDirectly } from '@/utils/attachmentHelper';
import { useAuthStore } from '@/stores/auth';
import { fetchCompletedTickets } from '@/api/tickets';
import {
  isBorrowingService,
  BORROWING_STEPS,
  getBorrowingStepDescription,
  getBorrowingStatusLabel,
} from '@/utils/borrowing';

const formatDate = (dateStr) => {
  if (!dateStr) return 'N/A';
  const parsed = parseDateLocal(dateStr);
  if (!parsed || isNaN(parsed.getTime())) return dateStr;
  return parsed.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
};

const isIncidentTicket = (t) => {
  if (!t) return false;
  return Boolean(
    t.service === 'Incident Report' ||
    t.service_type === 'Incident Report' ||
    t.title === 'Incident Report' ||
    t.unit === 'SSU' ||
    t.unit_code === 'SSU' ||
    Number(t.unit_id) === 3
  );
};

const isCancelledTicket = (t) => {
  if (!t) return false;
  return t.status === 'cancelled' || String(t.statusLabel || '').toLowerCase().includes('cancel');
};

const isDeclinedTicket = (t) => {
  if (!t) return false;
  return t.status === 'declined' || t.status === 'rejected';
};

const getOutcomeBadgeClass = (t) => {
  if (isDeclinedTicket(t)) return 'bg-rose-50 text-rose-700 border-rose-200';
  if (isCancelledTicket(t)) return 'bg-slate-100 text-slate-700 border-slate-300';
  return 'bg-emerald-50 text-emerald-700 border-emerald-200';
};

const getOutcomePanelClass = (t) => {
  if (isDeclinedTicket(t)) return 'bg-rose-50 border-rose-200 text-rose-900';
  if (isCancelledTicket(t)) return 'bg-slate-100 border-slate-300 text-slate-800';
  return 'bg-emerald-50 border-emerald-200 text-emerald-900';
};

const getDateFieldLabel = (t) => {
  if (isCancelledTicket(t)) return 'Cancelled Date';
  if (isDeclinedTicket(t)) return 'Declined Date';
  return 'Completed Date';
};

const getTimelineDotClass = (ticket, index, total) => {
  const isLast = index === total - 1;
  if (isLast && isCancelledTicket(ticket)) return 'bg-slate-500 text-white';
  if (isLast && isDeclinedTicket(ticket)) return 'bg-rose-500 text-white';
  return 'bg-emerald-500 text-white';
};

const isInternalStaffDocument = (fileName) => {
  if (!fileName) return false;
  const name = String(fileName).toLowerCase().replace(/[-_]/g, ' ');
  return (
    name.includes('job order') ||
    name.includes('job request form') ||
    name.includes('joborder') ||
    name.includes('work order') ||
    name.includes('receipt slip') ||
    name.includes('material slip') ||
    name.includes('materials slip') ||
    name.includes('accomplishment report') ||
    name.includes('accomplishment')
  );
};

const route = useRoute();
const router = useRouter();
const authStore = useAuthStore();

const viewerModal = reactive({
  isOpen: false,
  title: '',
  fileName: '',
  fileBlob: null,
});

const downloadAttachment = async (att) => {
  await handleAttachmentClick(att, (blob, attObj) => {
    viewerModal.title = attObj.file_name || 'Document Attachment';
    viewerModal.fileName = attObj.file_name || 'attachment.pdf';
    viewerModal.fileBlob = blob;
    viewerModal.isOpen = true;
  });
};

const userName = ref(authStore.user?.first_name || authStore.fullName || 'User');

const tickets = shallowRef([]);
const serverTotal = ref(0);
const serverTotalPages = ref(1);
const isInitialLoading = ref(true);
const isRefreshing = ref(false);
const loadError = ref('');

const searchQuery = ref('');
const unitFilter = ref('ALL');
const currentPage = ref(1);
const perPage = ref(25);
let searchDebounceTimer = null;

const unitFilters = [
  { value: 'ALL', label: 'All Units' },
  { value: 'FGMU', label: 'FGMU' },
  { value: 'LEAU', label: 'LEAU' },
  { value: 'SSU', label: 'SSU' },
];

const mapCompletedTicket = (t) => {
  const isIncident = isIncidentTicket(t);

  const detailObj = t.details || {};
  const rawIncidents = detailObj.incidents || t.incidents || [];
  const incTypesList = Array.isArray(rawIncidents)
    ? [...rawIncidents]
    : (rawIncidents ? [rawIncidents] : []);
  const otherInc = detailObj.other_incident || t.other_incident || t.otherIncident || '';
  if (otherInc && !incTypesList.includes(otherInc)) {
    incTypesList.push(otherInc);
  }
  const resolvedIncidentType = incTypesList.length > 0
    ? incTypesList.join(', ')
    : (t.incident_type || t.incidentType || (t.title && t.title !== 'Incident Report' ? t.title : '') || (isIncident ? 'Security Incident' : ''));

  const resolvedWhen = detailObj.when_occurred || detailObj.when || t.when_occurred || t.when || (t.submitted_at ? formatDate(t.submitted_at) : '');
  const resolvedWhere = detailObj.where_occurred || detailObj.where || t.where_occurred || t.location || t.where || (t.office_room ? `Room ${t.office_room}` : '');
  const resolvedHow = detailObj.how_narrative || detailObj.how || t.how_narrative || t.how || t.description || '';
  const resolvedWho = detailObj.who_involved || detailObj.who || t.who_involved || t.who || '';
  const rawIssues = detailObj.information || t.information || detailObj.incidentIssues || [];
  const resolvedIssues = Array.isArray(rawIssues) ? rawIssues.join(', ') : (rawIssues || '');

  const rawWorkingDays = (!isIncident && (t.working_days || t.project_working_days || t.assignment?.working_days))
    ? Number(t.working_days || t.project_working_days || t.assignment?.working_days)
    : null;
  const extensionDays = (!isIncident && rawWorkingDays) ? (Number(t.extension_days) || 0) : 0;

  const finalizedRaw = t.completed_at || t.updated_at || t.submitted_at;

  return {
    id: t.id,
    ticketId: t.id,
    ticket_number: t.ticket_number || t.reference_number || (t.unit_code ? `${t.unit_code}-TIC-${t.id}` : `TIC-${t.id}`),
    reference_number: t.reference_number || t.ticket_number || (t.unit_code ? `${t.unit_code}-TIC-${t.id}` : `TIC-${t.id}`),
    title: t.title,
    service: t.service_type,
    service_type: t.service_type,
    unit: t.unit_code,
    unit_code: t.unit_code,
    unit_id: t.unit_id,
    description: t.description,
    status: t.status,
    statusLabel: isBorrowingService(t) ? getBorrowingStatusLabel(t) : t.status_label,
    // Fixed: display finalized/completed date in the Completed column, keep submittedDate separately
    date: finalizedRaw ? new Date(finalizedRaw).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : 'N/A',
    submittedDate: t.submitted_at ? new Date(t.submitted_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : 'N/A',
    submitted_at: t.submitted_at,
    completed_at: t.completed_at || null,
    requestedBy: userName.value,
    contact_number: t.contact_number || t.requester_contact || t.user?.contact_number || t.details?.contact_number || t.details?.contact_no || authStore.user?.contact_number || 'N/A',
    location: t.location || t.details?.college_building || 'N/A',
    office_room: t.office_room || t.details?.office_room || 'N/A',
    attachments: (t.attachments || []).filter(att => !isInternalStaffDocument(att.file_name)),
    incident_type: resolvedIncidentType,
    incidentTypes: incTypesList,
    when: resolvedWhen,
    where: resolvedWhere,
    how: resolvedHow,
    who: resolvedWho,
    incident_issues: resolvedIssues,
    reporter_name: detailObj.reportedBy?.printedName || detailObj.reporter_name || t.reporter_name || '',
    declineReason: t.decline_reason || t.cancellation_reason || '',
    cancellationReason: (t.status === 'cancelled' || String(t.status_label || '').toLowerCase().includes('cancel')) ? (t.cancellation_reason || t.decline_reason || '') : '',
    currentStep: isBorrowingService(t)
      ? 7
      : Math.max(parseInt(t.current_step, 10) || 0, (t.unit === 'SSU' || t.unit_code === 'SSU' || t.unit_id === 3) ? 5 : 7),
    borrowing: t.borrowing || null,
    assignedWorker: t.assignment?.personnel_name || t.assigned_worker || 'Unassigned',
    assignedProfession: t.assignment?.specialty || t.assignment?.profession || (t.assignments?.[0]?.specialty) || null,
    assignment: t.assignment || null,
    assignments: t.assignments || [],
    details: t.details || null,
    implementationDate: (!isIncident && !isBorrowingService(t) && rawWorkingDays && (t.assignment?.implementation_date || t.scheduled_date))
      ? formatDate(t.assignment?.implementation_date || t.scheduled_date)
      : null,
    extension_days: extensionDays,
    extension_reason: isIncident ? '' : (t.extension_reason || ''),
    extended_completion_date: isIncident ? null : (t.extended_completion_date || null),
    is_extended: !isIncident && (Boolean(t.is_extended) || (extensionDays > 0) || Boolean(t.extended_completion_date)),
    target_completion_date: (!isIncident && rawWorkingDays) ? (t.target_completion_date || t.extended_completion_date || null) : null,
    effective_target_date: (!isIncident && rawWorkingDays) ? (t.effective_target_date || t.target_completion_date || t.extended_completion_date || null) : null,
    base_working_days: rawWorkingDays,
    total_working_days: rawWorkingDays ? (rawWorkingDays + extensionDays) : null,
    workingDays: rawWorkingDays ? (rawWorkingDays + extensionDays) : null,
    working_days: rawWorkingDays,
    isClosed: t.status === 'completed' || t.status === 'closed',
    feedback: t.feedback || null,
    is_recategorized: Boolean(Number(t.is_recategorized) === 1 || t.is_recategorized === true),
    original_service_type: t.original_service_type || null,
    recategorization_reason: t.recategorization_reason || '',
    recategorized_at: t.recategorized_at || null,
    staff_notation: t.staff_notation || t.ssu_notation || t.notation || '',
    ssu_notation: t.ssu_notation || t.staff_notation || '',
    hasNotation: Boolean(t.staff_notation || t.ssu_notation || t.notation),
    notation: (t.staff_notation || t.ssu_notation || t.notation || '').trim(),
  };
};

const loadCompletedTickets = async () => {
  loadError.value = '';
  try {
    const params = {
      page: currentPage.value,
      per_page: perPage.value,
    };
    const q = searchQuery.value.trim();
    if (q) params.search = q;
    if (unitFilter.value && unitFilter.value !== 'ALL') params.unit = unitFilter.value;

    const response = await fetchCompletedTickets({ params });
    const data = response.data?.data;
    if (data?.tickets) {
      tickets.value = data.tickets.map(mapCompletedTicket);
      serverTotal.value = Number(data.total ?? tickets.value.length);
      serverTotalPages.value = Number(data.total_pages ?? 1);
      checkRouteTicket();
    }
  } catch (error) {
    console.error('Failed to fetch completed tickets:', error);
    loadError.value = 'Unable to load your completed tickets. Please check your connection and try again.';
  } finally {
    isInitialLoading.value = false;
  }
};

const handleManualRefresh = async () => {
  if (isRefreshing.value) return;
  isRefreshing.value = true;
  try {
    await loadCompletedTickets();
  } finally {
    setTimeout(() => { isRefreshing.value = false; }, 350);
  }
};

let handledRouteQueryKey = null;

const clearRouteQueryTicket = () => {
  if (route.query.ticket || route.query.ticketId || route.query.highlight || route.query._t) {
    const nextQuery = { ...route.query };
    delete nextQuery.ticket;
    delete nextQuery.ticketId;
    delete nextQuery.highlight;
    delete nextQuery._t;
    router.replace({ query: nextQuery }).catch(() => {});
  }
};

const checkRouteTicket = () => {
  const target = route.query.ticket || route.query.ticketId || route.query.highlight;
  const triggerKey = target ? `${target}_${route.query._t || 'init'}` : null;
  if (!target) {
    handledRouteQueryKey = null;
    return;
  }
  if (handledRouteQueryKey === triggerKey) return;
  const cleanTarget = String(target).trim().toLowerCase().replace(/^#/, '');
  const match = tickets.value.find(t => {
    const tid = String(t.ticketId || '').toLowerCase().trim().replace(/^#/, '');
    const id = String(t.id || '').toLowerCase().trim().replace(/^#/, '');
    const num = String(t.ticket_number || '').toLowerCase().trim().replace(/^#/, '');
    const refStr = String(t.reference_number || '').toLowerCase().trim().replace(/^#/, '');
    const fullCode = `${String(t.unit || t.unit_code || '').toLowerCase()}-tic-${id}`;
    return tid === cleanTarget || id === cleanTarget || num === cleanTarget || refStr === cleanTarget || fullCode === cleanTarget;
  });
  if (match) {
    handledRouteQueryKey = triggerKey;
    openTicketModal(match, 'details');
  } else {
    searchQuery.value = cleanTarget;
  }
};

watch(() => [route.query.ticket, route.query.ticketId, route.query.highlight, route.query._t], () => {
  checkRouteTicket();
});

watch(searchQuery, () => {
  currentPage.value = 1;
  if (searchDebounceTimer) clearTimeout(searchDebounceTimer);
  searchDebounceTimer = setTimeout(() => {
    loadCompletedTickets();
  }, 300);
});

watch(unitFilter, () => {
  currentPage.value = 1;
  loadCompletedTickets();
});

watch(perPage, () => {
  currentPage.value = 1;
  loadCompletedTickets();
});

watch(currentPage, () => {
  loadCompletedTickets();
});

const totalPages = computed(() => Math.max(1, serverTotalPages.value));
const pageStart = computed(() => serverTotal.value === 0 ? 0 : ((currentPage.value - 1) * perPage.value) + 1);
const pageEnd = computed(() => Math.min(currentPage.value * perPage.value, serverTotal.value));

const displayedPages = computed(() => {
  const current = currentPage.value;
  const total = totalPages.value;
  if (total <= 7) {
    return Array.from({ length: total }, (_, i) => i + 1);
  }
  const pages = [1];
  if (current > 3) pages.push('...');
  const start = Math.max(2, current - 1);
  const end = Math.min(total - 1, current + 1);
  for (let i = start; i <= end; i++) pages.push(i);
  if (current < total - 2) pages.push('...');
  pages.push(total);
  return pages;
});

// Unified modal state
const activeModalTicket = ref(null);
const activeModalTab = ref('details');

const userAttachments = computed(() => {
  if (!activeModalTicket.value?.attachments) return [];
  return activeModalTicket.value.attachments.filter(att => !isInternalStaffDocument(att.file_name));
});

const openTicketModal = (ticket, tab = 'details') => {
  activeModalTicket.value = ticket;
  activeModalTab.value = tab;
  document.body.style.overflow = 'hidden';
};

const closeTicketModal = () => {
  activeModalTicket.value = null;
  document.body.style.overflow = '';
  clearRouteQueryTicket();
};

const handleKeydown = (e) => {
  if (e.key === 'Escape' && activeModalTicket.value) {
    closeTicketModal();
  }
};

// Step definitions for completed ticket tracking
const unitSteps = {
  FGMU: [
    { label: 'Digital Submission',  description: 'The client completed the required fields in the digital form.' },
    { label: 'Ticket Creation',     description: 'System generated a Digital Ticket.' },
    { label: 'Ocular Inspection',   description: 'On-site ocular assessment of scope and materials needed.' },
    { label: 'Admin Approval',      description: 'Approved by the administration unit.' },
    { label: 'Dispatch & Schedule', description: 'Dispatcher assigned personnel and scheduled implementation.' },
    { label: 'Job Started',         description: 'Personnel started the job.' },
    { label: 'Job Finished',        description: 'Personnel marked the job as complete.' },
  ],
  LEAU: [
    { label: 'Digital Submission',  description: 'The client completed the required fields in the digital form.' },
    { label: 'Ticket Creation',     description: 'System generated a Digital Ticket.' },
    { label: 'Ocular Inspection',   description: 'On-site ocular assessment of scope and materials needed.' },
    { label: 'Admin Approval',      description: 'Approved by the administration unit.' },
    { label: 'Dispatch & Schedule', description: 'Dispatcher assigned personnel and scheduled implementation.' },
    { label: 'Job Started',         description: 'Personnel started the job.' },
    { label: 'Job Finished',        description: 'Personnel marked the job as complete.' },
  ],
  SSU: {
    'Incident Report': [
      { label: 'Report Submission',      description: 'Digital Incident Report submitted to SSU.' },
      { label: 'Staff Review',           description: 'SSU staff reviewed the incident details.' },
      { label: 'Action / Investigation', description: 'SSU staff logged a recommendation and/or opened an investigation.' },
      { label: 'Resolution',             description: 'SSU staff marked the incident as resolved.' },
      { label: 'Archiving',              description: 'Ticket moved to digital archives for record-keeping.' },
    ],
  },
  Borrowing: BORROWING_STEPS,
};

const getSteps = (ticket) => {
  if (!ticket) return [];

  if (isBorrowingService(ticket)) {
    let steps = BORROWING_STEPS.map(s => ({ ...s }));
    if (isCancelledTicket(ticket)) {
      const reason = ticket.declineReason || 'Borrowing request cancelled by user.';
      if (steps.length > 1) {
        steps[1] = { label: 'Request Cancelled', description: `Reason: ${reason}` };
        steps = steps.slice(0, 2);
      }
      return steps;
    }
    if (isDeclinedTicket(ticket)) {
      const reason = ticket.declineReason || 'Borrowing request declined.';
      if (steps.length > 1) {
        steps[1] = { label: 'Ticket Declined', description: `Reason: ${reason}` };
        steps = steps.slice(0, 2);
      }
      return steps;
    }
    return steps.map((s, idx) => ({
      ...s,
      description: getBorrowingStepDescription(ticket, s, idx, formatDate),
    }));
  }

  let steps = ticket.unit === 'SSU'
    ? [...(unitSteps.SSU[ticket.service] || [])]
    : [...(unitSteps[ticket.unit] || [])];

  steps = steps.map(s => ({ ...s }));

  const dispatchIndex = steps.length >= 7 ? 4 : 3;
  if (ticket.implementationDate && (ticket.unit === 'FGMU' || ticket.unit === 'LEAU') && steps.length > dispatchIndex) {
    const durationText = ticket.workingDays ? ` (${ticket.workingDays} working days expected)` : '';
    const extText = ticket.extension_days > 0 ? ` [Extended by +${ticket.extension_days} working day(s) to ${formatDate(ticket.effective_target_date || ticket.target_completion_date)}]` : '';
    const workerText = ticket.assignedWorker && ticket.assignedWorker !== 'Unassigned' ? ` Assigned Personnel: ${ticket.assignedWorker}${ticket.assignedProfession ? ` (${ticket.assignedProfession})` : ''}.` : '';
    steps[dispatchIndex].description = `Dispatcher assigned personnel and scheduled implementation for ${ticket.implementationDate}${durationText}.${extText}${workerText}`;
  }

  if (isCancelledTicket(ticket)) {
    const reason = ticket.declineReason || 'Request cancelled by user.';
    if (steps.length > 1) {
      steps[1] = { label: 'Request Cancelled', description: `Reason: ${reason}` };
      steps = steps.slice(0, 2);
    }
    return steps;
  }

  if (isDeclinedTicket(ticket)) {
    const reason = ticket.declineReason || 'Request declined.';
    if (steps.length > 1) {
      steps[1] = { label: 'Ticket Declined', description: `Reason: ${reason}` };
      steps = steps.slice(0, 2);
    }
  }

  return steps;
};

onMounted(() => {
  loadCompletedTickets();
  window.addEventListener('keydown', handleKeydown);
});

onUnmounted(() => {
  if (searchDebounceTimer) clearTimeout(searchDebounceTimer);
  window.removeEventListener('keydown', handleKeydown);
  document.body.style.overflow = '';
});
</script>

<style scoped>
.animate-fade-in {
  animation: fadeIn 0.35s cubic-bezier(0.16, 1, 0.3, 1) forwards;
}

@keyframes fadeIn {
  from { opacity: 0; transform: translateY(14px); }
  to   { opacity: 1; transform: translateY(0); }
}

@media (prefers-reduced-motion: reduce) {
  .animate-fade-in {
    animation: none;
  }
}

.custom-scrollbar::-webkit-scrollbar {
  width: 6px;
}
.custom-scrollbar::-webkit-scrollbar-track {
  background: transparent;
}
.custom-scrollbar::-webkit-scrollbar-thumb {
  background: rgba(16, 185, 129, 0.25);
  border-radius: 10px;
}
</style>
