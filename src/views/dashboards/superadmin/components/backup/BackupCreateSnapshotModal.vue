<template>
      <Teleport to="body">
        <div 
          v-if="showCreateBackupModal" 
          class="fixed inset-0 z-[150] bg-slate-950/75 flex items-center justify-center p-4 sm:p-6 sm:py-10 pointer-events-auto overflow-y-auto animate-fade-in"
          @click.self="$emit('close')"
        >
          <div 
            class="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-8 shadow-2xl border border-slate-200 space-y-6 animate-scale-up max-h-[calc(100dvh-3rem)] sm:max-h-[88vh] overflow-y-auto custom-scrollbar my-auto pointer-events-auto"
            @click.stop
          >
            <div class="flex items-center justify-between">
              <div class="flex items-center gap-3">
                <div class="w-11 h-11 rounded-2xl bg-purple-100 text-purple-700 flex items-center justify-center shrink-0">
                  <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
                  </svg>
                </div>
                <div>
                  <h3 class="text-base font-extrabold text-slate-900">Create System Backup</h3>
                  <p class="text-xs text-slate-500">Database &amp; media assets snapshot</p>
                </div>
              </div>
              <button @click="$emit('close')" class="text-slate-400 hover:text-slate-600 p-2 cursor-pointer">
                <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            <!-- Unified Snapshot Scope Box -->
            <div class="bg-purple-50/70 border border-purple-200 rounded-2xl p-4 text-xs text-purple-950 space-y-2.5">
              <p class="font-bold text-purple-900 flex items-center gap-2">
                <svg class="w-4 h-4 text-purple-600 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <span>Snapshot Package Scope</span>
              </p>
              <div class="grid grid-cols-1 sm:grid-cols-2 gap-2 text-purple-900 font-medium">
                <div class="flex items-center gap-2">
                  <span class="w-1.5 h-1.5 rounded-full bg-purple-600 shrink-0"></span>
                  <span>MySQL database tables</span>
                </div>
                <div class="flex items-center gap-2">
                  <span class="w-1.5 h-1.5 rounded-full bg-purple-600 shrink-0"></span>
                  <span>Uploaded attachments &amp; files</span>
                </div>
                <div class="flex items-center gap-2">
                  <span class="w-1.5 h-1.5 rounded-full bg-purple-600 shrink-0"></span>
                  <span>Local storage archive</span>
                </div>
                <div class="flex items-center gap-2">
                  <span class="w-1.5 h-1.5 rounded-full bg-purple-600 shrink-0"></span>
                  <span>Google Drive sync (if enabled)</span>
                </div>
              </div>
            </div>

            <!-- Snapshot Name / Label field -->
            <div class="space-y-1.5">
              <div class="flex items-center justify-between">
                <label class="block text-xs font-bold text-slate-800 uppercase tracking-wider">
                  Snapshot Name / Label (Optional)
                </label>
                <span class="text-[11px] text-slate-400">Default: Full System Snapshot</span>
              </div>
              <input
                v-model="backupForm.notes"
                type="text"
                placeholder="e.g. Pre-Upgrade Backup, Routine Monthly Archival"
                class="w-full px-4 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-xs text-slate-800 focus:ring-4 focus:ring-purple-500/10 focus:border-purple-500 outline-none"
              />
              <p class="text-[11px] text-slate-400">Leave blank for default auto-numbering (e.g. Full System Snapshot #1).</p>
            </div>

            <!-- Actions -->
            <div class="flex items-center justify-end gap-3 pt-2">
              <button
                @click="$emit('close')"
                type="button"
                class="px-5 py-2.5 rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-100 text-xs font-bold cursor-pointer"
              >
                Cancel
              </button>
              <button
                @click="handleGenerateBackup"
                :disabled="isCreatingBackup"
                type="button"
                class="px-6 py-2.5 rounded-xl bg-purple-700 hover:bg-purple-800 disabled:bg-slate-300 text-white text-xs font-bold uppercase tracking-wider transition-all flex items-center gap-2 cursor-pointer shadow-md"
              >
                <svg v-if="isCreatingBackup" class="animate-spin h-4 w-4 text-white" fill="none" viewBox="0 0 24 24">
                  <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                  <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                <span>{{ isCreatingBackup ? 'Generating...' : 'Start Backup' }}</span>
              </button>
            </div>
          </div>
        </div>
      </Teleport>
</template>

<script setup>
defineProps({
  showCreateBackupModal: Boolean,
  isCreatingBackup: Boolean,
  handleGenerateBackup: { type: Function, required: true },
});

const backupForm = defineModel('backupForm', { type: Object, required: true });

defineEmits(['close']);
</script>
