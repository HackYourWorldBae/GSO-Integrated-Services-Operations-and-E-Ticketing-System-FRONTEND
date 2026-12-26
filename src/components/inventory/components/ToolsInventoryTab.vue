<template>
    <div class="space-y-6">
      <!-- Toolbar: Search, Filters, View Switcher & Add Button -->
      <div class="bg-white rounded-2xl sm:rounded-3xl border border-slate-200/80 shadow-xs p-4 sm:p-6 space-y-4">
        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <!-- Search Bar -->
          <div class="relative flex-1 max-w-md w-full">
            <input
              v-model="toolsSearchQuery"
              @input="toolsCurrentPage = 1"
              type="text"
              :placeholder="toolsSearchPlaceholder"
              class="w-full pl-10 pr-9 py-2.5 min-h-[44px] rounded-xl border border-slate-200 text-xs sm:text-sm font-bold text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500 bg-slate-50/50"
            />
            <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4 text-slate-400 absolute left-3.5 top-3.5 pointer-events-none" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
            <button
              v-if="toolsSearchQuery"
              @click="toolsSearchQuery = ''; toolsCurrentPage = 1"
              class="absolute right-3 top-3 text-slate-400 hover:text-slate-600 cursor-pointer"
            >
              <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          <!-- Controls: View Switcher + Add Button -->
          <div class="flex items-center gap-2.5 w-full sm:w-auto justify-end shrink-0">
            <!-- View Switcher -->
            <div class="hidden sm:inline-flex items-center p-1 bg-slate-100 rounded-xl border border-slate-200/80">
              <button
                type="button"
                @click="toolsViewMode = 'table'"
                :class="[
                  'px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5',
                  toolsViewMode === 'table' ? 'bg-white text-slate-900 shadow-2xs' : 'text-slate-500 hover:text-slate-800'
                ]"
              >
                <svg xmlns="http://www.w3.org/2000/svg" class="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6h16M4 10h16M4 14h16M4 18h16" />
                </svg>
                <span>Table</span>
              </button>
              <button
                type="button"
                @click="toolsViewMode = 'cards'"
                :class="[
                  'px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5',
                  toolsViewMode === 'cards' ? 'bg-white text-slate-900 shadow-2xs' : 'text-slate-500 hover:text-slate-800'
                ]"
              >
                <svg xmlns="http://www.w3.org/2000/svg" class="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" />
                </svg>
                <span>Cards</span>
              </button>
            </div>

            <!-- Add Tool / Equipment Button -->
            <button
              v-if="canManage"
              @click="openAddToolModal"
              class="flex-1 sm:flex-none inline-flex items-center justify-center gap-2 px-4 py-2.5 min-h-[44px] rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-black transition-all shadow-xs active:scale-95 cursor-pointer touch-manipulation"
            >
              <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4" />
              </svg>
              <span>{{ isLeau ? 'Add Plant / Tool' : 'Add Tool / Equipment' }}</span>
            </button>
          </div>
        </div>

        <!-- Filter Row 1: Stock Status Tabs -->
        <div class="pt-3 border-t border-slate-100 flex flex-wrap items-center gap-1.5 sm:gap-2 text-xs">
          <span class="text-[10px] font-black uppercase tracking-wider text-slate-400 mr-1 shrink-0">Availability:</span>
          <button
            type="button"
            @click="toolsAvailabilityFilter = 'all'"
            :class="['px-3 py-1.5 min-h-[36px] rounded-xl font-bold transition-all cursor-pointer whitespace-nowrap touch-manipulation flex items-center justify-center', toolsAvailabilityFilter === 'all' ? 'bg-slate-900 text-white shadow-xs' : 'bg-slate-100 text-slate-600 hover:bg-slate-200']"
          >
            All ({{ toolsTotalCount }})
          </button>
          <button
            type="button"
            @click="toolsAvailabilityFilter = 'available'"
            :class="['px-3 py-1.5 min-h-[36px] rounded-xl font-bold transition-all cursor-pointer whitespace-nowrap touch-manipulation flex items-center justify-center', toolsAvailabilityFilter === 'available' ? 'bg-emerald-600 text-white shadow-xs' : 'bg-slate-100 text-slate-600 hover:bg-slate-200']"
          >
            Available ({{ toolsAvailableCount }})
          </button>
          <button
            type="button"
            @click="toolsAvailabilityFilter = 'out_of_stock'"
            :class="['px-3 py-1.5 min-h-[36px] rounded-xl font-bold transition-all cursor-pointer whitespace-nowrap touch-manipulation flex items-center justify-center', toolsAvailabilityFilter === 'out_of_stock' ? 'bg-rose-600 text-white shadow-xs' : 'bg-slate-100 text-slate-600 hover:bg-slate-200']"
          >
            Out of Stock ({{ toolsOutOfStockCount }})
          </button>
          <button
            type="button"
            @click="toolsAvailabilityFilter = 'maintenance'"
            :class="['px-3 py-1.5 min-h-[36px] rounded-xl font-bold transition-all cursor-pointer whitespace-nowrap touch-manipulation flex items-center justify-center', toolsAvailabilityFilter === 'maintenance' ? 'bg-amber-600 text-white shadow-xs' : 'bg-slate-100 text-slate-600 hover:bg-slate-200']"
          >
            Maintenance ({{ toolsMaintenanceCount }})
          </button>
          <button
            type="button"
            @click="toolsAvailabilityFilter = 'retired'"
            :class="['px-3 py-1.5 min-h-[36px] rounded-xl font-bold transition-all cursor-pointer whitespace-nowrap touch-manipulation flex items-center justify-center', toolsAvailabilityFilter === 'retired' ? 'bg-slate-600 text-white shadow-xs' : 'bg-slate-100 text-slate-600 hover:bg-slate-200']"
          >
            Retired ({{ toolsRetiredCount }})
          </button>
        </div>

        <!-- Filter Row 2: Category Pills -->
        <div class="flex flex-wrap items-center gap-1.5 pt-2 border-t border-slate-100/70 text-xs">
          <span class="text-[10px] font-black uppercase tracking-wider text-slate-400 mr-1 shrink-0">Category:</span>
          <button
            type="button"
            @click="toolsCategoryFilter = 'all'"
            :class="['px-3 py-1.5 min-h-[36px] rounded-xl font-bold transition-all cursor-pointer whitespace-nowrap touch-manipulation flex items-center justify-center', toolsCategoryFilter === 'all' ? 'bg-slate-800 text-white shadow-xs' : 'bg-slate-100 text-slate-600 hover:bg-slate-200']"
          >
            All Categories
          </button>
          <button
            type="button"
            v-for="cat in toolsCategories"
            :key="cat"
            @click="toolsCategoryFilter = cat"
            :class="['px-3 py-1.5 min-h-[36px] rounded-xl font-bold transition-all cursor-pointer whitespace-nowrap touch-manipulation flex items-center justify-center', toolsCategoryFilter === cat ? 'bg-emerald-600 text-white shadow-xs' : 'bg-slate-100 text-slate-600 hover:bg-slate-200']"
          >
            {{ cat.charAt(0).toUpperCase() + cat.slice(1) }}
          </button>
        </div>
      </div>

      <!-- Tools Loading State -->
      <div v-if="toolsLoading && toolsInventoryItems.length === 0" class="py-16 text-center bg-white rounded-2xl border border-slate-200 p-8 shadow-xs">
        <div class="inline-flex items-center gap-3 px-4 py-2 rounded-full bg-slate-50 border border-slate-200 text-slate-500 text-xs font-semibold">
          <svg class="animate-spin h-4 w-4 text-emerald-600" fill="none" viewBox="0 0 24 24">
            <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
            <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
          </svg>
          Loading {{ effectiveUnit }} tools and equipment...
        </div>
      </div>

      <!-- Tools Empty State -->
      <div v-else-if="filteredToolsInventory.length === 0" class="py-16 text-center bg-white rounded-2xl border border-dashed border-slate-300 p-8">
        <div class="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto mb-3 text-xl">
          🛠️
        </div>
        <h4 class="text-sm font-black text-slate-800">No tools or equipment match your criteria</h4>
        <p class="text-xs text-slate-400 mt-1">Try adjusting your search keyword or selected category filter.</p>
      </div>

      <!-- Tools Table View -->
      <div v-else-if="toolsViewMode === 'table'" class="hidden md:block bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
        <div class="overflow-x-auto">
          <table class="w-full text-left border-collapse text-xs">
            <thead>
              <tr class="bg-slate-50/80 border-b border-slate-200 text-[10px] font-black uppercase tracking-wider text-slate-400">
                <th class="px-5 py-3">Item Particulars</th>
                <th class="px-4 py-3">Category</th>
                <th class="px-4 py-3">Stock &amp; Availability</th>
                <th class="px-4 py-3">Condition</th>
                <th class="px-4 py-3">Storage Location</th>
                <th class="px-5 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-100">
              <tr
                v-for="item in paginatedToolsInventory"
                :key="item.id"
                class="hover:bg-slate-50/70 transition-colors group"
              >
                <!-- Particulars -->
                <td class="px-5 py-3.5">
                  <div class="flex items-center gap-3">
                    <div class="w-9 h-9 rounded-xl bg-emerald-50 border border-emerald-200/70 text-emerald-800 flex items-center justify-center font-black text-xs shrink-0 shadow-2xs">
                      {{ item.name.charAt(0).toUpperCase() }}
                    </div>
                    <div class="min-w-0">
                      <p class="font-black text-slate-900 text-sm leading-tight truncate">{{ item.name }}</p>
                      <p v-if="item.model" class="text-[11px] text-slate-500 font-semibold truncate mt-0.5">{{ item.model }}</p>
                      <p v-if="item.serial_number" class="text-[10px] font-mono text-slate-400 truncate">SN: {{ item.serial_number }}</p>
                    </div>
                  </div>
                </td>

                <!-- Category -->
                <td class="px-4 py-3.5 whitespace-nowrap">
                  <span class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-bold bg-slate-100 text-slate-800 border border-slate-200/80">
                    <span class="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
                    {{ item.category.charAt(0).toUpperCase() + item.category.slice(1) }}
                  </span>
                </td>

                <!-- Stock Availability -->
                <td class="px-4 py-3.5 whitespace-nowrap">
                  <div class="space-y-1 max-w-[170px]">
                    <div class="flex items-center justify-between gap-2">
                      <span class="font-black text-slate-900 text-xs">{{ item.quantity_available }} / {{ item.quantity_total }} available</span>
                      <span
                        :class="[
                          'px-2 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider border shrink-0',
                          item.quantity_available > 0
                            ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                            : item.condition_status === 'needs_repair'
                              ? 'bg-amber-50 text-amber-700 border-amber-200'
                              : item.condition_status === 'retired'
                                ? 'bg-slate-50 text-slate-700 border-slate-200'
                                : 'bg-rose-50 text-rose-700 border-rose-200'
                        ]"
                      >
                        {{ getAvailabilityLabel(item) }}
                      </span>
                    </div>
                    <div class="w-full bg-slate-100 rounded-full h-1.5 overflow-hidden">
                      <div
                        class="h-full rounded-full transition-all duration-300"
                        :class="item.quantity_available === 0 ? 'bg-rose-500' : item.quantity_available < item.quantity_total ? 'bg-amber-500' : 'bg-emerald-500'"
                        :style="{ width: `${Math.round((item.quantity_available / Math.max(1, item.quantity_total)) * 100)}%` }"
                      ></div>
                    </div>
                  </div>
                </td>

                <!-- Condition -->
                <td class="px-4 py-3.5 whitespace-nowrap">
                  <span
                    :class="[
                      'px-2.5 py-1 rounded-lg text-xs font-bold border inline-flex items-center gap-1.5',
                      item.condition_status === 'excellent' ? 'bg-emerald-50 text-emerald-800 border-emerald-200' :
                      item.condition_status === 'good' ? 'bg-blue-50 text-blue-800 border-blue-200' :
                      item.condition_status === 'fair' ? 'bg-amber-50 text-amber-800 border-amber-200' :
                      item.condition_status === 'needs_repair' ? 'bg-rose-50 text-rose-800 border-rose-200' :
                      'bg-slate-50 text-slate-700 border-slate-200'
                    ]"
                  >
                    <span class="w-1.5 h-1.5 rounded-full" :class="item.condition_status === 'needs_repair' ? 'bg-rose-500' : item.condition_status === 'excellent' || item.condition_status === 'good' ? 'bg-emerald-500' : 'bg-amber-500'"></span>
                    {{ item.condition_status.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase()) }}
                  </span>
                </td>

                <!-- Location -->
                <td class="px-4 py-3.5 whitespace-nowrap text-slate-600 font-medium">
                  <span v-if="item.location" class="inline-flex items-center gap-1.5 text-xs text-slate-700 font-semibold">
                    <svg class="w-3.5 h-3.5 text-slate-400 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                    </svg>
                    {{ item.location }}
                  </span>
                  <span v-else class="text-slate-300 italic">—</span>
                </td>

                <!-- Actions -->
                <td class="px-5 py-3.5 whitespace-nowrap text-right">
                  <div class="flex items-center justify-end gap-1.5">
                    <button
                      v-if="canManage"
                      @click="openAdjustQuantityModal(item)"
                      class="px-2.5 py-1.5 rounded-lg border border-slate-200 hover:border-emerald-300 hover:bg-emerald-50 text-slate-700 hover:text-emerald-800 text-xs font-bold transition-all cursor-pointer shadow-2xs active:scale-95 flex items-center gap-1"
                      title="Adjust available quantity"
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" class="h-3.5 w-3.5 text-emerald-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v3m0 0v3m0-3h3m-3 0H9m12 0a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                      <span>Qty</span>
                    </button>

                    <button
                      v-if="canManage"
                      @click="openEditToolModal(item)"
                      class="px-2.5 py-1.5 rounded-lg border border-slate-200 hover:border-slate-300 hover:bg-slate-50 text-slate-700 text-xs font-bold transition-all cursor-pointer shadow-2xs active:scale-95 flex items-center gap-1"
                      title="Edit item details"
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" class="h-3.5 w-3.5 text-slate-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
                      </svg>
                      <span>Edit</span>
                    </button>

                    <button
                      v-if="canManage && item.condition_status !== 'maintenance'"
                      @click="setToolMaintenance(item)"
                      class="p-1.5 rounded-lg border border-amber-200/80 bg-amber-50 hover:bg-amber-100 text-amber-700 text-xs font-bold transition-all cursor-pointer shadow-2xs active:scale-95"
                      title="Mark for maintenance"
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" class="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                      </svg>
                    </button>

                    <button
                      v-if="canManage && item.condition_status === 'maintenance'"
                      @click="returnToolFromMaintenance(item)"
                      class="p-1.5 rounded-lg border border-emerald-200/80 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 text-xs font-bold transition-all cursor-pointer shadow-2xs active:scale-95"
                      title="Return from maintenance"
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" class="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7" />
                      </svg>
                    </button>

                    <button
                      v-if="canManage && item.quantity_available === item.quantity_total && item.condition_status !== 'maintenance'"
                      @click="confirmDeleteTool(item)"
                      class="p-1.5 rounded-lg bg-rose-50 text-rose-500 hover:bg-rose-600 hover:text-white transition-all cursor-pointer shadow-2xs active:scale-95"
                      title="Remove from inventory"
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" class="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                      </svg>
                    </button>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <!-- Tools Cards View -->
      <div :class="['grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4', toolsViewMode === 'table' ? 'md:hidden' : '']">
        <div
          v-for="item in paginatedToolsInventory"
          :key="item.id"
          class="p-4 sm:p-5 rounded-2xl bg-white border border-slate-200/80 shadow-xs hover:border-slate-300 transition-all flex flex-col justify-between gap-3 group"
        >
          <div class="space-y-3">
            <div class="flex items-start justify-between gap-3">
              <div class="min-w-0 flex-1">
                <div class="flex items-center gap-1.5 mb-1 flex-wrap">
                  <span class="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-bold bg-slate-100 text-slate-800 border border-slate-200/70">
                    {{ item.category.charAt(0).toUpperCase() + item.category.slice(1) }}
                  </span>
                  <span v-if="item.location" class="text-[10px] text-slate-400 font-semibold truncate flex items-center gap-1">
                    • {{ item.location }}
                  </span>
                </div>
                <h4 class="text-sm font-black text-slate-900 leading-tight truncate">
                  {{ item.name }}
                </h4>
                <p v-if="item.model" class="text-xs text-slate-500 font-semibold truncate mt-0.5">
                  {{ item.model }}
                </p>
              </div>

              <span
                :class="[
                  'px-2 py-0.5 rounded-full text-[9px] font-black uppercase tracking-wider shrink-0 border',
                  item.quantity_available > 0
                    ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                    : item.condition_status === 'needs_repair'
                      ? 'bg-amber-50 text-amber-700 border-amber-200'
                      : item.condition_status === 'retired'
                        ? 'bg-slate-50 text-slate-700 border-slate-200'
                        : 'bg-rose-50 text-rose-700 border-rose-200'
                ]"
              >
                {{ getAvailabilityLabel(item) }}
              </span>
            </div>

            <!-- Stock Health -->
            <div class="p-2.5 rounded-xl bg-slate-50 border border-slate-200/60 space-y-1.5">
              <div class="flex items-center justify-between text-xs">
                <span class="font-bold text-slate-500 text-[11px]">Available Stock</span>
                <span class="font-black text-slate-900">{{ item.quantity_available }} of {{ item.quantity_total }} units</span>
              </div>
              <div class="w-full bg-slate-200/70 rounded-full h-1.5 overflow-hidden">
                <div
                  class="h-full rounded-full transition-all duration-300"
                  :class="item.quantity_available === 0 ? 'bg-rose-500' : item.quantity_available < item.quantity_total ? 'bg-amber-500' : 'bg-emerald-500'"
                  :style="{ width: `${Math.round((item.quantity_available / Math.max(1, item.quantity_total)) * 100)}%` }"
                ></div>
              </div>
            </div>
          </div>

          <div class="pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
            <div class="flex items-center gap-1.5">
              <button
                v-if="canManage"
                @click="openAdjustQuantityModal(item)"
                class="px-3 py-1.5 rounded-xl bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 text-emerald-800 text-xs font-black transition-all cursor-pointer shadow-2xs active:scale-95 flex items-center gap-1"
              >
                <span>Adjust Qty</span>
              </button>
              <button
                v-if="canManage"
                @click="openEditToolModal(item)"
                class="px-3 py-1.5 rounded-xl bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 text-xs font-black transition-all cursor-pointer shadow-2xs active:scale-95"
              >
                Edit
              </button>
            </div>

            <div class="flex items-center gap-1">
              <button
                v-if="canManage && item.condition_status !== 'maintenance'"
                @click="setToolMaintenance(item)"
                class="p-2 rounded-xl text-amber-600 hover:bg-amber-50 transition-all cursor-pointer"
                title="Mark for maintenance"
              >
                <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                </svg>
              </button>
              <button
                v-if="canManage && item.quantity_available === item.quantity_total && item.condition_status !== 'maintenance'"
                @click="confirmDeleteTool(item)"
                class="p-2 rounded-xl text-rose-500 hover:bg-rose-50 transition-all cursor-pointer"
                title="Remove item"
              >
                <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                </svg>
              </button>
            </div>
          </div>
        </div>
      </div>

      <!-- Tools Pagination -->
      <div v-if="filteredToolsInventory.length > 0" class="flex flex-col sm:flex-row items-center justify-between gap-3 pt-2 text-xs text-slate-500">
        <p class="font-medium">
          Showing <strong class="text-slate-800">{{ toolsPaginationRange.start }}</strong> to <strong class="text-slate-800">{{ toolsPaginationRange.end }}</strong> of <strong class="text-slate-800">{{ filteredToolsInventory.length }}</strong> tools/equipment
        </p>
        <div class="flex items-center gap-1.5">
          <button
            @click="toolsCurrentPage--"
            :disabled="toolsCurrentPage === 1"
            class="px-3 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 disabled:opacity-40 disabled:cursor-not-allowed font-bold"
          >
            Previous
          </button>
          <div class="px-3 py-1.5 font-bold text-slate-700">
            {{ toolsCurrentPage }} / {{ toolsTotalPages }}
          </div>
          <button
            @click="toolsCurrentPage++"
            :disabled="toolsCurrentPage === toolsTotalPages"
            class="px-3 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 disabled:opacity-40 disabled:cursor-not-allowed font-bold"
          >
            Next
          </button>
        </div>
      </div>
    </div>

    <!-- Modal 1: Add Tool / Equipment -->
    <Teleport to="body">
      <div v-if="showAddToolModal" class="fixed inset-0 z-[150] flex items-center justify-center p-4 sm:p-6 bg-slate-950/75 animate-fade-in overflow-y-auto">
        <div class="bg-white rounded-3xl w-full max-w-lg p-5 sm:p-8 shadow-2xl border border-slate-100 my-auto max-h-[92vh] overflow-y-auto custom-scrollbar">
          <div class="flex items-center justify-between mb-5">
            <div>
              <span class="px-2.5 py-0.5 rounded-md bg-emerald-50 text-emerald-800 text-[10px] font-black uppercase tracking-wider">
                {{ effectiveUnit }} Tools &amp; Assets
              </span>
              <h3 class="text-xl font-black text-slate-900 mt-1">Add Tool or Equipment</h3>
            </div>
            <button @click="showAddToolModal = false" class="w-10 h-10 rounded-full bg-slate-100 text-slate-500 hover:bg-slate-200 flex items-center justify-center cursor-pointer">
              <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" /></svg>
            </button>
          </div>

          <form @submit.prevent="submitAddTool" class="space-y-4">
            <div>
              <label class="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-1">Item Name *</label>
              <input
                v-model="addToolForm.name"
                required
                :placeholder="isLeau ? 'e.g. Brush Cutter STIHL FS 240, Hand Shears, Bougainvillea' : 'e.g. Cordless Impact Drill, Heavy Duty Ladder, Pipe Wrench'"
                class="w-full px-4 py-2.5 min-h-[44px] rounded-xl border border-slate-200 text-sm font-bold text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>

            <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label class="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-1">Category *</label>
                <select
                  v-model="addToolForm.category"
                  required
                  class="w-full px-3.5 py-2.5 min-h-[44px] rounded-xl border border-slate-200 text-sm font-bold text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500 cursor-pointer bg-white"
                >
                  <option v-for="cat in toolsCategoryOptions" :key="cat.value" :value="cat.value">
                    {{ cat.label }}
                  </option>
                </select>
              </div>
              <div>
                <label class="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-1">Total Quantity *</label>
                <input
                  v-model.number="addToolForm.quantity_total"
                  type="number"
                  min="1"
                  required
                  class="w-full px-4 py-2.5 min-h-[44px] rounded-xl border border-slate-200 text-sm font-bold text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>
            </div>

            <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label class="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-1">Model / Specification</label>
                <input
                  v-model="addToolForm.model"
                  placeholder="e.g. Bosch GSB 18V-50"
                  class="w-full px-3 py-2.5 min-h-[44px] rounded-xl border border-slate-200 text-xs font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>
              <div>
                <label class="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-1">Serial Number (Optional)</label>
                <input
                  v-model="addToolForm.serial_number"
                  placeholder="e.g. SN-9821-X"
                  class="w-full px-3 py-2.5 min-h-[44px] rounded-xl border border-slate-200 text-xs font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>
            </div>

            <div>
              <label class="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-1">Storage Location</label>
              <input
                v-model="addToolForm.location"
                placeholder="e.g. Tool Room A, Mechanical Workshop, General Storage"
                class="w-full px-4 py-2.5 min-h-[44px] rounded-xl border border-slate-200 text-sm font-bold text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>

            <div class="flex items-center justify-end gap-3 pt-3 border-t border-slate-100 mt-5">
              <button
                type="button"
                @click="showAddToolModal = false"
                class="px-5 py-2.5 min-h-[44px] rounded-xl border border-slate-200 text-xs font-black text-slate-600 hover:bg-slate-50 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                :disabled="submittingTool"
                class="px-6 py-2.5 min-h-[44px] rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-black transition-all shadow-sm active:scale-95 disabled:opacity-50 cursor-pointer"
              >
                {{ submittingTool ? 'Adding...' : 'Save Tool / Equipment' }}
              </button>
            </div>
          </form>
        </div>
      </div>
    </Teleport>

    <!-- Modal 2: Edit Tool / Equipment -->
    <Teleport to="body">
      <div v-if="showEditToolModal && editingToolItem" class="fixed inset-0 z-[150] flex items-center justify-center p-4 sm:p-6 bg-slate-950/75 animate-fade-in overflow-y-auto">
        <div class="bg-white rounded-3xl w-full max-w-md p-5 sm:p-8 shadow-2xl border border-slate-100 my-auto max-h-[92vh] overflow-y-auto custom-scrollbar">
          <div class="flex items-center justify-between mb-5">
            <div>
              <span class="px-2.5 py-0.5 rounded-md bg-slate-100 text-slate-700 text-[10px] font-black uppercase tracking-wider">
                Edit Item
              </span>
              <h3 class="text-xl font-black text-slate-900 mt-1">Edit Tool Details</h3>
            </div>
            <button @click="showEditToolModal = false" class="w-10 h-10 rounded-full bg-slate-100 text-slate-500 hover:bg-slate-200 flex items-center justify-center cursor-pointer">
              <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" /></svg>
            </button>
          </div>

          <form @submit.prevent="submitEditTool" class="space-y-4">
            <div>
              <label class="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-1">Item Name *</label>
              <input v-model="editToolForm.name" required class="w-full px-4 py-2.5 min-h-[44px] rounded-xl border border-slate-200 text-sm font-bold text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500" />
            </div>
            <div>
              <label class="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-1">Category *</label>
              <select v-model="editToolForm.category" required class="w-full px-3.5 py-2.5 min-h-[44px] rounded-xl border border-slate-200 text-sm font-bold text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500 cursor-pointer bg-white">
                <option v-for="cat in toolsCategoryOptions" :key="cat.value" :value="cat.value">
                  {{ cat.label }}
                </option>
              </select>
            </div>
            <div>
              <label class="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-1">Model / Specification</label>
              <input v-model="editToolForm.model" class="w-full px-4 py-2.5 min-h-[44px] rounded-xl border border-slate-200 text-sm font-bold text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500" />
            </div>
            <div>
              <label class="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-1">Serial Number</label>
              <input v-model="editToolForm.serial_number" class="w-full px-4 py-2.5 min-h-[44px] rounded-xl border border-slate-200 text-sm font-bold text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500" />
            </div>
            <div>
              <label class="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-1">Condition *</label>
              <select v-model="editToolForm.condition_status" required class="w-full px-3.5 py-2.5 min-h-[44px] rounded-xl border border-slate-200 text-sm font-bold text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500 cursor-pointer bg-white">
                <option value="excellent">Excellent</option>
                <option value="good">Good</option>
                <option value="fair">Fair</option>
                <option value="needs_repair">Needs Repair</option>
                <option value="retired">Retired</option>
              </select>
            </div>
            <div>
              <label class="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-1">Storage Location</label>
              <input v-model="editToolForm.location" class="w-full px-4 py-2.5 min-h-[44px] rounded-xl border border-slate-200 text-sm font-bold text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500" />
            </div>

            <div class="flex items-center justify-end gap-3 pt-3 border-t border-slate-100 mt-5">
              <button type="button" @click="showEditToolModal = false" class="px-5 py-2.5 min-h-[44px] rounded-xl border border-slate-200 text-xs font-black text-slate-600 hover:bg-slate-50 cursor-pointer">Cancel</button>
              <button type="submit" :disabled="submittingToolEdit" class="px-6 py-2.5 min-h-[44px] rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-black transition-all shadow-sm active:scale-95 disabled:opacity-50 cursor-pointer">
                {{ submittingToolEdit ? 'Saving...' : 'Save Changes' }}
              </button>
            </div>
          </form>
        </div>
      </div>
    </Teleport>

    <!-- Modal 3: Adjust Quantity for Tool / Equipment -->
    <Teleport to="body">
      <div v-if="showAdjustToolQtyModal && adjustingToolItem" class="fixed inset-0 z-[150] flex items-center justify-center p-4 sm:p-6 bg-slate-950/75 animate-fade-in overflow-y-auto">
        <div class="bg-white rounded-3xl w-full max-w-md p-5 sm:p-8 shadow-2xl border border-slate-100 my-auto">
          <div class="flex items-center justify-between mb-5">
            <div>
              <span class="px-2.5 py-0.5 rounded-md bg-emerald-100 text-emerald-800 text-[10px] font-black uppercase tracking-wider">
                Tool Stock Level
              </span>
              <h3 class="text-xl font-black text-slate-900 mt-1">Adjust Tool Available Qty</h3>
            </div>
            <button @click="showAdjustToolQtyModal = false" class="w-10 h-10 rounded-full bg-slate-100 text-slate-500 hover:bg-slate-200 flex items-center justify-center cursor-pointer">
              <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" /></svg>
            </button>
          </div>

          <div class="space-y-4">
            <div class="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-2">
              <div class="flex items-center justify-between">
                <span class="text-xs font-black text-slate-400 uppercase tracking-wider">Item</span>
                <span class="font-bold text-slate-900">{{ adjustingToolItem.name }}</span>
              </div>
              <div class="flex items-center justify-between">
                <span class="text-xs font-black text-slate-400 uppercase tracking-wider">Total Quantity</span>
                <span class="font-bold text-slate-900">{{ adjustingToolItem.quantity_total }} units</span>
              </div>
              <div class="flex items-center justify-between">
                <span class="text-xs font-black text-slate-400 uppercase tracking-wider">Currently Available</span>
                <span class="font-bold text-emerald-700">{{ adjustingToolItem.quantity_available }} units</span>
              </div>
            </div>

            <div>
              <label class="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-1">New Available Quantity *</label>
              <input
                v-model.number="adjustToolQtyForm.new_quantity"
                type="number"
                min="0"
                :max="adjustingToolItem.quantity_total"
                required
                class="w-full px-4 py-3 min-h-[44px] rounded-xl border border-slate-200 text-lg font-black text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500 text-center"
              />
              <p class="text-[11px] text-slate-400 font-medium mt-1 text-center">Must be between 0 and {{ adjustingToolItem.quantity_total }}</p>
            </div>

            <div class="flex items-center justify-end gap-3 pt-3 border-t border-slate-100 mt-5">
              <button type="button" @click="showAdjustToolQtyModal = false" class="px-5 py-2.5 min-h-[44px] rounded-xl border border-slate-200 text-xs font-black text-slate-600 hover:bg-slate-50 cursor-pointer">Cancel</button>
              <button @click="submitAdjustToolQty" :disabled="submittingToolAdjust" class="px-6 py-2.5 min-h-[44px] rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-black transition-all shadow-sm active:scale-95 disabled:opacity-50 cursor-pointer">
                {{ submittingToolAdjust ? 'Saving...' : 'Update Quantity' }}
              </button>
            </div>
          </div>
        </div>
      </div>
    </Teleport>
