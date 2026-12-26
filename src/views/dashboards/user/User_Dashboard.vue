<template>
  <MainLayout>

    <template #header-title>
      <h2 class="text-xl sm:text-3xl font-black text-slate-900 tracking-tight truncate">
        Requestor Dashboard
      </h2>
    </template>

    <template #main-content>
      <div class="space-y-5 sm:space-y-7 animate-fade-in">

        <!-- Identity Verification Pending Notice -->
        <div v-if="!isUserVerified" data-tour="user-id-notice" class="rounded-2xl border border-amber-300 bg-gradient-to-r from-amber-50 via-orange-50/80 to-amber-50 p-4 sm:p-6 shadow-sm">
          <div class="flex items-start gap-3.5">
            <div class="p-2.5 sm:p-3 rounded-xl bg-amber-100 text-amber-800 shrink-0 mt-0.5">
              <svg class="h-5 w-5 sm:h-6 sm:w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
              </svg>
            </div>
            <div class="flex-1 min-w-0">
              <div class="flex items-center gap-2 mb-1.5 flex-wrap">
                <h4 class="text-sm sm:text-base font-black text-amber-950">ID Verification in Progress</h4>
                <span class="px-2.5 py-0.5 text-xs font-bold rounded-full bg-amber-200 text-amber-900">Waiting for Approval</span>
              </div>
              <p class="text-sm text-amber-950 font-medium max-w-2xl leading-relaxed">
                Your ID was submitted and is being checked by our team. You can look around the portal while you wait. Requesting services will be enabled once your ID is approved.
              </p>
            </div>
          </div>
        </div>

        <!-- Hero CTA Banner -->
        <div data-tour="user-hero-banner" class="relative overflow-hidden rounded-2xl sm:rounded-3xl bg-gradient-to-br from-emerald-700 via-emerald-600 to-emerald-800 p-5 sm:p-8 shadow-xl">
          <div class="absolute inset-0 overflow-hidden pointer-events-none">
            <div class="absolute -top-12 -right-12 w-56 h-56 rounded-full pointer-events-none" style="background: radial-gradient(circle, rgba(255,255,255,0.08) 0%, transparent 70%);"></div>
            <div class="absolute -bottom-8 -left-8 w-40 h-40 rounded-full pointer-events-none" style="background: radial-gradient(circle, rgba(0,0,0,0.12) 0%, transparent 70%);"></div>
            <div class="absolute top-1/2 right-24 w-32 h-32 bg-emerald-400/10 rounded-full blur-xl"></div>
          </div>

          <div class="relative z-10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-5 sm:gap-6">
            <div class="max-w-xl">
              <p class="text-emerald-100 text-xs sm:text-sm font-black uppercase tracking-wider mb-1">Quick Action</p>
              <h3 class="text-white text-xl sm:text-3xl font-black leading-tight">Need campus assistance?</h3>
              <p class="text-emerald-50 text-xs sm:text-base font-medium mt-1 leading-relaxed">
                Submit a new service request or track ongoing campus support in one place.
              </p>
              <div
                role="note"
                class="mt-4 flex items-start gap-3 rounded-xl bg-emerald-950/35 border border-emerald-400/30 px-4 py-3 text-xs sm:text-sm text-emerald-50 font-medium leading-relaxed"
              >
                <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 text-amber-300 shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <p>
                  <span class="font-extrabold text-amber-200">Note:</span>
                  Please request services at least <span class="font-bold text-white">3 days before special events</span> to avoid delays in implementation.
                </p>
              </div>
            </div>

            <!-- Single clear primary CTA in Hero (avoids competing duplicate amber banners) -->
            <button
              v-if="hasAwaitingRating"
              data-tour="user-btn-new-request"
              type="button"
              @click="handleNewRequestClick"
              class="w-full sm:w-auto min-h-[48px] flex items-center justify-center gap-2 bg-emerald-950/50 hover:bg-emerald-950/65 text-emerald-50 font-bold px-5 py-3.5 rounded-xl border border-emerald-300/40 text-sm transition-colors shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
            >
              <svg class="h-4 w-4 text-amber-300 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
              </svg>
              <span>Complete Rating to Request</span>
            </button>
            <button
              v-else-if="authStore.hasPermission('tickets.create') && isUserVerified"
              data-tour="user-btn-new-request"
              type="button"
              @click="handleNewRequestClick"
              class="w-full sm:w-auto min-h-[48px] group flex items-center justify-center gap-2.5 bg-white hover:bg-emerald-50 active:scale-[0.98] text-emerald-800 font-black px-6 py-3.5 rounded-xl shadow-lg shadow-black/20 transition-all shrink-0 text-sm sm:text-base cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
            >
              <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="3" d="M12 4v16m8-8H4" />
              </svg>
              <span>New Service Request</span>
            </button>
            <div
              v-else-if="!isUserVerified"
              data-tour="user-btn-new-request"
              class="w-full sm:w-auto flex items-center justify-center gap-2 bg-emerald-900/50 text-emerald-100 font-bold px-4 py-3 rounded-xl border border-emerald-500/30 text-xs sm:text-sm shadow-inner min-h-[44px]"
            >
              <svg class="h-4 w-4 text-amber-300 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
              </svg>
              <span>Submissions Locked (ID Pending)</span>
            </div>
          </div>
        </div>

        <!-- Network / Fetch Error Banner -->
        <div
          v-if="fetchError"
          role="alert"
          class="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
        >
          <div class="flex items-start gap-3">
            <svg class="h-5 w-5 text-rose-600 shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <p class="text-sm font-semibold text-rose-900">{{ fetchError }}</p>
          </div>
          <button
            type="button"
            @click="fetchDashboardData"
            class="min-h-[40px] px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-black uppercase tracking-wider shrink-0 cursor-pointer transition-colors"
          >
            Retry
          </button>
        </div>

        <!-- KPI Summary Strip (Clickable Deep-Links) -->
        <div v-if="isLoading" class="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 sm:gap-4" aria-busy="true" aria-label="Loading ticket summary">
          <div v-for="n in 5" :key="n" class="bg-white border border-slate-200 rounded-2xl p-4 animate-pulse space-y-2.5">
            <div class="h-3 w-20 bg-slate-200 rounded"></div>
            <div class="h-7 w-12 bg-slate-200 rounded"></div>
            <div class="h-3 w-24 bg-slate-100 rounded"></div>
          </div>
        </div>
        <div v-else class="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 sm:gap-4">
          <button
            v-for="kpi in kpiCards"
            :key="kpi.key"
            type="button"
            @click="router.push(kpi.to)"
            :class="[
              'group text-left bg-white border rounded-2xl p-4 transition-all duration-150 cursor-pointer shadow-2xs hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 min-h-[104px] flex flex-col justify-between',
              kpi.highlight
                ? kpi.highlightBorder
                : 'border-slate-200 hover:border-slate-300'
            ]"
          >
            <div class="flex items-center justify-between gap-2">
              <span class="text-xs font-black uppercase tracking-wider" :class="kpi.highlight ? kpi.labelClass : 'text-slate-600'">
                {{ kpi.label }}
              </span>
              <span :class="['w-2.5 h-2.5 rounded-full shrink-0', kpi.dotClass]" aria-hidden="true"></span>
            </div>
            <div class="flex items-baseline justify-between gap-2 mt-2">
              <span class="text-2xl sm:text-3xl font-black tabular-nums leading-none" :class="kpi.highlight ? kpi.countClass : 'text-slate-900'">
                {{ kpi.count }}
              </span>
              <span class="text-xs font-bold text-slate-600 group-hover:text-emerald-700 transition-colors inline-flex items-center gap-0.5">
                View
                <svg class="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M9 5l7 7-7 7" />
                </svg>
              </span>
            </div>
          </button>
        </div>

        <!-- Unified Action Needed Queue (Ratings + Materials + Borrowing Pickup/Overdue) -->
        <section
          v-if="!isLoading && actionItems.length > 0"
          aria-labelledby="action-needed-heading"
          class="bg-white border-2 border-amber-300 rounded-2xl shadow-sm overflow-hidden"
        >
          <div class="bg-gradient-to-r from-amber-50 via-amber-50/70 to-white px-4 sm:px-6 py-3.5 border-b border-amber-200 flex items-center justify-between gap-3 flex-wrap">
            <div class="flex items-center gap-2.5">
              <div class="w-8 h-8 rounded-xl bg-amber-500 text-white flex items-center justify-center shrink-0 font-black text-sm shadow-2xs" aria-hidden="true">
                !
              </div>
              <div>
                <h3 id="action-needed-heading" class="text-sm sm:text-base font-black text-slate-900">
                  Needs Your Action ({{ actionItems.length }})
                </h3>
                <p v-if="hasAwaitingRating" class="text-xs font-semibold text-amber-900">
                  Under GSO policy, please rate completed jobs before submitting a new request.
                </p>
              </div>
            </div>
            <router-link
              to="/user/tickets?status=action_required"
              class="min-h-[38px] px-3 py-1.5 rounded-xl bg-white border border-amber-300 text-amber-900 hover:bg-amber-100 text-xs font-black inline-flex items-center gap-1 transition-colors"
            >
              View All
            </router-link>
          </div>

          <div class="divide-y divide-amber-100">
            <div
              v-for="item in actionItems.slice(0, 5)"
              :key="`${item.actionType}-${item.ticketId}`"
              class="px-4 sm:px-6 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-amber-50/40 transition-colors"
            >
              <div class="min-w-0 flex-1">
                <div class="flex items-center gap-2 flex-wrap mb-1">
                  <span
                    class="px-2 py-0.5 rounded-full text-[11px] font-black uppercase tracking-wider border"
                    :class="getActionBadgeClass(item.actionType)"
                  >
                    {{ item.actionLabel }}
                  </span>
                  <span class="font-mono text-xs font-bold text-slate-700">#{{ item.ticketId }}</span>
                  <span v-if="item.ticket.unit" class="text-xs font-bold text-slate-600 uppercase">{{ item.ticket.unit }}</span>
                </div>
                <p class="text-sm font-black text-slate-900 truncate">
                  {{ item.ticket.title || item.ticket.service }}
                </p>
                <p class="text-xs font-medium text-slate-600 mt-0.5">
                  {{ getActionSummary(item) }}
                </p>
              </div>
              <button
                type="button"
                @click="goToActionItem(item)"
                class="min-h-[42px] px-4 py-2 rounded-xl text-xs font-black uppercase tracking-wider shrink-0 cursor-pointer transition-colors self-start sm:self-center shadow-2xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-1"
                :class="getActionButtonClass(item.actionType)"
              >
                {{ item.ctaLabel }}
              </button>
            </div>
          </div>
        </section>

        <!-- Role-Aware Quick-Request Shortcuts -->
        <section
          v-if="!isLoading && isUserVerified && authStore.hasPermission('tickets.create') && !hasAwaitingRating"
          aria-labelledby="quick-request-heading"
          class="bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 shadow-2xs"
        >
          <div class="flex items-center justify-between gap-3 mb-3.5 flex-wrap">
            <div>
              <h3 id="quick-request-heading" class="text-sm sm:text-base font-black text-slate-900">Quick Request</h3>
              <p class="text-xs font-medium text-slate-600">Jump straight to a pre-selected request form.</p>
            </div>
            <router-link
              to="/services"
              class="min-h-[38px] px-3 py-1.5 rounded-xl bg-slate-50 border border-slate-300 text-slate-700 hover:bg-emerald-50 hover:text-emerald-800 hover:border-emerald-300 text-xs font-bold inline-flex items-center gap-1 transition-colors"
            >
              Browse All Services
              <svg class="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M9 5l7 7-7 7" />
              </svg>
            </router-link>
          </div>
          <div class="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
            <button
              v-for="shortcut in quickShortcuts"
              :key="shortcut.service"
              type="button"
              @click="launchQuickRequest(shortcut)"
              class="group p-3 rounded-xl border border-slate-200 bg-slate-50/70 hover:bg-emerald-50 hover:border-emerald-300 text-left transition-all cursor-pointer min-h-[76px] flex flex-col justify-between focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
            >
              <div class="flex items-center justify-between gap-2">
                <span class="px-1.5 py-0.5 rounded text-[10px] font-black uppercase tracking-wider bg-white border border-slate-200 text-slate-700">
                  {{ shortcut.unit }}
                </span>
                <ServiceSvgIcon :name="shortcut.service" :size="18" class="text-emerald-700 shrink-0" />
              </div>
              <span class="text-xs font-black text-slate-900 group-hover:text-emerald-800 leading-snug mt-2 line-clamp-2">
                {{ shortcut.label }}
              </span>
            </button>
          </div>
        </section>

        <!-- Recent Activity — Ticket Status Updates -->
        <div class="bg-white border border-slate-300 rounded-2xl shadow-sm overflow-hidden">
          <div class="bg-gradient-to-r from-slate-50 via-slate-100/60 to-slate-50 px-4 sm:px-6 py-3.5 border-b border-slate-200 flex items-center justify-between">
            <h3 data-tour="user-recent-tickets" class="text-sm sm:text-base font-black text-slate-900 uppercase tracking-wider">Recent Ticket Updates</h3>
            <router-link
              data-tour="user-btn-view-all"
              to="/user/tickets"
              class="min-h-[40px] px-3.5 py-1.5 rounded-xl text-xs sm:text-sm font-bold text-slate-700 bg-white border border-slate-300 hover:bg-slate-100 active:bg-slate-200 transition-colors inline-flex items-center gap-1.5 shadow-2xs shrink-0"
            >
              <span>View All</span>
              <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M9 5l7 7-7 7" />
              </svg>
            </router-link>
          </div>

          <!-- Loading Skeleton -->
          <div v-if="isLoading" class="divide-y divide-slate-100" aria-busy="true" aria-label="Loading recent updates">
            <div v-for="n in 4" :key="n" class="p-4 sm:p-5 flex items-center gap-3.5 animate-pulse">
              <div class="w-10 h-10 rounded-xl bg-slate-200 shrink-0"></div>
              <div class="flex-1 space-y-2">
                <div class="h-3 w-40 bg-slate-200 rounded"></div>
                <div class="h-4 w-64 max-w-full bg-slate-200 rounded"></div>
              </div>
              <div class="h-6 w-20 bg-slate-100 rounded-full hidden sm:block"></div>
            </div>
          </div>

          <!-- Empty state -->
          <div v-else-if="recentUpdates.length === 0" class="py-14 sm:py-16 flex flex-col items-center text-center px-6">
            <div class="w-14 h-14 sm:w-16 sm:h-16 bg-slate-100 rounded-2xl flex items-center justify-center mb-3 sm:mb-4">
              <svg xmlns="http://www.w3.org/2000/svg" class="h-7 w-7 sm:h-8 sm:w-8 text-slate-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
            </div>
            <p class="text-sm sm:text-base font-black text-slate-800 mb-1">No recent activity</p>
            <p class="text-xs sm:text-sm text-slate-600 font-medium">Your submitted requests and updates will appear here.</p>
          </div>

          <!-- Ticket list -->
          <div v-else class="divide-y divide-slate-100">
            <button
              v-for="update in recentUpdates"
              :key="update.ticketId"
              type="button"
              @click="navigateToTicket(update.ticketId)"
              class="w-full text-left group p-4 sm:p-5 hover:bg-slate-50/90 active:bg-slate-100/70 transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-emerald-500"
            >
              <div class="flex items-start justify-between gap-3 sm:gap-4">
                <div class="flex items-start gap-3 sm:gap-3.5 min-w-0 flex-1">
                  <div class="flex-shrink-0 mt-0.5">
                    <div class="relative w-9 h-9 sm:w-10 sm:h-10 rounded-xl flex items-center justify-center border shadow-2xs" :class="[getUpdateIconBg(update.status), 'border-slate-200/70']">
                      <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" :class="getUpdateIconColor(update.status)" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 5v2m0 4v2m0 4v2M5 5a2 2 0 00-2 2v3a2 2 0 110 4v3a2 2 0 002 2h14a2 2 0 002-2v-3a2 2 0 110-4V7a2 2 0 00-2-2H5z" />
                      </svg>
                    </div>
                  </div>

                  <div class="flex-1 min-w-0">
                    <div class="flex items-center justify-between gap-2 mb-1">
                      <div class="flex items-center gap-1.5 sm:gap-2 flex-wrap">
                        <span class="px-2 py-0.5 rounded-md font-mono font-bold text-xs text-slate-800 bg-slate-100 border border-slate-200 shadow-2xs">
                          #{{ update.ticketId }}
                        </span>
                        <span v-if="update.unit" class="text-xs font-bold text-slate-600 uppercase tracking-wider">
                          {{ update.unit }}
                        </span>
                        <span class="text-slate-400" aria-hidden="true">•</span>
                        <span class="text-xs text-slate-600 font-medium">
                          {{ update.time }}
                        </span>
                      </div>
                      <svg xmlns="http://www.w3.org/2000/svg" class="sm:hidden h-4 w-4 text-slate-500 group-hover:text-emerald-700 transition-colors shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M9 5l7 7-7 7" />
                      </svg>
                    </div>

                    <h4 class="text-sm sm:text-base font-black text-slate-900 group-hover:text-emerald-700 transition-colors leading-snug line-clamp-2 sm:truncate break-words">
                      {{ update.title || update.service }}
                    </h4>
                    <p v-if="update.service && update.title && update.title !== update.service" class="text-xs font-semibold text-slate-600 truncate mt-0.5">
                      {{ update.service }}
                    </p>

                    <!-- Mobile Status Badge -->
                    <div class="mt-2.5 flex sm:hidden items-center gap-2 flex-wrap">
                      <span class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-black uppercase tracking-wide border shadow-2xs" :class="getStatusBadge(update.status)">
                        <span class="w-1.5 h-1.5 rounded-full" :class="getStatusDot(update.status)" aria-hidden="true"></span>
                        <span>{{ update.statusLabel || update.status }}</span>
                      </span>
                    </div>

                    <!-- Contextual Action Pill -->
                    <div v-if="update.actionType === 'overdue_return'" class="mt-2 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-rose-50 border border-rose-200 text-rose-800 text-xs font-bold max-w-full">
                      <span class="truncate">Overdue for return — view return details</span>
                    </div>
                    <div v-else-if="update.actionType === 'ready_for_pickup'" class="mt-2 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold max-w-full">
                      <span class="truncate">Ready for pickup at {{ update.unit || 'GSO' }} office</span>
                    </div>
                    <div v-else-if="update.actionType === 'materials_needed'" class="mt-2 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-amber-50 border border-amber-200 text-amber-900 text-xs font-bold max-w-full">
                      <span class="truncate">Materials needed — tap to confirm readiness</span>
                    </div>
                    <div v-else-if="update.actionType === 'awaiting_rating'" class="mt-2 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-amber-50 border border-amber-200 text-amber-900 text-xs font-bold max-w-full">
                      <span class="truncate">Completed — tap to rate &amp; close</span>
                    </div>
                    <div v-else-if="update.is_recategorized" class="mt-2 text-xs text-sky-800 flex items-center gap-1 font-medium truncate max-w-full">
                      <span class="font-bold text-sky-900 shrink-0">Adjusted service:</span>
                      <span class="truncate">{{ update.service }}</span>
                    </div>
                  </div>
                </div>

                <!-- Desktop Right Side -->
                <div class="hidden sm:flex items-center gap-2.5 shrink-0 self-center">
                  <span class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-black uppercase tracking-wide border shadow-2xs" :class="getStatusBadge(update.status)">
                    <span class="w-1.5 h-1.5 rounded-full" :class="getStatusDot(update.status)" aria-hidden="true"></span>
                    <span>{{ update.statusLabel || update.status }}</span>
                  </span>
                  <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4 text-slate-500 group-hover:text-emerald-700 group-hover:translate-x-0.5 transition-all" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M9 5l7 7-7 7" />
                  </svg>
                </div>
              </div>
            </button>
          </div>
        </div>

      </div>
    </template>
  </MainLayout>
