<template>
        <!-- ═══ Unified Compact Toolbar: Request Type Category + Process Tabs + Search + Filter ═══ -->
        <div class="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
          
          <!-- ══ 1. TOP BAR: Request Type Selector (Job Requests vs Borrowing Requests) ══ -->
          <div class="p-3 bg-gradient-to-r from-slate-100 via-slate-50 to-slate-100 border-b border-slate-200">
            <div class="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
              
              <!-- Primary Request Type Switcher -->
              <div class="inline-flex p-1.5 rounded-2xl bg-slate-200/80 border border-slate-300/80 shadow-inner w-full sm:w-auto">
                <!-- Job Requests Button -->
                <button
                  type="button"
                  data-tour="director-type-job"
                  @click="selectCategory('job')"
                  :class="[
                    'flex-1 sm:flex-none flex items-center justify-center gap-2.5 px-5 py-2.5 rounded-xl text-xs sm:text-sm font-black uppercase tracking-wider transition-all duration-150 cursor-pointer min-h-[44px] active:scale-[0.99] focus:outline-none focus-visible:ring-2',
                    isLeau ? 'focus-visible:ring-amber-500' : 'focus-visible:ring-emerald-500',
                    selectedCategory === 'job'
                      ? (isLeau ? 'bg-amber-600 text-white shadow-md shadow-amber-600/20' : 'bg-emerald-600 text-white shadow-md shadow-emerald-600/20')
                      : 'text-slate-700 hover:text-slate-900 hover:bg-white/60'
                  ]"
                >
                  <svg class="h-4 w-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
                  </svg>
                  <span>Job Requests</span>
                  <span
                    :class="[
                      'ml-1.5 px-2.5 py-0.5 rounded-lg text-xs sm:text-sm font-black leading-none min-w-[24px] text-center shadow-xs transition-all',
                      selectedCategory === 'job'
                        ? 'bg-white text-slate-950 font-black'
                        : 'bg-slate-200 text-slate-800'
                    ]"
                  >
                    {{ totalJobRequestsCount }}
                  </span>
                </button>

                <!-- Borrowing Requests Button -->
                <button
                  type="button"
                  data-tour="director-type-borrowing"
                  @click="selectCategory('borrowing')"
                  :class="[
                    'flex-1 sm:flex-none flex items-center justify-center gap-2.5 px-5 py-2.5 rounded-xl text-xs sm:text-sm font-black uppercase tracking-wider transition-all duration-150 cursor-pointer min-h-[44px] active:scale-[0.99] focus:outline-none focus-visible:ring-2',
                    isLeau ? 'focus-visible:ring-amber-500' : 'focus-visible:ring-emerald-500',
                    selectedCategory === 'borrowing'
                      ? (isLeau ? 'bg-amber-600 text-white shadow-md shadow-amber-600/20' : 'bg-emerald-600 text-white shadow-md shadow-emerald-600/20')
                      : 'text-slate-700 hover:text-slate-900 hover:bg-white/60'
                  ]"
                >
                  <svg class="h-4 w-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
                  </svg>
                  <span>Borrowing Requests</span>
                  <span
                    :class="[
                      'ml-1.5 px-2.5 py-0.5 rounded-lg text-xs sm:text-sm font-black leading-none min-w-[24px] text-center shadow-xs transition-all',
                      selectedCategory === 'borrowing'
                        ? 'bg-white text-slate-950 font-black'
                        : 'bg-slate-200 text-slate-800'
                    ]"
                  >
                    {{ totalBorrowingRequestsCount }}
                  </span>
                </button>
              </div>

              <!-- Overview Context Tag -->
              <div class="hidden sm:flex items-center gap-2 text-xs font-bold text-slate-500 px-2">
                <span class="inline-block w-2 h-2 rounded-full" :class="isLeau ? 'bg-amber-500' : 'bg-emerald-500'"></span>
                <span>{{ currentUnit }} {{ selectedCategory === 'job' ? 'Job Services' : (isLeau ? 'Plants Borrowing' : 'Equipment & Tools Borrowing') }}</span>
              </div>
            </div>
          </div>

          <!-- ══ 2. WORKFLOW PROCESS TABS ══ -->
          <!-- Under Job Requests -->
          <div
            v-if="selectedCategory === 'job'"
            :class="['grid gap-2 p-2 border-b border-slate-200 bg-slate-50/50', isPendingOnlyMode ? 'grid-cols-1 sm:grid-cols-2 md:grid-cols-4' : 'grid-cols-1 sm:grid-cols-2 md:grid-cols-4 xl:grid-cols-7']"
          >
            <!-- 1. New Requests (Procedural Step 1: Newly submitted job requests awaiting inspection setup) -->
            <button
              data-tour="director-tab-new-request"
              @click="switchTab('new')"
              :class="[
                'w-full flex items-center justify-center gap-2 px-3 py-3 rounded-xl font-black text-xs sm:text-sm uppercase tracking-wider transition-all duration-150 cursor-pointer min-h-[44px] active:scale-[0.99] focus:outline-none focus-visible:ring-2',
                isLeau ? 'focus-visible:ring-amber-500' : 'focus-visible:ring-emerald-500',
                (activeTab === 'new' || activeTab === 'new_requests')
                  ? (isLeau ? 'bg-amber-600 text-white border-2 border-amber-600 shadow-sm shadow-amber-600/20' : 'bg-emerald-600 text-white border-2 border-emerald-600 shadow-sm shadow-emerald-600/20')
                  : 'bg-white text-slate-700 border-2 border-slate-300 hover:border-slate-400 hover:bg-slate-50 hover:text-slate-900 shadow-2xs'
              ]"
            >
              <span class="truncate">New Requests</span>
              <span
                :class="[
                  'ml-1.5 px-2.5 py-0.5 rounded-lg text-xs sm:text-sm font-black leading-none min-w-[24px] text-center shadow-xs transition-all',
                  (activeTab === 'new' || activeTab === 'new_requests')
                    ? 'bg-white text-slate-950 font-black'
                    : 'bg-slate-200 text-slate-800'
                ]"
              >
                {{ jobNewRequestsCount }}
              </span>
            </button>

            <!-- 2. Under Inspection (Procedural Step 2: Ocular inspection phase) -->
            <button
              data-tour="director-tab-under-inspection"
              @click="switchTab('under_inspection')"
              :class="[
                'w-full flex items-center justify-center gap-2 px-3 py-3 rounded-xl font-black text-xs sm:text-sm uppercase tracking-wider transition-all duration-150 cursor-pointer min-h-[44px] active:scale-[0.99] focus:outline-none focus-visible:ring-2',
                isLeau ? 'focus-visible:ring-amber-500' : 'focus-visible:ring-emerald-500',
                activeTab === 'under_inspection'
                  ? (isLeau ? 'bg-amber-600 text-white border-2 border-amber-600 shadow-sm shadow-amber-600/20' : 'bg-emerald-600 text-white border-2 border-emerald-600 shadow-sm shadow-emerald-600/20')
                  : 'bg-white text-slate-700 border-2 border-slate-300 hover:border-slate-400 hover:bg-slate-50 hover:text-slate-900 shadow-2xs'
              ]"
            >
              <span class="truncate">Under Inspection</span>
              <span
                :class="[
                  'ml-1.5 px-2.5 py-0.5 rounded-lg text-xs sm:text-sm font-black leading-none min-w-[24px] text-center shadow-xs transition-all',
                  activeTab === 'under_inspection'
                    ? 'bg-white text-slate-950 font-black'
                    : 'bg-slate-200 text-slate-800'
                ]"
              >
                {{ jobUnderInspectionCount }}
              </span>
            </button>

            <!-- 2. Approval Requests (renamed from escalated approvals) -->
            <button
              data-tour="director-tab-pending"
              @click="switchTab('pending')"
              :class="[
                'w-full flex items-center justify-center gap-2 px-3 py-3 rounded-xl font-black text-xs sm:text-sm uppercase tracking-wider transition-all duration-150 cursor-pointer min-h-[44px] active:scale-[0.99] focus:outline-none focus-visible:ring-2',
                isLeau ? 'focus-visible:ring-amber-500' : 'focus-visible:ring-emerald-500',
                activeTab === 'pending'
                  ? (isLeau ? 'bg-amber-600 text-white border-2 border-amber-600 shadow-sm shadow-amber-600/20' : 'bg-emerald-600 text-white border-2 border-emerald-600 shadow-sm shadow-emerald-600/20')
                  : 'bg-white text-slate-700 border-2 border-slate-300 hover:border-slate-400 hover:bg-slate-50 hover:text-slate-900 shadow-2xs'
              ]"
            >
              <span class="truncate">Approval Requests</span>
              <span
                :class="[
                  'ml-1.5 px-2.5 py-0.5 rounded-lg text-xs sm:text-sm font-black leading-none min-w-[24px] text-center shadow-xs transition-all',
                  activeTab === 'pending'
                    ? 'bg-white text-slate-950 font-black'
                    : 'bg-slate-200 text-slate-800'
                ]"
              >
                {{ jobPendingCount }}
              </span>
            </button>

            <!-- 3. Approval Delays -->
            <button
              data-tour="director-tab-delayed"
              @click="switchTab('delayed')"
              :class="[
                'w-full flex items-center justify-center gap-2 px-3 py-3 rounded-xl font-black text-xs sm:text-sm uppercase tracking-wider transition-all duration-150 cursor-pointer min-h-[44px] active:scale-[0.99] focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-500',
                activeTab === 'delayed'
                  ? 'bg-amber-600 text-white border-2 border-amber-600 shadow-sm shadow-amber-600/20'
                  : 'bg-white text-slate-700 border-2 border-slate-300 hover:border-slate-400 hover:bg-slate-50 hover:text-slate-900 shadow-2xs'
              ]"
            >
              <span class="truncate">Approval Delays</span>
              <span
                :class="[
                  'ml-1.5 px-2.5 py-0.5 rounded-lg text-xs sm:text-sm font-black leading-none min-w-[24px] text-center shadow-xs transition-all',
                  activeTab === 'delayed'
                    ? 'bg-white text-slate-950 font-black'
                    : 'bg-slate-200 text-slate-800'
                ]"
              >
                {{ jobDelayedCount }}
              </span>
            </button>

            <!-- 3. Approved -->
            <button
              v-if="!isPendingOnlyMode"
              data-tour="director-tab-approved"
              @click="switchTab('approved')"
              :class="[
                'w-full flex items-center justify-center gap-2 px-3 py-3 rounded-xl font-black text-xs sm:text-sm uppercase tracking-wider transition-all duration-150 cursor-pointer min-h-[44px] active:scale-[0.99] focus:outline-none focus-visible:ring-2',
                isLeau ? 'focus-visible:ring-amber-500' : 'focus-visible:ring-emerald-500',
                activeTab === 'approved'
                  ? (isLeau ? 'bg-amber-600 text-white border-2 border-amber-600 shadow-sm shadow-amber-600/20' : 'bg-emerald-600 text-white border-2 border-emerald-600 shadow-sm shadow-emerald-600/20')
                  : 'bg-white text-slate-700 border-2 border-slate-300 hover:border-slate-400 hover:bg-slate-50 hover:text-slate-900 shadow-2xs'
              ]"
            >
              <span class="truncate">Approved</span>
              <span
                :class="[
                  'ml-1.5 px-2.5 py-0.5 rounded-lg text-xs sm:text-sm font-black leading-none min-w-[24px] text-center shadow-xs transition-all',
                  activeTab === 'approved'
                    ? 'bg-white text-slate-950 font-black'
                    : 'bg-slate-200 text-slate-800'
                ]"
              >
                {{ jobApprovedCount }}
              </span>
            </button>

            <!-- 4. Dispatched (renamed from scheduled) -->
            <button
              v-if="!isPendingOnlyMode"
              data-tour="director-tab-dispatched"
              @click="switchTab('dispatched')"
              :class="[
                'w-full flex items-center justify-center gap-2 px-3 py-3 rounded-xl font-black text-xs sm:text-sm uppercase tracking-wider transition-all duration-150 cursor-pointer min-h-[44px] active:scale-[0.99] focus:outline-none focus-visible:ring-2',
                isLeau ? 'focus-visible:ring-amber-500' : 'focus-visible:ring-emerald-500',
                activeTab === 'dispatched'
                  ? (isLeau ? 'bg-amber-600 text-white border-2 border-amber-600 shadow-sm shadow-amber-600/20' : 'bg-emerald-600 text-white border-2 border-emerald-600 shadow-sm shadow-emerald-600/20')
                  : 'bg-white text-slate-700 border-2 border-slate-300 hover:border-slate-400 hover:bg-slate-50 hover:text-slate-900 shadow-2xs'
              ]"
            >
              <span class="truncate">Dispatched</span>
              <span
                :class="[
                  'ml-1.5 px-2.5 py-0.5 rounded-lg text-xs sm:text-sm font-black leading-none min-w-[24px] text-center shadow-xs transition-all',
                  activeTab === 'dispatched'
                    ? 'bg-white text-slate-950 font-black'
                    : 'bg-slate-200 text-slate-800'
                ]"
              >
                {{ jobDispatchedCount }}
              </span>
            </button>

            <!-- 5. Work in Progress (renamed from in progress) -->
            <button
              v-if="!isPendingOnlyMode"
              data-tour="director-tab-active"
              @click="switchTab('active')"
              :class="[
                'w-full flex items-center justify-center gap-2 px-3 py-3 rounded-xl font-black text-xs sm:text-sm uppercase tracking-wider transition-all duration-150 cursor-pointer min-h-[44px] active:scale-[0.99] focus:outline-none focus-visible:ring-2',
                isLeau ? 'focus-visible:ring-amber-500' : 'focus-visible:ring-emerald-500',
                activeTab === 'active'
                  ? (isLeau ? 'bg-amber-600 text-white border-2 border-amber-600 shadow-sm shadow-amber-600/20' : 'bg-emerald-600 text-white border-2 border-emerald-600 shadow-sm shadow-emerald-600/20')
                  : 'bg-white text-slate-700 border-2 border-slate-300 hover:border-slate-400 hover:bg-slate-50 hover:text-slate-900 shadow-2xs'
              ]"
            >
              <span class="truncate">Work in Progress</span>
              <span
                :class="[
                  'ml-1.5 px-2.5 py-0.5 rounded-lg text-xs sm:text-sm font-black leading-none min-w-[24px] text-center shadow-xs transition-all',
                  activeTab === 'active'
                    ? 'bg-white text-slate-950 font-black'
                    : 'bg-slate-200 text-slate-800'
                ]"
              >
                {{ jobActiveCount }}
              </span>
            </button>
          </div>

          <!-- Under Borrowing Requests -->
          <div
            v-else
            :class="['grid gap-2 p-2 border-b border-slate-200 bg-slate-50/50', isPendingOnlyMode ? 'grid-cols-1 sm:grid-cols-2' : 'grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-5']"
          >
            <!-- 1. Approval Requests (renamed from escalated approvals) -->
            <button
              data-tour="director-tab-borrowing-pending"
              @click="switchTab('pending')"
              :class="[
                'w-full flex items-center justify-center gap-2 px-3 py-3 rounded-xl font-black text-xs sm:text-sm uppercase tracking-wider transition-all duration-150 cursor-pointer min-h-[44px] active:scale-[0.99] focus:outline-none focus-visible:ring-2',
                isLeau ? 'focus-visible:ring-amber-500' : 'focus-visible:ring-emerald-500',
                activeTab === 'pending'
                  ? (isLeau ? 'bg-amber-600 text-white border-2 border-amber-600 shadow-sm shadow-amber-600/20' : 'bg-emerald-600 text-white border-2 border-emerald-600 shadow-sm shadow-emerald-600/20')
                  : 'bg-white text-slate-700 border-2 border-slate-300 hover:border-slate-400 hover:bg-slate-50 hover:text-slate-900 shadow-2xs'
              ]"
            >
              <span class="truncate">Approval Requests</span>
              <span
                :class="[
                  'ml-1.5 px-2.5 py-0.5 rounded-lg text-xs sm:text-sm font-black leading-none min-w-[24px] text-center shadow-xs transition-all',
                  activeTab === 'pending'
                    ? 'bg-white text-slate-950 font-black'
                    : 'bg-slate-200 text-slate-800'
                ]"
              >
                {{ borrowingPendingCount }}
              </span>
            </button>

            <!-- 2. Approval Delays -->
            <button
              data-tour="director-tab-borrowing-delayed"
              @click="switchTab('delayed')"
              :class="[
                'w-full flex items-center justify-center gap-2 px-3 py-3 rounded-xl font-black text-xs sm:text-sm uppercase tracking-wider transition-all duration-150 cursor-pointer min-h-[44px] active:scale-[0.99] focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-500',
                activeTab === 'delayed'
                  ? 'bg-amber-600 text-white border-2 border-amber-600 shadow-sm shadow-amber-600/20'
                  : 'bg-white text-slate-700 border-2 border-slate-300 hover:border-slate-400 hover:bg-slate-50 hover:text-slate-900 shadow-2xs'
              ]"
            >
              <span class="truncate">Approval Delays</span>
              <span
                :class="[
                  'ml-1.5 px-2.5 py-0.5 rounded-lg text-xs sm:text-sm font-black leading-none min-w-[24px] text-center shadow-xs transition-all',
                  activeTab === 'delayed'
                    ? 'bg-white text-slate-950 font-black'
                    : 'bg-slate-200 text-slate-800'
                ]"
              >
                {{ borrowingDelayedCount }}
              </span>
            </button>

            <!-- 3. Approved -->
            <button
              v-if="!isPendingOnlyMode"
              data-tour="director-tab-borrowing-approved"
              @click="switchTab('approved')"
              :class="[
                'w-full flex items-center justify-center gap-2 px-3 py-3 rounded-xl font-black text-xs sm:text-sm uppercase tracking-wider transition-all duration-150 cursor-pointer min-h-[44px] active:scale-[0.99] focus:outline-none focus-visible:ring-2',
                isLeau ? 'focus-visible:ring-amber-500' : 'focus-visible:ring-emerald-500',
                activeTab === 'approved'
                  ? (isLeau ? 'bg-amber-600 text-white border-2 border-amber-600 shadow-sm shadow-amber-600/20' : 'bg-emerald-600 text-white border-2 border-emerald-600 shadow-sm shadow-emerald-600/20')
                  : 'bg-white text-slate-700 border-2 border-slate-300 hover:border-slate-400 hover:bg-slate-50 hover:text-slate-900 shadow-2xs'
              ]"
            >
              <span class="truncate">Approved</span>
              <span
                :class="[
                  'ml-1.5 px-2.5 py-0.5 rounded-lg text-xs sm:text-sm font-black leading-none min-w-[24px] text-center shadow-xs transition-all',
                  activeTab === 'approved'
                    ? 'bg-white text-slate-950 font-black'
                    : 'bg-slate-200 text-slate-800'
                ]"
              >
                {{ borrowingApprovedCount }}
              </span>
            </button>

            <!-- 4. Inventory Assigned (Waiting Pickup) -->
            <button
              v-if="!isPendingOnlyMode"
              data-tour="director-tab-borrowing-assigned"
              @click="switchTab('assigned')"
              :class="[
                'w-full flex items-center justify-center gap-2 px-3 py-3 rounded-xl font-black text-xs sm:text-sm uppercase tracking-wider transition-all duration-150 cursor-pointer min-h-[44px] active:scale-[0.99] focus:outline-none focus-visible:ring-2',
                isLeau ? 'focus-visible:ring-amber-500' : 'focus-visible:ring-emerald-500',
                activeTab === 'assigned'
                  ? (isLeau ? 'bg-amber-600 text-white border-2 border-amber-600 shadow-sm shadow-amber-600/20' : 'bg-emerald-600 text-white border-2 border-emerald-600 shadow-sm shadow-emerald-600/20')
                  : 'bg-white text-slate-700 border-2 border-slate-300 hover:border-slate-400 hover:bg-slate-50 hover:text-slate-900 shadow-2xs'
              ]"
            >
              <span class="truncate">Inventory Assigned (Waiting Pickup)</span>
              <span
                :class="[
                  'ml-1.5 px-2.5 py-0.5 rounded-lg text-xs sm:text-sm font-black leading-none min-w-[24px] text-center shadow-xs transition-all',
                  activeTab === 'assigned'
                    ? 'bg-white text-slate-950 font-black'
                    : 'bg-slate-200 text-slate-800'
                ]"
              >
                {{ borrowingAssignedCount }}
              </span>
            </button>

            <!-- 5. Awaiting Return -->
            <button
              v-if="!isPendingOnlyMode"
              data-tour="director-tab-borrowing-return"
              @click="switchTab('return')"
              :class="[
                'w-full flex items-center justify-center gap-2 px-3 py-3 rounded-xl font-black text-xs sm:text-sm uppercase tracking-wider transition-all duration-150 cursor-pointer min-h-[44px] active:scale-[0.99] focus:outline-none focus-visible:ring-2',
                isLeau ? 'focus-visible:ring-amber-500' : 'focus-visible:ring-emerald-500',
                activeTab === 'return'
                  ? (isLeau ? 'bg-amber-600 text-white border-2 border-amber-600 shadow-sm shadow-amber-600/20' : 'bg-emerald-600 text-white border-2 border-emerald-600 shadow-sm shadow-emerald-600/20')
                  : 'bg-white text-slate-700 border-2 border-slate-300 hover:border-slate-400 hover:bg-slate-50 hover:text-slate-900 shadow-2xs'
              ]"
            >
              <span class="truncate">Awaiting Return</span>
              <span
                :class="[
                  'ml-1.5 px-2.5 py-0.5 rounded-lg text-xs sm:text-sm font-black leading-none min-w-[24px] text-center shadow-xs transition-all',
                  activeTab === 'return'
                    ? 'bg-white text-slate-950 font-black'
                    : 'bg-slate-200 text-slate-800'
                ]"
              >
                {{ borrowingReturnCount }}
              </span>
            </button>
          </div>

          <!-- Bottom row: Search + Filter + Refresh -->
          <div class="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 p-2">
            <!-- Search -->
            <div class="relative flex-1">
              <div class="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                <svg xmlns="http://www.w3.org/2000/svg" class="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
              </div>
              <input
                data-tour="director-search-input"
                v-model="searchQuery"
                @input="$emit('reset-page')"
                type="text"
                :placeholder="selectedCategory === 'job' ? 'Search job tickets...' : 'Search borrowing requests...'"
                class="w-full pl-8 pr-8 py-2.5 sm:py-2 min-h-[44px] sm:min-h-0 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 text-base sm:text-xs font-semibold placeholder:text-slate-400 placeholder:font-normal focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 focus:bg-white transition-all"
              />
              <button
                v-if="searchQuery"
                @click="searchQuery = ''; $emit('reset-page')"
                class="absolute inset-y-0 right-0 w-11 flex items-center justify-center text-slate-400 hover:text-slate-600 touch-manipulation cursor-pointer"
              >
                <svg xmlns="http://www.w3.org/2000/svg" class="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            <!-- Service Filter (Job Requests only) -->
            <select
              v-if="selectedCategory === 'job'"
              data-tour="director-service-filter"
              v-model="selectedServiceFilter"
              @change="$emit('reset-page')"
              class="px-2.5 py-2.5 sm:py-2 min-h-[44px] sm:min-h-0 rounded-xl bg-slate-50 border border-slate-200 text-slate-700 text-base sm:text-xs font-semibold focus:outline-none focus:border-emerald-500 transition-all shrink-0 touch-manipulation cursor-pointer"
            >
              <option value="">All Services</option>
              <option v-for="service in serviceCategories" :key="service" :value="service">{{ service }}</option>
            </select>
            <!-- Escalation Filter Pills (Pending tab for Unit Head) -->
            <div v-if="activeTab === 'pending' && !isDirector" class="inline-flex rounded-xl bg-slate-100 p-1 border border-slate-200/80 shadow-inner shrink-0">
              <button
                type="button"
                @click="selectedEscalationFilter = 'all'; $emit('reset-page')"
                class="px-2.5 py-1 text-xs font-bold rounded-lg transition-all cursor-pointer"
                :class="selectedEscalationFilter === 'all' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'"
              >
                All ({{ pendingTabTotalCount }})
              </button>
              <button
                type="button"
                @click="selectedEscalationFilter = 'escalated'; $emit('reset-page')"
                class="px-2.5 py-1 text-xs font-bold rounded-lg transition-all cursor-pointer flex items-center gap-1"
                :class="selectedEscalationFilter === 'escalated' ? 'bg-purple-600 text-white shadow-xs' : 'text-purple-700 hover:text-purple-900'"
              >
                <span>{{ isFgmu ? 'With Director' : 'Escalated' }}</span>
                <span
                  :class="[
                    'ml-1 px-1.5 py-0.5 rounded-md text-[10px] font-black leading-none transition-all',
                    selectedEscalationFilter === 'escalated' ? 'bg-white text-purple-950 font-black' : 'bg-purple-200 text-purple-900'
                  ]"
                >
                  {{ pendingTabEscalatedCount }}
                </span>
              </button>
              <button
                type="button"
                @click="selectedEscalationFilter = 'routine'; $emit('reset-page')"
                class="px-2.5 py-1 text-xs font-bold rounded-lg transition-all cursor-pointer"
                :class="selectedEscalationFilter === 'routine' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'"
              >
                {{ isFgmu ? 'To Review' : 'Routine' }} ({{ pendingTabRoutineCount }})
              </button>
            </div>
            <!-- Executive Status Badge (Pending tab for Director) -->
            <div v-else-if="activeTab === 'pending' && isDirector" class="inline-flex items-center px-3 py-1.5 rounded-xl bg-purple-50 border border-purple-200 text-purple-800 text-xs font-bold shrink-0">
              <span>Requests for Director Approval</span>
            </div>
            <!-- Refresh -->
            <button
              @click="fetchAllQueues(true)"
              :disabled="isLoading"
              class="p-2 min-h-[44px] min-w-[44px] sm:min-h-0 sm:min-w-0 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-500 hover:text-slate-800 transition-all flex items-center justify-center disabled:opacity-50 shrink-0 touch-manipulation cursor-pointer active:scale-95"
              title="Refresh queue"
            >
              <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" :class="{ 'animate-spin text-purple-600': isLoading }" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
              </svg>
            </button>
          </div>

          <!-- Implementation Date Filters (Dispatched Job Requests only) -->
          <ScheduleDateFilterBar
            v-if="selectedCategory === 'job' && activeTab === 'dispatched'"
            v-model="selectedScheduleDateFilter"
            :counts="dispatchedDateCounts"
            :accent="isLeau ? 'amber' : 'emerald'"
            singular-label="dispatched job"
            plural-label="dispatched jobs"
            @update:model-value="$emit('reset-page')"
          />
        </div>
