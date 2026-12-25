<template>
      <Teleport to="body">
        <div 
          v-if="showScheduleModal" 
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
                <div class="w-11 h-11 rounded-2xl bg-indigo-100 text-indigo-700 flex items-center justify-center shrink-0">
                  <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                  </svg>
                </div>
                <div>
                  <h3 class="text-base font-extrabold text-slate-900">Backup Schedule</h3>
                  <p class="text-xs text-slate-500">Configure automated snapshot frequency</p>
                </div>
              </div>
              <button @click="$emit('close')" class="text-slate-400 hover:text-slate-600 p-2 cursor-pointer">
                <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            <!-- Enable / Pause Toggle -->
            <div class="flex items-center justify-between p-4 bg-slate-50 border border-slate-200 rounded-2xl">
              <div>
                <span class="text-xs font-bold text-slate-900 block">Automated Snapshots</span>
                <p class="text-[11px] text-slate-500">Generate database backups on schedule</p>
              </div>
              <button
                type="button"
                role="switch"
                :aria-checked="scheduleForm.enabled"
                @click="scheduleForm.enabled = !scheduleForm.enabled"
                class="relative inline-flex items-center cursor-pointer shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 focus-visible:ring-offset-2 rounded-full p-1 -m-1"
              >
                <div
                  class="w-11 h-6 rounded-full transition-colors duration-200 ease-in-out relative shrink-0"
                  :class="scheduleForm.enabled ? 'bg-emerald-600' : 'bg-slate-300'"
                >
                  <span
                    aria-hidden="true"
                    class="absolute top-[2px] left-[2px] inline-block h-5 w-5 transform rounded-full bg-white shadow-sm ring-0 transition-transform duration-200 ease-in-out"
                    :class="scheduleForm.enabled ? 'translate-x-5' : 'translate-x-0'"
                  />
                </div>
              </button>
            </div>

            <!-- Frequency Selection (Weekly default vs Monthly) -->
            <div class="space-y-2">
              <label class="block text-xs font-bold text-slate-800 uppercase tracking-wider">
                Frequency
              </label>
              <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <!-- Weekly Card -->
                <div
                  @click="scheduleForm.frequency = 'weekly'"
                  class="p-3.5 rounded-2xl border transition-all flex flex-col justify-between gap-1.5 select-none cursor-pointer"
                  :class="{
                    'border-indigo-600 bg-indigo-50/70 ring-2 ring-indigo-500/20 shadow-xs': scheduleForm.frequency === 'weekly',
                    'border-slate-200 bg-white hover:border-slate-300': scheduleForm.frequency !== 'weekly'
                  }"
                >
                  <div class="flex items-center justify-between">
                    <span class="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-indigo-100 text-indigo-700">Recommended</span>
                    <span v-if="scheduleForm.frequency === 'weekly'" class="w-2.5 h-2.5 rounded-full bg-indigo-600"></span>
                  </div>
                  <div>
                    <span class="text-xs font-bold text-slate-900 block">Weekly</span>
                    <p class="text-[10px] text-slate-500 mt-0.5 leading-tight">Full snapshot every 7 days.</p>
                  </div>
                </div>

                <!-- Monthly Card -->
                <div
                  @click="scheduleForm.frequency = 'monthly'"
                  class="p-3.5 rounded-2xl border transition-all flex flex-col justify-between gap-1.5 select-none cursor-pointer"
                  :class="{
                    'border-indigo-600 bg-indigo-50/70 ring-2 ring-indigo-500/20 shadow-xs': scheduleForm.frequency === 'monthly',
                    'border-slate-200 bg-white hover:border-slate-300': scheduleForm.frequency !== 'monthly'
                  }"
                >
                  <div class="flex items-center justify-between">
                    <span class="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-slate-100 text-slate-700">Monthly</span>
                    <span v-if="scheduleForm.frequency === 'monthly'" class="w-2.5 h-2.5 rounded-full bg-indigo-600"></span>
                  </div>
                  <div>
                    <span class="text-xs font-bold text-slate-900 block">Monthly</span>
                    <p class="text-[10px] text-slate-500 mt-0.5 leading-tight">Full snapshot once per month.</p>
                  </div>
                </div>
              </div>
            </div>

            <!-- Schedule Timing Controls -->
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <!-- Day Selection -->
              <div v-if="scheduleForm.frequency === 'weekly'" class="space-y-1.5">
                <label class="block text-xs font-bold text-slate-800 uppercase tracking-wider">
                  Day of Week
                </label>
                <select
                  v-model="scheduleForm.day"
                  class="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-xs font-semibold text-slate-800 focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 outline-none"
                >
                  <option value="Sunday">Sunday</option>
                  <option value="Monday">Monday</option>
                  <option value="Tuesday">Tuesday</option>
                  <option value="Wednesday">Wednesday</option>
                  <option value="Thursday">Thursday</option>
                  <option value="Friday">Friday</option>
                  <option value="Saturday">Saturday</option>
                </select>
              </div>

              <div v-else class="space-y-1.5">
                <label class="block text-xs font-bold text-slate-800 uppercase tracking-wider">
                  Day of Month
                </label>
                <select
                  v-model="scheduleForm.day"
                  class="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-xs font-semibold text-slate-800 focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 outline-none"
                >
                  <option value="1">1st of Month</option>
                  <option value="5">5th of Month</option>
                  <option value="10">10th of Month</option>
                  <option value="15">15th of Month</option>
                  <option value="20">20th of Month</option>
                  <option value="25">25th of Month</option>
                  <option value="28">28th of Month</option>
                </select>
              </div>

              <!-- Time Selection -->
              <div class="space-y-1.5">
                <label class="block text-xs font-bold text-slate-800 uppercase tracking-wider">
                  Execution Time
                </label>
                <input
                  v-model="scheduleForm.time"
                  type="time"
                  class="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-xs font-mono font-semibold text-slate-800 focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 outline-none"
                />
              </div>
            </div>

            <!-- Schedule Status Box -->
            <div class="bg-purple-50/70 border border-purple-200/80 rounded-2xl p-3.5 text-xs space-y-1.5">
              <div class="flex items-center justify-between text-[11px] font-semibold text-purple-900">
                <span>Next Run:</span>
                <span class="font-mono font-bold">{{ schedule.next_run ? formatDate(schedule.next_run) : 'Calculated upon save' }}</span>
              </div>
              <div class="flex items-center justify-between text-[11px] font-semibold text-purple-900">
                <span>Last Run:</span>
                <span class="font-mono">{{ schedule.last_run ? formatDate(schedule.last_run) : 'Never' }}</span>
              </div>
            </div>

            <!-- Actions -->
            <div class="flex items-center justify-between pt-2">
              <button
                @click="handleRunAutoBackup"
                :disabled="isRunningAutoBackup"
                type="button"
                class="px-3.5 py-2 rounded-xl border border-indigo-200 text-indigo-700 hover:bg-indigo-50 text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer"
                title="Run immediate scheduled test"
              >
                <svg v-if="!isRunningAutoBackup" class="w-3.5 h-3.5 text-indigo-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z" />
                </svg>
                <svg v-else class="animate-spin h-3.5 w-3.5 text-indigo-600" fill="none" viewBox="0 0 24 24">
                  <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                  <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                <span>{{ isRunningAutoBackup ? 'Running...' : 'Run Test Now' }}</span>
              </button>

              <div class="flex items-center gap-2">
                <button
                  @click="$emit('close')"
                  type="button"
                  class="px-4 py-2.5 rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-100 text-xs font-bold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  @click="handleSaveSchedule"
                  :disabled="isSavingSchedule"
                  type="button"
                  class="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-300 text-white text-xs font-bold uppercase tracking-wider transition-all flex items-center gap-2 cursor-pointer shadow-md"
                >
                  <svg v-if="isSavingSchedule" class="animate-spin h-4 w-4 text-white" fill="none" viewBox="0 0 24 24">
                    <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                    <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  <span>{{ isSavingSchedule ? 'Saving...' : 'Save Schedule' }}</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </Teleport>
</template>

<script setup>
defineProps({
  showScheduleModal: Boolean,
  schedule: { type: Object, required: true },
  isRunningAutoBackup: Boolean,
  isSavingSchedule: Boolean,
  formatDate: { type: Function, required: true },
  handleRunAutoBackup: { type: Function, required: true },
  handleSaveSchedule: { type: Function, required: true },
});

const scheduleForm = defineModel('scheduleForm', { type: Object, required: true });

defineEmits(['close']);
</script>