</template>

<script setup>
import { ref, onMounted, onUnmounted, computed } from 'vue';
import { useRouter } from 'vue-router';
import MainLayout from '@/layouts/DashboardPageShell.vue';
import ServiceSvgIcon from '@/components/common/ServiceSvgIcon.vue';
import { useAuthStore } from '@/stores/auth';
import { fetchMyRequests, fetchCompletedTickets } from '@/api/tickets';
import { fireSwal } from '@/utils/swal';
import { useNetworkStatus } from '@/utils/networkMonitor';
import { isBorrowingService, getBorrowingStatusLabel } from '@/utils/borrowing';
import {
  isFeedbackEligible,
  getRequesterActionItems,
  getBorrowingActionType,
  needsMaterialsConfirmation,
} from '@/utils/userRatingPolicy';

const router    = useRouter();
const authStore = useAuthStore();
const { onReconnected } = useNetworkStatus();
let unregisterReconnected = null;

const isUserVerified = computed(() => {
  const v = authStore.user?.is_verified;
  return v === 1 || v === true || v === '1';
});

const isStudentUser = computed(() => {
  return String(authStore.user?.role || authStore.role || '').toLowerCase() === 'student';
});

const userTickets      = ref([]);
const completedTickets = ref([]);
const completedTotal   = ref(0);
const isLoading        = ref(true);
const fetchError       = ref('');