</template>

<script setup>
import { ref, computed, reactive, onMounted } from 'vue';
import { toast } from '@/utils/toast';
import { fireSwal } from '@/utils/swal';
import {
  listInventory,
  createInventoryItem,
  updateInventoryItem,
  adjustInventoryQuantity,
  deleteInventoryItem,
} from '@/api/inventory';

const props = defineProps({
  effectiveUnit: { type: String, required: true },
  isLeau: { type: Boolean, default: false },
  unitLower: { type: String, required: true },
  canManage: { type: Boolean, default: false },
});

const emit = defineEmits(['count-updated']);
const effectiveUnit = computed(() => props.effectiveUnit);
const isLeau = computed(() => props.isLeau);
const unitLower = computed(() => props.unitLower);
const canManage = computed(() => props.canManage);

const toolsSearchQuery = ref('');
const toolsAvailabilityFilter = ref('all');
const toolsCategoryFilter = ref('all');
const toolsInventoryItems = ref([]);
const toolsLoading = ref(false);
const toolsViewMode = ref('table');

const toolsCategories = computed(() =>
  isLeau.value
    ? ['tools', 'equipment', 'plants', 'others']
    : ['tools', 'equipment', 'others']
);

const toolsCategoryOptions = computed(() => {
  if (isLeau.value) {
    return [
      { value: 'tools', label: 'Tools' },
      { value: 'equipment', label: 'Equipment' },
      { value: 'plants', label: 'Plants' },
      { value: 'others', label: 'Others' },
    ];
  }
  return [
    { value: 'tools', label: 'Tools' },
    { value: 'equipment', label: 'Equipment' },
    { value: 'others', label: 'Others' },
  ];
});

