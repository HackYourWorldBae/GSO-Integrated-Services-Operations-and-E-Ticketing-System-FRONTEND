<template>
  <Teleport to="body">
    <div
      v-if="selectedLogForDetail"
      class="fixed inset-0 z-[150] overflow-y-auto bg-slate-950/75 flex items-center justify-center p-3 sm:p-6 pointer-events-auto animate-fade-in"
      @click.self="closeLogDetailModal"
    >
      <div
        class="my-auto bg-white rounded-2xl sm:rounded-3xl border border-slate-200 shadow-2xl max-w-lg w-full p-5 sm:p-6 animate-scale-up space-y-4 max-h-[calc(100dvh-2rem)] sm:max-h-[88vh] overflow-y-auto custom-scrollbar pointer-events-auto"
        @click.stop
      >
        <!-- Modal Header -->
        <div class="flex items-start justify-between gap-3 pb-3 border-b border-slate-100">
          <div class="flex items-center gap-2.5 min-w-0">
            <div class="p-2.5 rounded-xl bg-purple-50 text-purple-700 shrink-0">
              <svg class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
            </div>
            <div class="min-w-0">
              <h3 class="text-base font-extrabold text-slate-900 tracking-tight truncate">
                {{ formatLogEventName(selectedLogForDetail.event_type) }}
              </h3>
              <p class="text-[11px] text-slate-400 font-mono truncate">
                Entry #{{ selectedLogForDetail.id }} · {{ selectedLogForDetail.event_type }}
              </p>
            </div>
          </div>
          <button
            type="button"
            @click="closeLogDetailModal"
            class="p-2 rounded-xl text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors cursor-pointer shrink-0"
            aria-label="Close log details"
          >
            <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <!-- Event Classification, Severity & Timestamp -->
        <div class="grid grid-cols-2 gap-3 p-3.5 rounded-2xl bg-slate-50 border border-slate-200/80 text-xs">
          <div>
            <div class="text-[10px] font-bold uppercase tracking-wider text-slate-400">Event &amp; Severity</div>
            <div class="mt-1 flex items-center gap-1.5 flex-wrap">
              <span
                class="px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider border inline-flex items-center"
                :class="getLogBadgeClass(selectedLogForDetail.event_type)"
              >
                {{ formatLogEventName(selectedLogForDetail.event_type) }}
              </span>
              <span
                v-if="selectedLogForDetail.severity"
                class="px-1.5 py-0.5 rounded text-[9px] font-black uppercase tracking-wider border"
                :class="getSeverityBadgeClass(selectedLogForDetail.severity)"
              >
                {{ selectedLogForDetail.severity }}
              </span>
            </div>
          </div>
          <div>
            <div class="text-[10px] font-bold uppercase tracking-wider text-slate-400">Recorded At</div>
            <div class="text-xs font-bold text-slate-800 mt-1 font-mono">
              {{ formatDate(selectedLogForDetail.created_at) }}
            </div>
          </div>
          <div>
            <div class="text-[10px] font-bold uppercase tracking-wider text-slate-400">Initiated By</div>
            <div class="text-xs font-bold text-slate-800 mt-0.5 truncate">{{ actorDisplayName }}</div>
            <div v-if="selectedLogForDetail.actor_email" class="text-[11px] font-mono text-slate-500 truncate">
              {{ selectedLogForDetail.actor_email }}
            </div>
          </div>
          <div>
            <div class="text-[10px] font-bold uppercase tracking-wider text-slate-400">Network IP</div>
            <div class="text-xs font-mono font-bold text-slate-700 mt-0.5">
              {{ selectedLogForDetail.ip_address || '—' }}
            </div>
          </div>
        </div>

        <!-- Operation Outcome & Description -->
        <div class="p-3.5 rounded-2xl bg-white border border-slate-200 space-y-1 shadow-2xs">
          <div class="text-[10px] font-bold uppercase tracking-wider text-slate-400">Details</div>
          <p class="text-xs text-slate-800 leading-relaxed font-medium whitespace-pre-wrap">
            {{ selectedLogForDetail.details || 'No additional details logged.' }}
          </p>
        </div>

        <!-- Environment Summary -->
        <div
          v-if="selectedLogForDetail.device_summary"
          class="p-3 rounded-2xl bg-slate-50 border border-slate-200 text-xs text-slate-600"
        >
          <span class="text-[10px] font-bold uppercase tracking-wider text-slate-400 block mb-0.5">Environment</span>
          <span class="font-mono text-[11px]">{{ selectedLogForDetail.device_summary }}</span>
        </div>

        <!-- Structured Metadata Chips + Raw JSON Toggle -->
        <div v-if="parsedMetadata" class="space-y-2.5">
          <div v-if="metadataEntries.length > 0" class="flex flex-wrap gap-1.5">
            <div
              v-for="item in metadataEntries"
              :key="item.key"
              class="px-2.5 py-1 rounded-xl bg-slate-100 border border-slate-200 text-[11px]"
            >
              <span class="font-bold text-slate-500 capitalize">{{ item.key }}:</span>
              <span class="font-mono font-bold text-slate-800 ml-1">{{ item.value }}</span>
            </div>
          </div>

          <div>
            <button
              type="button"
              @click="showRawMetadata = !showRawMetadata"
              class="text-[11px] font-bold text-purple-700 hover:underline cursor-pointer"
            >
              {{ showRawMetadata ? 'Hide Raw Metadata JSON' : 'Show Raw Metadata JSON' }}
            </button>
            <pre
              v-if="showRawMetadata"
              class="mt-2 p-3 rounded-xl bg-slate-900 text-slate-200 font-mono text-xs overflow-auto max-h-40"
            >{{ JSON.stringify(parsedMetadata, null, 2) }}</pre>
          </div>
        </div>

        <!-- Modal Footer -->
        <div class="pt-3 border-t border-slate-100 flex justify-end">
          <button
            @click="closeLogDetailModal"
            type="button"
            class="px-5 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold transition-all cursor-pointer shadow-sm active:scale-95"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  </Teleport>