const actionItems = computed(() => getRequesterActionItems(userTickets.value));
const awaitingRatingTickets = computed(() => userTickets.value.filter(t => isFeedbackEligible(t)));
const hasAwaitingRating = computed(() => awaitingRatingTickets.value.length > 0);

const kpiCards = computed(() => {
  const pendingCount  = userTickets.value.filter(t => t.status === 'pending').length;
  const approvedCount = userTickets.value.filter(t => t.status === 'approved').length;
  const activeCount   = userTickets.value.filter(t => t.status === 'processing').length;
  const actionCount   = actionItems.value.length;

  return [
    {
      key: 'action',
      label: 'Action Needed',
      count: actionCount,
      to: '/user/tickets?status=action_required',
      highlight: actionCount > 0,
      highlightBorder: 'border-amber-300 bg-amber-50/40 hover:border-amber-400',
      labelClass: 'text-amber-900',
      countClass: 'text-amber-900',
      dotClass: actionCount > 0 ? 'bg-amber-500' : 'bg-slate-300',
    },
    {
      key: 'pending',
      label: 'Pending',
      count: pendingCount,
      to: '/user/tickets?status=pending',
      highlight: false,
      dotClass: 'bg-amber-400',
    },
    {
      key: 'approved',
      label: 'Approved',
      count: approvedCount,
      to: '/user/tickets?status=approved',
      highlight: false,
      dotClass: 'bg-indigo-500',
    },
    {
      key: 'processing',
      label: 'In Progress',
      count: activeCount,
      to: '/user/tickets?status=processing',
      highlight: false,
      dotClass: 'bg-blue-500',
    },
    {
      key: 'completed',
      label: 'Completed',
      count: completedTotal.value,
      to: '/user/completed-tickets',
      highlight: false,
      dotClass: 'bg-emerald-500',
    },
  ];
});