const toolsSearchPlaceholder = computed(() =>
  isLeau.value
    ? 'Search tools, equipment, or plants by name, model, serial, or location...'
    : 'Search tools & equipment by name, model, serial, or location...'
);

const toolsTotalCount = computed(() => toolsInventoryItems.value.length);
const toolsAvailableCount = computed(() =>
  toolsInventoryItems.value.filter(
    (i) => i.quantity_available > 0 && i.condition_status !== 'retired' && i.condition_status !== 'needs_repair'
  ).length
);
const toolsOutOfStockCount = computed(() =>
  toolsInventoryItems.value.filter(
    (i) => i.quantity_available === 0 && i.condition_status !== 'retired' && i.condition_status !== 'needs_repair'
  ).length
);
const toolsMaintenanceCount = computed(() =>
  toolsInventoryItems.value.filter((i) => i.condition_status === 'needs_repair').length
);
const toolsRetiredCount = computed(() =>
  toolsInventoryItems.value.filter((i) => i.condition_status === 'retired').length
);

const filteredToolsInventory = computed(() => {
  let list = toolsInventoryItems.value;

  if (toolsAvailabilityFilter.value !== 'all') {
    switch (toolsAvailabilityFilter.value) {
      case 'available':
        list = list.filter(
          (i) => i.quantity_available > 0 && i.condition_status !== 'retired' && i.condition_status !== 'needs_repair'
        );
        break;
      case 'out_of_stock':
        list = list.filter(
          (i) => i.quantity_available === 0 && i.condition_status !== 'retired' && i.condition_status !== 'needs_repair'
        );
        break;
      case 'maintenance':
        list = list.filter((i) => i.condition_status === 'needs_repair');
        break;
      case 'retired':
        list = list.filter((i) => i.condition_status === 'retired');
        break;
    }
  }

  if (toolsCategoryFilter.value !== 'all') {
    list = list.filter((i) => i.category === toolsCategoryFilter.value);
  }

  if (toolsSearchQuery.value.trim()) {
    const q = toolsSearchQuery.value.toLowerCase().trim();
    list = list.filter(
      (i) =>
        String(i.name || '').toLowerCase().includes(q) ||
        String(i.model || '').toLowerCase().includes(q) ||
        String(i.serial_number || '').toLowerCase().includes(q) ||
        String(i.location || '').toLowerCase().includes(q) ||
        String(i.description || '').toLowerCase().includes(q)
    );
  }

  return list;
});