</template>

<script setup>
import { ref, computed, watch } from 'vue';

const props = defineProps({
  selectedLogForDetail: { type: Object, default: null },
  closeLogDetailModal: { type: Function, required: true },
  formatDate: { type: Function, required: true },
  formatLogEventName: { type: Function, required: true },
  getLogBadgeClass: { type: Function, required: true },
});

const showRawMetadata = ref(false);

watch(
  () => props.selectedLogForDetail?.id,
  () => {
    showRawMetadata.value = false;
  }
);

const actorDisplayName = computed(() => {
  const log = props.selectedLogForDetail;
  if (!log) return 'System';
  const joined = [log.actor_first_name, log.actor_last_name].filter(Boolean).join(' ').trim();
  return joined || log.actor_name || 'System / Automation';
});

const parsedMetadata = computed(() => {
  const raw = props.selectedLogForDetail?.metadata;
  if (!raw) return null;
  if (typeof raw === 'object') return raw;
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
});

const metadataEntries = computed(() => {
  const m = parsedMetadata.value;
  if (!m || typeof m !== 'object') return [];
  if (Array.isArray(m)) {
    return m.length > 0 ? [{ key: 'Items', value: m.join(', ') }] : [];
  }
  return Object.entries(m).map(([k, v]) => ({
    key: k.replace(/_/g, ' '),
    value: typeof v === 'object' ? JSON.stringify(v) : String(v),
  }));
});

const getSeverityBadgeClass = (severity) => {
  if (severity === 'critical') return 'bg-rose-50 text-rose-700 border-rose-200';
  if (severity === 'warning') return 'bg-amber-50 text-amber-800 border-amber-200';
  if (severity === 'notice') return 'bg-blue-50 text-blue-700 border-blue-200';
  return 'bg-slate-100 text-slate-600 border-slate-200';
};
</script>