// Role-aware quick request shortcuts (student shortcuts strictly match the 5 authorized services)
const quickShortcuts = computed(() => {
  if (isStudentUser.value) {
    return [
      { unit: 'FGMU', category: 'Borrowing Services', service: 'Borrowing of tools/ equipment', label: 'Borrow Tools & Equipment' },
      { unit: 'LEAU', category: 'Borrowing Services', service: 'Borrowing of plants', label: 'Borrow Plants' },
      { unit: 'FGMU', category: 'Hauling', service: 'Hauling', label: 'Hauling Assistance' },
      { unit: 'LEAU', category: 'Landscaping', service: 'Stage & Hall Decoration', label: 'Stage & Hall Decor' },
      { unit: 'SSU',  category: 'Security Services', service: 'Incident Report', label: 'Incident Report' },
    ];
  }
  return [
    { unit: 'FGMU', category: 'Utilities & Mechanical', service: 'Electrical Work', label: 'Electrical Repair' },
    { unit: 'FGMU', category: 'Utilities & Mechanical', service: 'Plumbing & Sanitary Works', label: 'Plumbing & Water' },
    { unit: 'FGMU', category: 'Utilities & Mechanical', service: 'Mechanical Works', label: 'Aircon & Mechanical' },
    { unit: 'FGMU', category: 'Hauling', service: 'Hauling', label: 'Hauling Service' },
    { unit: 'FGMU', category: 'Borrowing Services', service: 'Borrowing of tools/ equipment', label: 'Borrow Tools' },
    { unit: 'SSU',  category: 'Security Services', service: 'Incident Report', label: 'Incident Report' },
  ];
});