const toolsCurrentPage = ref(1);
const toolsPerPage = computed(() => (toolsViewMode.value === 'table' ? 15 : 12));
const toolsTotalPages = computed(() =>
  Math.max(1, Math.ceil(filteredToolsInventory.value.length / toolsPerPage.value))
);

const paginatedToolsInventory = computed(() => {
  const start = (toolsCurrentPage.value - 1) * toolsPerPage.value;
  return filteredToolsInventory.value.slice(start, start + toolsPerPage.value);
});

const toolsPaginationRange = computed(() => {
  if (filteredToolsInventory.value.length === 0) return { start: 0, end: 0 };
  const start = (toolsCurrentPage.value - 1) * toolsPerPage.value + 1;
  const end = Math.min(toolsCurrentPage.value * toolsPerPage.value, filteredToolsInventory.value.length);
  return { start, end };
});

const getAvailabilityLabel = (item) => {
  if (item.condition_status === 'retired') return 'Retired';
  if (item.condition_status === 'needs_repair') return 'Maintenance';
  if (item.quantity_available === 0) return 'Out of Stock';
  if (item.quantity_available < item.quantity_total) return 'Partial';
  return 'Available';
};

const fetchToolsInventory = async () => {
  toolsLoading.value = true;
  try {
    const res = await listInventory({ unit: unitLower.value, per_page: 500 });
    toolsInventoryItems.value = res.data?.data?.items ?? [];
    emit('count-updated', toolsInventoryItems.value.length);
  } catch (err) {
    console.error('Failed to load inventory tools:', err);
  } finally {
    toolsLoading.value = false;
  }
};

