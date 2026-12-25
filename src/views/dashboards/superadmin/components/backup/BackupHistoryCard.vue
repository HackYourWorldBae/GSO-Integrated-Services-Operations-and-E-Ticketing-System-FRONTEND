<template>
        <!-- Backup History Table Card -->
        <div data-tour="backup-table-card" class="bg-white rounded-2xl sm:rounded-3xl border border-slate-200/90 shadow-sm overflow-hidden">
          <div class="p-5 sm:p-6 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <div class="flex items-center gap-2.5">
                <h3 class="text-base font-extrabold text-slate-900">Backup History</h3>
                <span v-if="backups.length > 0" class="px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-100 text-slate-700 border border-slate-200">
                  {{ backups.length }} / 5 Slots
                </span>
              </div>
              <p class="text-xs text-slate-500">Database snapshots available for recovery and download (5-slot rolling pool)</p>
            </div>
            
            <button
              @click="handleManualRefresh"
              :disabled="isLoading"
              class="self-start sm:self-auto px-3.5 py-2 rounded-xl border border-slate-200 text-slate-600 hover:text-slate-900 hover:bg-slate-50 text-xs font-semibold flex items-center gap-2 cursor-pointer active:scale-95 disabled:opacity-50"
            >
              <svg :class="{ 'animate-spin text-purple-600': isLoading }" class="w-4 h-4 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
              </svg>
              <span>{{ isLoading ? 'Refreshing...' : 'Refresh' }}</span>
            </button>
          </div>

          <!-- Loading State Skeleton -->
          <div v-if="isLoading" class="p-8 space-y-4">
            <div v-for="i in 3" :key="i" class="h-14 bg-slate-100 rounded-xl animate-pulse"></div>
          </div>

          <!-- Empty State -->
          <div v-else-if="backups.length === 0" class="p-12 text-center">
            <div class="w-16 h-16 rounded-2xl bg-slate-50 border border-slate-200 flex items-center justify-center text-slate-400 mx-auto mb-4">
              <svg class="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M4 7v10c0 2 1 3 3 3h10c2 0 3-1 3-3V7c0-2-1-3-3-3H7C5 4 4 5 4 7zm0 4h16M8 4v4m8-4v4" />
              </svg>
            </div>
            <h4 class="text-base font-bold text-slate-800">No backups generated yet</h4>
            <p class="text-xs text-slate-500 max-w-sm mx-auto mt-1 mb-5">Create your first database snapshot to safeguard your system data.</p>
            <button
              @click="handleCreateBackup"
              class="px-5 py-2.5 rounded-xl bg-slate-900 hover:bg-emerald-600 text-white text-xs font-bold transition-all shadow-xs"
            >
              Generate First Backup
            </button>
          </div>

          <!-- Backups Table -->
          <div v-else class="overflow-x-auto">
            <table class="w-full text-left border-collapse">
              <thead>
                <tr class="bg-slate-50/75 border-b border-slate-200/60 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  <th class="py-3.5 px-6">Snapshot</th>
                  <th class="py-3.5 px-4">Size</th>
                  <th class="py-3.5 px-4">Storage</th>
                  <th class="py-3.5 px-4">Created Date</th>
                  <th class="py-3.5 px-4">Created By</th>
                  <th class="py-3.5 px-6 text-right">Actions</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-slate-100 text-sm">
                <tr v-for="(item, index) in backups" :key="item.id" class="hover:bg-slate-50/60 transition-colors">
                  <!-- Snapshot Info -->
                  <td class="py-4 px-6">
                    <div class="flex items-center gap-3">
                      <!-- Snapshot Number Tile -->
                      <div
                        class="w-10 h-10 rounded-xl border flex flex-col items-center justify-center shrink-0 select-none shadow-2xs transition-colors"
                        :class="index === 0
                          ? 'bg-emerald-50 border-emerald-300 text-emerald-700'
                          : (index >= 4 || (index === backups.length - 1 && backups.length >= 5))
                            ? 'bg-amber-50 border-amber-300 text-amber-800'
                            : 'bg-slate-50 border-slate-200 text-slate-700'"
                        :title="index === 0 ? 'Snapshot #1: Most recent backup' : (index >= 4 || (index === backups.length - 1 && backups.length >= 5)) ? 'Snapshot #5: Oldest snapshot in 5-slot retention pool (recycled next)' : `Snapshot #${index + 1}`"
                      >
                        <span class="text-[9px] uppercase tracking-wider font-extrabold leading-none" :class="index === 0 ? 'text-emerald-600' : 'text-slate-400'">SNAP</span>
                        <span class="text-xs font-black leading-none mt-0.5">#{{ index + 1 }}</span>
                      </div>

                      <div class="min-w-0">
                        <div class="flex items-center gap-2 flex-wrap">
                          <!-- User-Friendly Snapshot Name -->
                          <span class="font-bold text-slate-900 text-sm">
                            {{ getFriendlySnapshotName(item, index) }}
                          </span>

                          <!-- Latest Badge -->
                          <span
                            v-if="index === 0"
                            class="px-1.5 py-0.5 rounded text-[10px] font-sans font-black uppercase tracking-wider bg-emerald-600 text-white shadow-2xs"
                          >
                            LATEST
                          </span>

                          <!-- Oldest Slot Recycling Alert Badge -->
                          <span
                            v-else-if="index >= 4 || (index === backups.length - 1 && backups.length >= 5)"
                            class="px-1.5 py-0.5 rounded text-[10px] font-sans font-bold uppercase tracking-wider border bg-amber-50 text-amber-800 border-amber-300"
                            title="Oldest 5th snapshot: automatically recycled when a new snapshot is created"
                          >
                            Oldest (Recycled Next)
                          </span>

                          <!-- Category Badge (shown only if not full) -->
                          <span
                            v-if="item.backup_category && item.backup_category !== 'full'"
                            class="px-1.5 py-0.5 rounded text-[10px] font-sans font-bold uppercase tracking-wider border"
                            :class="{
                              'bg-emerald-100 text-emerald-700 border-emerald-200': item.backup_category === 'media',
                              'bg-blue-100 text-blue-700 border-blue-200': item.backup_category === 'database'
                            }"
                          >
                            {{ item.backup_category === 'media' ? 'Media' : 'Database' }}
                          </span>

                          <!-- Automated Type Badge (shown only when scheduled) -->
                          <span
                            v-if="item.backup_type === 'scheduled'"
                            class="px-1.5 py-0.5 rounded text-[10px] font-sans font-bold uppercase tracking-wider border inline-flex items-center gap-1 bg-indigo-50 text-indigo-700 border-indigo-200"
                            title="Automated scheduled snapshot"
                          >
                            <svg class="w-3 h-3 text-indigo-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                            <span>Auto</span>
                          </span>
                        </div>

                        <!-- Technical Filename & Optional Custom Note Subtitle -->
                        <div class="flex items-center gap-2 text-[11px] text-slate-400 font-mono mt-0.5 flex-wrap">
                          <span class="truncate max-w-[220px] sm:max-w-xs text-slate-500" :title="item.file_name">
                            {{ item.file_name }}
                          </span>
                          <template v-if="hasCustomNote(item)">
                            <span class="text-slate-300 font-sans">•</span>
                            <span class="font-sans text-slate-600 italic truncate max-w-xs" :title="item.notes">
                              "{{ item.notes }}"
                            </span>
                          </template>
                        </div>
                      </div>
                    </div>
                  </td>

                  <!-- Size -->
                  <td class="py-4 px-4 font-semibold text-slate-700 text-xs whitespace-nowrap">
                    {{ formatBytes(item.file_size_bytes) }}
                  </td>

                  <!-- Storage Badges (Local + Drive) -->
                  <td class="py-4 px-4 whitespace-nowrap">
                    <div class="flex flex-col gap-1 text-xs">
                      <!-- Onsite / Local Badge -->
                      <div class="flex items-center gap-1.5 font-medium">
                        <span class="w-2 h-2 rounded-full shrink-0" :class="item.local_exists ? 'bg-emerald-500' : 'bg-rose-500'"></span>
                        <span :class="item.local_exists ? 'text-slate-700' : 'text-rose-600'">
                          {{ item.local_exists ? 'Local' : 'Missing' }}
                        </span>
                      </div>

                      <!-- Cloud / Drive Badge -->
                      <div class="flex items-center gap-1.5 font-medium">
                        <template v-if="item.google_drive_status === 'uploaded'">
                          <span class="w-2 h-2 rounded-full bg-blue-500 shrink-0"></span>
                          <a
                            v-if="item.google_drive_link"
                            :href="item.google_drive_link"
                            target="_blank"
                      rel="noopener noreferrer"
                            class="text-blue-600 hover:text-blue-800 hover:underline inline-flex items-center gap-1"
                          >
                            <span>Drive</span>
                            <svg class="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                            </svg>
                          </a>
                          <span v-else class="text-blue-600">Drive</span>
                        </template>
                        <template v-else-if="item.google_drive_status === 'pending'">
                          <span class="w-2 h-2 rounded-full bg-amber-500 shrink-0"></span>
                          <span class="text-amber-600">Syncing...</span>
                        </template>
                        <template v-else-if="item.google_drive_status === 'failed'">
                          <span class="w-2 h-2 rounded-full bg-rose-400 shrink-0"></span>
                          <span class="text-rose-500 text-[11px]" :title="item.google_drive_error">Sync Failed</span>
                        </template>
                        <template v-else>
                          <span class="w-2 h-2 rounded-full bg-slate-300 shrink-0"></span>
                          <span class="text-slate-400 text-[11px]">No Cloud</span>
                        </template>
                      </div>
                    </div>
                  </td>

                  <!-- Created Date -->
                  <td class="py-4 px-4 text-xs text-slate-600 font-medium whitespace-nowrap">
                    {{ formatDate(item.created_at) }}
                  </td>

                  <!-- Creator -->
                  <td class="py-4 px-4 whitespace-nowrap">
                    <span class="text-xs font-semibold text-slate-800">{{ item.creator_name || 'System Admin' }}</span>
                    <p v-if="item.creator_email && item.creator_email !== 'root'" class="text-[10px] text-slate-400 font-mono">{{ item.creator_email }}</p>
                  </td>

                  <!-- Actions Dropdown / Group -->
                  <td class="py-4 px-6 text-right whitespace-nowrap">
                    <div class="flex items-center justify-end gap-1.5">
                      <!-- Download -->
                      <button
                        @click="handleDownload(item)"
                        title="Download SQL File"
                        class="p-2 rounded-lg text-slate-600 hover:text-emerald-700 hover:bg-emerald-50 transition-colors cursor-pointer"
                      >
                        <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                        </svg>
                      </button>

                      <!-- Retry Sync to Drive if not uploaded -->
                      <button
                        v-if="item.google_drive_status !== 'uploaded'"
                        @click="handleSyncDrive(item)"
                        :disabled="isSyncingDriveId === item.id"
                        title="Sync to Google Drive"
                        class="p-2 rounded-lg text-slate-600 hover:text-blue-700 hover:bg-blue-50 transition-colors cursor-pointer disabled:opacity-50"
                      >
                        <svg :class="{ 'animate-spin': isSyncingDriveId === item.id }" class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M9 19l3 3m0 0l3-3m-3 3V10" />
                        </svg>
                      </button>

                      <!-- Restore Button -->
                      <button
                        @click="openRestoreModal(item)"
                        title="Restore Database from Snapshot"
                        class="px-2.5 py-1.5 rounded-lg bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-200 text-xs font-bold transition-colors flex items-center gap-1 cursor-pointer"
                      >
                        <svg class="w-3.5 h-3.5 text-amber-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                        </svg>
                        <span>Restore</span>
                      </button>

                      <!-- Delete -->
                      <button
                        @click="handleDelete(item)"
                        title="Delete Backup"
                        class="p-2 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 transition-colors cursor-pointer"
                      >
                        <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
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
</template>

<script setup>
defineProps({
  backups: { type: Array, default: () => [] },
  isLoading: Boolean,
  isSyncingDriveId: { type: [String, Number, null], default: null },
  formatBytes: { type: Function, required: true },
  formatDate: { type: Function, required: true },
  getFriendlySnapshotName: { type: Function, required: true },
  handleCreateBackup: { type: Function, required: true },
  handleDelete: { type: Function, required: true },
  handleDownload: { type: Function, required: true },
  handleManualRefresh: { type: Function, required: true },
  handleSyncDrive: { type: Function, required: true },
  hasCustomNote: { type: Function, required: true },
  openRestoreModal: { type: Function, required: true },
});
</script>