const launchQuickRequest = (shortcut) => {
  if (hasAwaitingRating.value) {
    handleNewRequestClick();
    return;
  }
  const selection = { [`${shortcut.category}-${shortcut.service}`]: true };
  localStorage.setItem('selectedServices', JSON.stringify(selection));
  router.push('/services/forms');
};

const goToActionItem = (item) => {
  router.push({ path: '/user/tickets', query: item.ticketId ? { highlight: item.ticketId } : {} });
};

const goToRatePreviousJobs = () => {
  const target = awaitingRatingTickets.value[0];
  const targetId = target?.ticketId || target?.id;
  router.push({ path: '/user/tickets', query: targetId ? { highlight: targetId } : {} });
};

const handleNewRequestClick = () => {
  if (hasAwaitingRating.value) {
    const count = awaitingRatingTickets.value.length;
    fireSwal({
      icon: 'warning',
      title: 'Evaluation Required',
      text: `Under GSO policy, you cannot request a new service until you have submitted your rating and remarks for your previous completed ${count > 1 ? 'jobs' : 'job'} (${count} pending).`,
      confirmButtonText: 'Rate Previous Jobs Now',
      confirmButtonColor: '#059669',
      showCancelButton: true,
      cancelButtonText: 'Close',
    }).then((result) => {
      if (result.isConfirmed) {
        goToRatePreviousJobs();
      }
    });
    return;
  }
  router.push('/services');
};