// Tools Modals
const showAddToolModal = ref(false);
const submittingTool = ref(false);
const addToolForm = reactive({
  name: '',
  model: '',
  category: isLeau.value ? 'tools' : 'tools',
  serial_number: '',
  quantity_total: 1,
  condition_status: 'good',
  location: '',
  description: '',
});

const openAddToolModal = () => {
  addToolForm.name = '';
  addToolForm.model = '';
  addToolForm.category = isLeau.value ? 'tools' : 'tools';
  addToolForm.serial_number = '';
  addToolForm.quantity_total = 1;
  addToolForm.condition_status = 'good';
  addToolForm.location = '';
  addToolForm.description = '';
  showAddToolModal.value = true;
};

const submitAddTool = async () => {
  if (!addToolForm.name || !addToolForm.category) {
    toast.error('Item name and category are required.');
    return;
  }
  submittingTool.value = true;
  try {
    const payload = {
      ...addToolForm,
      unit: unitLower.value,
      condition_status: addToolForm.condition_status || 'good',
      quantity_total: Math.max(1, Number(addToolForm.quantity_total) || 1),
    };
    await createInventoryItem(payload);
    toast.success('Tool / equipment item added successfully!');
    showAddToolModal.value = false;
    await fetchToolsInventory();
  } catch (err) {
    toast.error(err?.response?.data?.message || 'Failed to add item.');
  } finally {
    submittingTool.value = false;
  }
};