</template>

<script setup>
import ScheduleDateFilterBar from '@/components/dispatch/ScheduleDateFilterBar.vue';

defineProps({
  activeTab: { type: String, required: true },
  borrowingApprovedCount: { type: Number, default: 0 },
  borrowingAssignedCount: { type: Number, default: 0 },
  borrowingDelayedCount: { type: Number, default: 0 },
  borrowingPendingCount: { type: Number, default: 0 },
  borrowingReturnCount: { type: Number, default: 0 },
  currentUnit: { type: String, required: true },
  dispatchedDateCounts: { type: Object, required: true },
  fetchAllQueues: { type: Function, required: true },
  isDirector: Boolean,
  isFgmu: Boolean,
  isLeau: Boolean,
  isLoading: Boolean,
  isPendingOnlyMode: Boolean,
  jobActiveCount: { type: Number, default: 0 },
  jobApprovedCount: { type: Number, default: 0 },
  jobDelayedCount: { type: Number, default: 0 },
  jobDispatchedCount: { type: Number, default: 0 },
  jobNewRequestsCount: { type: Number, default: 0 },
  jobPendingCount: { type: Number, default: 0 },
  jobUnderInspectionCount: { type: Number, default: 0 },
  pendingTabEscalatedCount: { type: Number, default: 0 },
  pendingTabRoutineCount: { type: Number, default: 0 },
  pendingTabTotalCount: { type: Number, default: 0 },
  selectCategory: { type: Function, required: true },
  selectedCategory: { type: String, required: true },
  serviceCategories: { type: Array, default: () => [] },
  switchTab: { type: Function, required: true },
  totalBorrowingRequestsCount: { type: Number, default: 0 },
  totalJobRequestsCount: { type: Number, default: 0 },
});

const searchQuery = defineModel('searchQuery', { type: String, default: '' });
const selectedEscalationFilter = defineModel('selectedEscalationFilter', { type: String, default: 'all' });
const selectedScheduleDateFilter = defineModel('selectedScheduleDateFilter', { type: String, default: 'all' });
const selectedServiceFilter = defineModel('selectedServiceFilter', { type: String, default: 'all' });

defineEmits(['reset-page']);
</script>