// Deduplicated unified ticket collection by unique ticket ID
const allTickets = computed(() => {
  const map = new Map();
  for (const t of completedTickets.value) {
    if (t.ticketId) map.set(t.ticketId, { ...t, isArchived: true });
  }
  for (const t of userTickets.value) {
    if (t.ticketId) map.set(t.ticketId, { ...t, isArchived: false });
  }
  return Array.from(map.values());
});

const getRowActionType = (t) => {
  if (t.isArchived) return null;
  const borrowAction = getBorrowingActionType(t);
  if (borrowAction) return borrowAction;
  if (needsMaterialsConfirmation(t)) return 'materials_needed';
  if (isFeedbackEligible(t)) return 'awaiting_rating';
  return null;
};

const recentUpdates = computed(() => {
  const sorted = [...allTickets.value].sort((a, b) => {
    const timeA = new Date(a.updated_at || a.completed_at || a.submitted_at || 0).getTime();
    const timeB = new Date(b.updated_at || b.completed_at || b.submitted_at || 0).getTime();
    return timeB - timeA;
  });

  return sorted.slice(0, 6).map(t => ({
    ticketId: t.ticketId,
    title: t.title,
    service: t.service,
    unit: t.unit,
    time: t.date,
    status: t.status,
    statusLabel: t.statusLabel,
    isArchived: t.isArchived,
    is_recategorized: t.is_recategorized,
    actionType: getRowActionType(t),
  }));
});