const showEditToolModal = ref(false);
const editingToolItem = ref(null);
const submittingToolEdit = ref(false);
const editToolForm = reactive({
  name: '',
  model: '',
  category: 'tools',
  serial_number: '',
  condition_status: 'good',
  location: '',
  description: '',
});

const openEditToolModal = (item) => {
  editingToolItem.value = item;
  editToolForm.name = item.name;
  editToolForm.model = item.model || '';
  editToolForm.category = item.category || 'tools';
  editToolForm.serial_number = item.serial_number || '';
  editToolForm.condition_status = item.condition_status || 'good';
  editToolForm.location = item.location || '';
  editToolForm.description = item.description || '';
  showEditToolModal.value = true;
};

const submitEditTool = async () => {
  if (!editingToolItem.value || !editToolForm.name) {
    toast.error('Item name is required.');
    return;
  }
  submittingToolEdit.value = true;
  try {
    await updateInventoryItem(editingToolItem.value.id, {
      ...editToolForm,
      unit: unitLower.value,
    });
    toast.success('Tool details updated successfully!');
    showEditToolModal.value = false;
    await fetchToolsInventory();
  } catch (err) {
    toast.error(err?.response?.data?.message || 'Failed to update item.');
  } finally {
    submittingToolEdit.value = false;
  }
};

