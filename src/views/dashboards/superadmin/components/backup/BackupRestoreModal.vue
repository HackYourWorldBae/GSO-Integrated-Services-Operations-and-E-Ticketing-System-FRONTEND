<template>
      <Teleport to="body">
        <div 
          v-if="selectedBackupForRestore" 
          class="fixed inset-0 z-[150] bg-slate-950/75 flex items-center justify-center p-4 sm:p-6 sm:py-10 pointer-events-auto overflow-y-auto animate-fade-in"
          @click.self="closeRestoreModal"
        >
          <div 
            class="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-8 shadow-2xl border border-slate-200 space-y-6 animate-scale-up max-h-[calc(100dvh-3rem)] sm:max-h-[88vh] overflow-y-auto custom-scrollbar my-auto pointer-events-auto"
            @click.stop
          >
            <div class="flex items-center gap-3 text-red-600">
              <div class="w-10 h-10 rounded-xl bg-red-100 flex items-center justify-center shrink-0">
                <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                </svg>
              </div>
              <div>
                <h3 class="text-base font-extrabold text-slate-900 tracking-tight">Restore Database State</h3>
                <p class="text-xs text-red-600 font-semibold">Rollback to selected snapshot</p>
              </div>
            </div>

            <div class="bg-red-50 border border-red-200/80 rounded-2xl p-3.5 text-xs text-red-950 space-y-2 leading-relaxed">
              <p class="text-slate-700">Restoring will overwrite current database records and media files with snapshot state:</p>
              <div class="p-3 bg-white/95 rounded-xl border border-red-200 flex items-center justify-between gap-3 shadow-2xs">
                <div class="min-w-0">
                  <div class="flex items-center gap-2 flex-wrap">
                    <span class="font-extrabold text-slate-900 text-sm">
                      {{ getFriendlySnapshotName(selectedBackupForRestore, getBackupIndex(selectedBackupForRestore)) }}
                    </span>
                    <span class="px-2 py-0.5 rounded text-[10px] font-bold bg-slate-100 text-slate-700 border border-slate-200">
                      #{{ getBackupIndex(selectedBackupForRestore) + 1 }}
                    </span>
                    <span 
                      v-if="backups[0]?.id === selectedBackupForRestore.id" 
                      class="px-2 py-0.5 rounded text-[10px] font-sans font-black bg-emerald-600 text-white uppercase tracking-wider"
                    >
                      LATEST
                    </span>
                  </div>
                  <p class="font-mono text-[11px] text-slate-500 font-normal truncate mt-1">
                    {{ selectedBackupForRestore.file_name }}
                  </p>
                </div>
              </div>
            </div>

            <!-- Storage Source Selection -->
            <div class="space-y-2">
              <label class="block text-xs font-bold text-slate-700 uppercase tracking-wider">
                Storage Source
              </label>
              <div class="grid grid-cols-1 sm:grid-cols-3 gap-2">
                <!-- Auto Prefer Latest Card -->
                <div
                  @click="$emit('update:restoreStorageSource', 'auto')"
                  class="p-3 rounded-2xl border transition-all flex flex-col justify-between gap-1.5 select-none cursor-pointer"
                  :class="{
                    'border-purple-500 bg-purple-50/80 ring-2 ring-purple-500/20 shadow-xs': restoreStorageSource === 'auto',
                    'border-slate-200 bg-white hover:border-slate-300': restoreStorageSource !== 'auto'
                  }"
                >
                  <div class="flex items-center justify-between">
                    <span class="text-[10px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded bg-purple-100 text-purple-700">Auto</span>
                    <span v-if="restoreStorageSource === 'auto'" class="w-2 h-2 rounded-full bg-purple-600"></span>
                  </div>
                  <div>
                    <span class="text-xs font-bold text-slate-900 block">Auto-Resolve</span>
                    <p class="text-[10px] text-slate-500 mt-0.5 leading-tight">Restores newest copy.</p>
                  </div>
                </div>

                <!-- Local Onsite Storage Card -->
                <div
                  @click="selectedBackupForRestore.local_exists ? $emit('update:restoreStorageSource', 'local') : null"
                  class="p-3 rounded-2xl border transition-all flex flex-col justify-between gap-1.5 select-none"
                  :class="{
                    'border-emerald-500 bg-emerald-50/70 ring-2 ring-emerald-500/20 cursor-pointer shadow-xs': restoreStorageSource === 'local' && selectedBackupForRestore.local_exists,
                    'border-slate-200 bg-white hover:border-slate-300 cursor-pointer': restoreStorageSource !== 'local' && selectedBackupForRestore.local_exists,
                    'border-slate-200/60 bg-slate-50 opacity-50 cursor-not-allowed': !selectedBackupForRestore.local_exists
                  }"
                >
                  <div class="flex items-center justify-between">
                    <span class="text-[10px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded bg-emerald-100 text-emerald-700">Local</span>
                    <span v-if="restoreStorageSource === 'local' && selectedBackupForRestore.local_exists" class="w-2 h-2 rounded-full bg-emerald-500"></span>
                  </div>
                  <div>
                    <span class="text-xs font-bold text-slate-900 block">Onsite Disk</span>
                    <p class="text-[10px] text-slate-500 mt-0.5 leading-tight">
                      {{ selectedBackupForRestore.local_exists ? 'Fastest, from local disk.' : 'Local file missing.' }}
                    </p>
                  </div>
                </div>

                <!-- Google Drive Cloud Card -->
                <div
                  @click="selectedBackupForRestore.google_drive_status === 'uploaded' ? $emit('update:restoreStorageSource', 'google_drive') : null"
                  class="p-3 rounded-2xl border transition-all flex flex-col justify-between gap-1.5 select-none"
                  :class="{
                    'border-blue-500 bg-blue-50/70 ring-2 ring-blue-500/20 cursor-pointer shadow-xs': restoreStorageSource === 'google_drive' && selectedBackupForRestore.google_drive_status === 'uploaded',
                    'border-slate-200 bg-white hover:border-slate-300 cursor-pointer': restoreStorageSource !== 'google_drive' && selectedBackupForRestore.google_drive_status === 'uploaded',
                    'border-slate-200/60 bg-slate-50 opacity-50 cursor-not-allowed': selectedBackupForRestore.google_drive_status !== 'uploaded'
                  }"
                >
                  <div class="flex items-center justify-between">
                    <span class="text-[10px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded bg-blue-100 text-blue-700">Cloud</span>
                    <span v-if="restoreStorageSource === 'google_drive' && selectedBackupForRestore.google_drive_status === 'uploaded'" class="w-2 h-2 rounded-full bg-blue-500"></span>
                  </div>
                  <div>
                    <span class="text-xs font-bold text-slate-900 block">Google Drive</span>
                    <p class="text-[10px] text-slate-500 mt-0.5 leading-tight">
                      {{ selectedBackupForRestore.google_drive_status === 'uploaded' ? 'Download from Drive.' : 'Not synced to Drive.' }}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <!-- Maintenance Mode & Eviction Countdown Requirement -->
            <!-- STATE 1: Maintenance Inactive -->
            <div v-if="!maintenance?.active" class="bg-red-50/90 border border-red-300 rounded-2xl p-3.5 text-xs text-red-950 space-y-2.5">
              <div class="flex items-center justify-between gap-2 flex-wrap">
                <div class="flex items-center gap-2 font-bold text-red-900">
                  <svg class="w-4 h-4 text-red-600 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                  </svg>
                  <span>Maintenance Mode Required</span>
                </div>
                <span class="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-red-200 text-red-800">
                  Prerequisite
                </span>
              </div>
              <p class="text-slate-700">
                Maintenance mode must be active to disconnect users and prevent database writes during restoration.
              </p>
              <div class="flex items-center gap-2 pt-0.5 flex-wrap">
                <button
                  type="button"
                  @click="handleActivateMaintenance"
                  :disabled="isUpdatingMaintenance"
                  class="px-3.5 py-1.5 rounded-xl bg-red-600 hover:bg-red-700 disabled:bg-slate-300 text-white font-bold text-xs cursor-pointer shadow-xs transition-all flex items-center gap-1.5"
                >
                  <svg v-if="isUpdatingMaintenance" class="animate-spin h-3.5 w-3.5 text-white" fill="none" viewBox="0 0 24 24">
                    <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                    <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  <span>{{ isUpdatingMaintenance ? 'Activating...' : `Activate Maintenance (${maintenanceForm.countdown_seconds || 30}s)` }}</span>
                </button>
                <button
                  type="button"
                  @click="openMaintenancePrecautionModal"
                  class="px-3 py-1.5 rounded-xl border border-red-200 hover:bg-red-100/60 text-red-800 font-bold text-xs cursor-pointer transition-all"
                >
                  Customize Notice
                </button>
              </div>
            </div>

            <!-- STATE 2: Maintenance Active but Eviction Countdown Running -->
            <div v-else-if="evictionCountdownRemaining > 0" class="bg-amber-50 border border-amber-300 rounded-2xl p-3.5 text-xs text-amber-950 space-y-2.5">
              <div class="flex items-center justify-between gap-2 flex-wrap">
                <div class="flex items-center gap-2 font-bold text-amber-900">
                  <span class="relative flex h-2.5 w-2.5">
                    <span class=" absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75"></span>
                    <span class="relative inline-flex rounded-full h-2.5 w-2.5 bg-amber-500"></span>
                  </span>
                  <span>Disconnecting Users</span>
                </div>
                <div class="flex items-center gap-1.5 px-2.5 py-0.5 rounded-full font-mono font-bold text-xs bg-amber-200 text-amber-900 border border-amber-300">
                  <svg class="w-3.5 h-3.5 text-amber-700 animate-spin" fill="none" viewBox="0 0 24 24">
                    <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                    <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  <span>{{ evictionCountdownRemaining }}s remaining</span>
                </div>
              </div>
              <p class="text-amber-900">
                User sessions are being closed. Restoration will unlock once the countdown completes.
              </p>
              <div class="w-full bg-amber-200/60 rounded-full h-1.5 overflow-hidden">
                <div
                  class="bg-amber-600 h-1.5 rounded-full transition-all duration-1000 ease-linear"
                  :style="{ width: `${Math.max(0, Math.min(100, ((evictionCountdownTotal - evictionCountdownRemaining) / evictionCountdownTotal) * 100))}%` }"
                ></div>
              </div>
            </div>

            <!-- STATE 3: Maintenance Active & Eviction Finished (Safe to Restore) -->
            <div v-else class="bg-emerald-50 border border-emerald-300 rounded-2xl p-3 text-xs text-emerald-950 space-y-1.5">
              <div class="flex items-center justify-between gap-2 flex-wrap">
                <div class="flex items-center gap-2 font-bold text-emerald-900">
                  <svg class="w-4 h-4 text-emerald-600 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7" />
                  </svg>
                  <span>Safe for Restoration</span>
                </div>
                <div class="flex items-center gap-2">
                  <span class="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-emerald-200 text-emerald-800">
                    Ready
                  </span>
                  <button
                    type="button"
                    @click="confirmDeactivateMaintenance"
                    :disabled="isUpdatingMaintenance"
                    class="px-2 py-0.5 rounded-lg border border-emerald-300 hover:bg-emerald-100 text-emerald-800 font-bold text-[10px] cursor-pointer transition-all"
                  >
                    {{ isUpdatingMaintenance ? 'Updating...' : 'Deactivate' }}
                  </button>
                </div>
              </div>
              <p class="text-emerald-900/90 text-[11px]">
                Non-admin sessions are disconnected. Concurrent access is blocked.
              </p>
            </div>

            <!-- Safety Confirmation Input -->
            <div class="space-y-1.5">
              <div class="flex items-center justify-between">
                <label class="block text-xs font-bold text-slate-700 uppercase tracking-wider">
                  Type <span class="text-red-600 font-mono font-bold">CONFIRM RESTORE</span> to proceed:
                </label>
                <span
                  v-if="isRestoreConfirmationValid"
                  class="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200"
                >
                  <svg class="w-3 h-3 text-emerald-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7" />
                  </svg>
                  Verified
                </span>
              </div>
              <input
                :value="restoreConfirmationInput"
                @input="$emit('update:restoreConfirmationInput', $event.target.value.toUpperCase())"
                type="text"
                placeholder="CONFIRM RESTORE"
                class="w-full px-4 py-2.5 bg-slate-50 border rounded-xl text-sm font-mono font-bold text-slate-800 focus:ring-4 focus:ring-red-500/10 focus:border-red-500 outline-none uppercase transition-all"
                :class="{
                  'border-emerald-400 bg-emerald-50/20 ring-2 ring-emerald-500/20': isRestoreConfirmationValid,
                  'border-slate-300': !isRestoreConfirmationValid
                }"
                :disabled="isRestoring"
              />
              <p v-if="!maintenance?.active" class="text-[11px] text-red-600 font-semibold flex items-center gap-1">
                <svg class="w-3.5 h-3.5 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                </svg>
                Activate maintenance mode to unlock restoration.
              </p>
              <p v-else-if="evictionCountdownRemaining > 0" class="text-[11px] text-amber-600 font-semibold flex items-center gap-1">
                <svg class="w-3.5 h-3.5 animate-spin shrink-0" fill="none" viewBox="0 0 24 24">
                  <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                  <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                Waiting for user eviction ({{ evictionCountdownRemaining }}s remaining)...
              </p>
            </div>

            <!-- Modal Action Buttons -->
            <div class="flex items-center justify-end gap-3 pt-2">
              <button
                @click="closeRestoreModal"
                :disabled="isRestoring"
                type="button"
                class="px-5 py-2.5 rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-100 text-xs font-bold cursor-pointer disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                @click="executeRestore"
                :disabled="!canExecuteRestore"
                type="button"
                class="px-6 py-2.5 rounded-xl bg-red-600 hover:bg-red-700 disabled:bg-slate-300 disabled:text-slate-500 text-white text-xs font-bold uppercase tracking-wider transition-all flex items-center gap-2 cursor-pointer disabled:cursor-not-allowed shadow-md"
              >
                <svg v-if="isRestoring" class="animate-spin h-4 w-4 text-white" fill="none" viewBox="0 0 24 24">
                  <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                  <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                <svg v-else-if="!maintenance?.active" class="w-4 h-4 text-slate-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                </svg>
                <svg v-else-if="evictionCountdownRemaining > 0" class="w-4 h-4 animate-spin text-slate-500" fill="none" viewBox="0 0 24 24">
                  <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                  <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                <span>
                  {{
                    isRestoring
                      ? 'Restoring System...'
                      : (!maintenance?.active
                        ? 'Maintenance Mode Required'
                        : (evictionCountdownRemaining > 0
                          ? `Evicting Users (${evictionCountdownRemaining}s)...`
                          : (!isRestoreConfirmationValid
                            ? 'Type CONFIRM RESTORE to Enable'
                            : (restoreStorageSource === 'google_drive' ? 'Restore from Drive' : 'Restore from Local Disk'))))
                  }}
                </span>
              </button>
            </div>
          </div>
        </div>
      </Teleport>
</template>

<script setup>
defineProps({
  backups: { type: Array, default: () => [] },
  canExecuteRestore: Boolean,
  evictionCountdownRemaining: { type: Number, default: 0 },
  evictionCountdownTotal: { type: Number, default: 0 },
  isRestoreConfirmationValid: Boolean,
  isRestoring: Boolean,
  isUpdatingMaintenance: Boolean,
  maintenance: { type: Object, required: true },
  maintenanceForm: { type: Object, required: true },
  restoreConfirmationInput: { type: String, default: '' },
  restoreStorageSource: { type: String, default: 'snapshot' },
  selectedBackupForRestore: { type: Object, default: null },
  closeRestoreModal: { type: Function, required: true },
  confirmDeactivateMaintenance: { type: Function, required: true },
  executeRestore: { type: Function, required: true },
  getBackupIndex: { type: Function, required: true },
  getFriendlySnapshotName: { type: Function, required: true },
  handleActivateMaintenance: { type: Function, required: true },
  openMaintenancePrecautionModal: { type: Function, required: true },
});

defineEmits(['update:restoreStorageSource', 'update:restoreConfirmationInput']);
</script>