const navigateToTicket = (ticketId) => {
  const ticket = allTickets.value.find(t => t.ticketId === ticketId);
  const isArchived = ticket?.isArchived || ['closed', 'completed', 'declined', 'rejected', 'cancelled'].includes(ticket?.status);

  if (isArchived) {
    router.push({ path: '/user/completed-tickets', query: { highlight: ticketId } });
  } else {
    router.push({ path: '/user/tickets', query: { highlight: ticketId } });
  }
};

const getActionBadgeClass = (actionType) => {
  if (actionType === 'overdue_return') return 'bg-rose-100 text-rose-800 border-rose-300';
  if (actionType === 'ready_for_pickup') return 'bg-emerald-100 text-emerald-800 border-emerald-300';
  return 'bg-amber-100 text-amber-900 border-amber-300';
};

const getActionButtonClass = (actionType) => {
  if (actionType === 'overdue_return') return 'bg-rose-600 hover:bg-rose-700 text-white focus-visible:ring-rose-500';
  if (actionType === 'ready_for_pickup') return 'bg-emerald-600 hover:bg-emerald-700 text-white focus-visible:ring-emerald-500';
  return 'bg-amber-500 hover:bg-amber-600 text-white focus-visible:ring-amber-500';
};

const getActionSummary = (item) => {
  if (item.actionType === 'overdue_return') {
    const due = item.ticket.borrowing?.expected_return_date || item.ticket.expected_return_date;
    return due ? `Past return deadline (${due}). Please return to ${item.ticket.unit || 'GSO'} office.` : `Please return borrowed item to ${item.ticket.unit || 'GSO'} office.`;
  }
  if (item.actionType === 'ready_for_pickup') {
    return `Prepared and ready for pickup at the ${item.ticket.unit || 'GSO'} office.`;
  }
  if (item.actionType === 'materials_needed') {
    const count = Array.isArray(item.ticket.required_materials) ? item.ticket.required_materials.length : 0;
    return `Confirm ${count} required material${count === 1 ? '' : 's'} are on-hand to continue approval.`;
  }
  return 'Job finished — submit your rating and remarks to close this ticket.';
};

const getUpdateIconBg = (status) => {
  const map = {
    pending:       'bg-amber-50',
    processing:    'bg-blue-50',
    'in-progress': 'bg-blue-50',
    approved:      'bg-indigo-50',
    scheduled:     'bg-indigo-50',
    completed:     'bg-emerald-50',
    resolved:      'bg-emerald-50',
    closed:        'bg-slate-100',
    cancelled:     'bg-slate-100',
    declined:      'bg-rose-50',
    rejected:      'bg-rose-50',
  };
  return map[status] || 'bg-slate-100';
};

const getUpdateIconColor = (status) => {
  const map = {
    pending:       'text-amber-600',
    processing:    'text-blue-600',
    'in-progress': 'text-blue-600',
    approved:      'text-indigo-600',
    scheduled:     'text-indigo-600',
    completed:     'text-emerald-600',
    resolved:      'text-emerald-600',
    closed:        'text-slate-600',
    cancelled:     'text-slate-500',
    declined:      'text-rose-600',
    rejected:      'text-rose-600',
  };
  return map[status] || 'text-slate-600';
};

const getStatusBadge = (status) => {
  const map = {
    pending:       'bg-amber-50 text-amber-800 border-amber-200',
    processing:    'bg-blue-50 text-blue-700 border-blue-200',
    'in-progress': 'bg-blue-50 text-blue-700 border-blue-200',
    approved:      'bg-indigo-50 text-indigo-700 border-indigo-200',
    scheduled:     'bg-indigo-50 text-indigo-700 border-indigo-200',
    completed:     'bg-emerald-50 text-emerald-700 border-emerald-200',
    resolved:      'bg-emerald-50 text-emerald-700 border-emerald-200',
    closed:        'bg-slate-100 text-slate-700 border-slate-200',
    cancelled:     'bg-slate-100 text-slate-700 border-slate-200',
    declined:      'bg-rose-50 text-rose-700 border-rose-200',
    rejected:      'bg-rose-50 text-rose-700 border-rose-200',
  };
  return map[status] || 'bg-slate-50 text-slate-700 border-slate-200';
};

const getStatusDot = (status) => {
  const map = {
    pending:       'bg-amber-500',
    processing:    'bg-blue-500',
    'in-progress': 'bg-blue-500',
    approved:      'bg-indigo-500',
    scheduled:     'bg-indigo-500',
    completed:     'bg-emerald-500',
    resolved:      'bg-emerald-500',
    closed:        'bg-slate-500',
    cancelled:     'bg-slate-500',
    declined:      'bg-rose-500',
    rejected:      'bg-rose-500',
  };
  return map[status] || 'bg-slate-500';
};

