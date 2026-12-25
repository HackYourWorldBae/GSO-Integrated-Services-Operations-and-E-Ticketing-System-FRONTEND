<template>
      <Teleport to="body">
        <div 
          v-if="showMaintenancePrecautionModal" 
          class="fixed inset-0 z-[150] bg-slate-950/75 flex items-center justify-center p-4 sm:p-6 sm:py-10 pointer-events-auto overflow-y-auto animate-fade-in"
          @click.self="$emit('close')"
        >
          <div 
            class="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-8 shadow-2xl border border-slate-200 space-y-6 animate-scale-up max-h-[calc(100dvh-3rem)] sm:max-h-[88vh] overflow-y-auto custom-scrollbar my-auto pointer-events-auto"
            @click.stop
          >
            <!-- Header -->
            <div class="flex items-center justify-between">
              <div class="flex items-center gap-3">
                <div class="w-11 h-11 rounded-2xl bg-amber-100 border border-amber-200 text-amber-700 flex items-center justify-center shrink-0">
                  <svg class="w-5 h-5 animate-pulse" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                  </svg>
                </div>
                <div>
                  <h3 class="text-base font-extrabold text-slate-900">Maintenance Mode Settings</h3>
                  <p class="text-xs text-slate-500">User eviction and lockout controls</p>
                </div>
              </div>
              <button @click="$emit('close')" class="text-slate-400 hover:text-slate-600 p-2 cursor-pointer">
                <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            <!-- Precautionary Explanations -->
            <div class="p-3.5 rounded-2xl bg-amber-50 border border-amber-200 text-xs text-amber-950 space-y-2 leading-relaxed">
              <p class="font-bold text-amber-900">
                When Maintenance Mode is activated:
              </p>
              <ul class="list-disc list-inside space-y-1 text-slate-700">
                <li>Active users will receive a notice and countdown timer before logout.</li>
                <li>Public sign-in is disabled during maintenance.</li>
                <li>System Admin access remains active for database maintenance and recovery.</li>
              </ul>
            </div>

            <!-- Maintenance Notice Message -->
            <div class="space-y-1.5">
              <label class="block text-xs font-bold text-slate-800 uppercase tracking-wider">
                Announcement Notice
              </label>
              <textarea
                v-model="maintenanceForm.message"
                rows="3"
                placeholder="The website is currently undergoing emergency database restoration and maintenance. Please check back shortly."
                class="w-full px-4 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-xs text-slate-800 focus:ring-4 focus:ring-amber-500/10 focus:border-amber-500 outline-none resize-none leading-relaxed"
              ></textarea>
            </div>

            <!-- Countdown Seconds Selector -->
            <div class="space-y-1.5">
              <label class="block text-xs font-bold text-slate-800 uppercase tracking-wider">
                Eviction Countdown Duration
              </label>
              <div class="grid grid-cols-4 gap-2">
                <button
                  v-for="dur in [15, 30, 60, 120]"
                  :key="dur"
                  type="button"
                  @click="maintenanceForm.countdown_seconds = dur"
                  :class="maintenanceForm.countdown_seconds === dur ? 'bg-amber-600 text-white font-black shadow-xs' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'"
                  class="py-2 rounded-xl text-xs font-bold transition-all cursor-pointer text-center"
                >
                  {{ dur }}s
                </button>
              </div>
              <p class="text-[11px] text-slate-400">Grace period before active user sessions are disconnected.</p>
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
                @click="handleActivateMaintenance"
                :disabled="isUpdatingMaintenance"
                type="button"
                class="px-6 py-2.5 rounded-xl bg-amber-600 hover:bg-amber-700 disabled:bg-slate-300 text-white text-xs font-bold uppercase tracking-wider transition-all flex items-center gap-2 cursor-pointer shadow-md"
              >
                <svg v-if="isUpdatingMaintenance" class="animate-spin h-4 w-4 text-white" fill="none" viewBox="0 0 24 24">
                  <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                  <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                <span>{{ isUpdatingMaintenance ? 'Activating...' : 'Activate Maintenance' }}</span>
              </button>
            </div>
          </div>
        </div>
      </Teleport>
</template>

<script setup>
defineProps({
  showMaintenancePrecautionModal: Boolean,
  isUpdatingMaintenance: Boolean,
  handleActivateMaintenance: { type: Function, required: true },
});

const maintenanceForm = defineModel('maintenanceForm', { type: Object, required: true });

defineEmits(['close']);
</script>