const showAdjustToolQtyModal = ref(false);
const adjustingToolItem = ref(null);
const submittingToolAdjust = ref(false);
const adjustToolQtyForm = reactive({
  new_quantity: 0,
});

const openAdjustQuantityModal = (item) => {
  adjustingToolItem.value = item;
  adjustToolQtyForm.new_quantity = item.quantity_available;
  showAdjustToolQtyModal.value = true;
};

const submitAdjustToolQty = async () => {
  if (
    adjustToolQtyForm.new_quantity === undefined ||
    adjustToolQtyForm.new_quantity < 0 ||
    adjustToolQtyForm.new_quantity > adjustingToolItem.value.quantity_total
  ) {
    toast.error('Invalid quantity. Must be between 0 and total quantity.');
    return;
  }
  submittingToolAdjust.value = true;
  try {
    await adjustInventoryQuantity(adjustingToolItem.value.id, adjustToolQtyForm.new_quantity);
    toast.success('Tool quantity adjusted successfully!');
    showAdjustToolQtyModal.value = false;
    await fetchToolsInventory();
  } catch (err) {
    toast.error(err?.response?.data?.message || 'Failed to adjust quantity.');
  } finally {
    submittingToolAdjust.value = false;
  }
};

const setToolMaintenance = async (item) => {
  try {
    await updateInventoryItem(item.id, { condition_status: 'needs_repair' });
    toast.success(`${item.name} marked for maintenance.`);
    await fetchToolsInventory();
  } catch (_err) {
    toast.error('Failed to set maintenance status.');
  }
};

const returnToolFromMaintenance = async (item) => {
  try {
    await updateInventoryItem(item.id, { condition_status: 'good' });
    toast.success(`${item.name} returned to service.`);
    await fetchToolsInventory();
  } catch (_err) {
    toast.error('Failed to return item from maintenance.');
  }
};

const confirmDeleteTool = async (item) => {
  const result = await fireSwal({
    title: 'Remove Tool from Inventory?',
    text: `Are you sure you want to remove ${item.name} from the ${effectiveUnit.value} inventory?`,
    icon: 'warning',
    showCancelButton: true,
    confirmButtonColor: '#e11d48',
    cancelButtonColor: '#64748b',
    confirmButtonText: 'Yes, Remove',
    cancelButtonText: 'Cancel',
  });
  if (result.isConfirmed) {
    try {
      await deleteInventoryItem(item.id);
      toast.success(`${item.name} removed from inventory.`);
      await fetchToolsInventory();
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Failed to remove item.');
    }
  }
};

onMounted(() => {
  fetchToolsInventory();
});
</script>