const formatDisplayDate = (dateStr) => {
  if (!dateStr) return 'N/A';
  const parsed = new Date(dateStr);
  if (isNaN(parsed.getTime())) return 'N/A';
  return parsed.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
};

const fetchDashboardData = async () => {
  fetchError.value = '';
  try {
    const [activeRes, completedRes] = await Promise.all([
      fetchMyRequests(),
      fetchCompletedTickets({ params: { per_page: 25 } }),
    ]);

    if (activeRes.data?.data?.tickets) {
      userTickets.value = activeRes.data.data.tickets.map(t => ({
        ticketId: t.id,
        id: t.id,
        title: t.title,
        service: t.service_name || t.service_type,
        service_type: t.service_type,
        status: t.status,
        statusLabel: isBorrowingService(t) ? getBorrowingStatusLabel(t) : t.status_label,
        date: formatDisplayDate(t.updated_at || t.submitted_at),
        submitted_at: t.submitted_at,
        updated_at: t.updated_at || t.completed_at || t.submitted_at,
        completed_at: t.completed_at || null,
        unit: t.unit_code,
        unit_code: t.unit_code,
        unit_id: t.unit_id,
        currentStep: t.current_step,
        current_step: t.current_step,
        feedback: t.feedback || null,
        borrowing: t.borrowing || null,
        borrowing_status: t.borrowing_status || null,
        expected_return_date: t.expected_return_date || null,
        required_materials: Array.isArray(t.required_materials) ? t.required_materials : [],
        required_materials_status: t.required_materials_status || 'none',
        isClosed: t.is_archived === 1 || t.status === 'closed' || t.status === 'completed',
        is_recategorized: Boolean(Number(t.is_recategorized) === 1 || t.is_recategorized === true),
        original_service_type: t.original_service_type || null,
        recategorization_reason: t.recategorization_reason || '',
        recategorized_at: t.recategorized_at || null,
      }));
    }

    if (completedRes.data?.data?.tickets) {
      completedTickets.value = completedRes.data.data.tickets.map(t => ({
        ticketId: t.id,
        title: t.title,
        service: t.service_type,
        status: t.status,
        statusLabel: isBorrowingService(t) ? getBorrowingStatusLabel(t) : t.status_label,
        date: formatDisplayDate(t.completed_at || t.updated_at || t.submitted_at),
        submitted_at: t.submitted_at,
        updated_at: t.updated_at || t.completed_at || t.submitted_at,
        completed_at: t.completed_at || t.updated_at,
        unit: t.unit_code,
        is_recategorized: Boolean(Number(t.is_recategorized) === 1 || t.is_recategorized === true),
        original_service_type: t.original_service_type || null,
        recategorization_reason: t.recategorization_reason || '',
        recategorized_at: t.recategorized_at || null,
      }));
      completedTotal.value = Number(completedRes.data.data.total ?? completedTickets.value.length);
    }

    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('gso:requester-tickets-changed', {
        detail: { actionCount: getRequesterActionItems(userTickets.value).length },
      }));
    }
  } catch (error) {
    console.error('Failed to fetch dashboard data:', error);
    fetchError.value = 'Unable to load your latest ticket updates. Please check your connection and try again.';
  } finally {
    isLoading.value = false;
  }
};

let pollingInterval = null;
let lastFocusRefreshAt = 0;

const handleFocusOrVisibility = () => {
  if (typeof document !== 'undefined' && document.visibilityState === 'visible') {
    const now = Date.now();
    if (now - lastFocusRefreshAt < 3000) return;
    lastFocusRefreshAt = now;
    fetchDashboardData();
  }
};

onMounted(() => {
  fetchDashboardData();
  pollingInterval = setInterval(() => {
    if (document.hidden) return;
    fetchDashboardData();
  }, 60000);

  window.addEventListener('focus', handleFocusOrVisibility);
  document.addEventListener('visibilitychange', handleFocusOrVisibility);

  unregisterReconnected = onReconnected(() => {
    fetchDashboardData();
  });
});

onUnmounted(() => {
  window.removeEventListener('focus', handleFocusOrVisibility);
  document.removeEventListener('visibilitychange', handleFocusOrVisibility);
  if (unregisterReconnected) unregisterReconnected();
  if (pollingInterval) clearInterval(pollingInterval);
});
</script>

<style scoped>
@keyframes fadeIn {
  from { opacity: 0; transform: translateY(12px); }
  to   { opacity: 1; transform: translateY(0); }
}

.animate-fade-in {
  animation: fadeIn 0.35s cubic-bezier(0.16, 1, 0.3, 1) forwards;
}

@media (prefers-reduced-motion: reduce) {
  .animate-fade-in {
    animation: none;
  }
}
</style>
