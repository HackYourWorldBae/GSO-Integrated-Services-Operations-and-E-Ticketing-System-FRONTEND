<template>
  <div
    class="space-y-4 sm:space-y-6 animate-fade-in"
    :class="[
      isLeau ? 'theme-unit-leau' : 'theme-unit-fgmu',
      embedded ? 'w-full' : 'p-4 sm:p-6 lg:p-8 max-w-[1600px] mx-auto pb-16 min-h-screen'
    ]"
  >
    <!-- Section Header & Sub-Navigation -->
    <div class="bg-white rounded-2xl border border-slate-200/80 shadow-xs p-4 sm:p-5">
      <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h3 class="text-lg sm:text-xl font-bold text-slate-900 tracking-tight flex items-center gap-2">
            <span>Inventory Management</span>
            <span
              class="px-2 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider border"
              :class="isLeau
                ? 'bg-amber-50 text-amber-800 border-amber-200'
                : 'bg-emerald-50 text-emerald-800 border-emerald-200'"
            >
              {{ effectiveUnit }}
            </span>
          </h3>
          <p class="text-xs text-slate-500 font-medium mt-0.5">
            Tools, equipment, and materials stock
          </p>
        </div>

        <div data-tour="inventory-main-tabs" class="inline-flex p-1 rounded-xl bg-slate-100 border border-slate-200/80 shadow-inner self-start sm:self-auto shrink-0">
          <button
            type="button"
            @click="activeTab = 'tools'"
            :class="[
              'px-3.5 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center gap-2 min-h-[40px] touch-manipulation',
              activeTab === 'tools'
                ? 'bg-white text-slate-900 shadow-sm ring-1 ring-slate-900/5'
                : 'text-slate-600 hover:text-slate-900'
            ]"
          >
            <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" :class="activeTab === 'tools' ? 'text-emerald-600' : 'text-slate-400'" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
            <span>Tools &amp; Equipment</span>
            <span
              class="px-2 py-0.5 rounded-full text-[10px] font-bold"
              :class="activeTab === 'tools' ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-200/80 text-slate-600'"
            >
              {{ toolsTotalCount }}
            </span>
          </button>

          <button
            type="button"
            @click="activeTab = 'materials'"
            :class="[
              'px-3.5 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center gap-2 min-h-[40px] touch-manipulation',
              activeTab === 'materials'
                ? 'bg-white text-slate-900 shadow-sm ring-1 ring-slate-900/5'
                : 'text-slate-600 hover:text-slate-900'
            ]"
          >
            <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" :class="activeTab === 'materials' ? 'text-blue-600' : 'text-slate-400'" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
            </svg>
            <span>Materials List</span>
            <span
              class="px-2 py-0.5 rounded-full text-[10px] font-bold"
              :class="activeTab === 'materials' ? 'bg-blue-100 text-blue-800' : 'bg-slate-200/80 text-slate-600'"
            >
              {{ unitMaterialsCount }}
            </span>
          </button>
        </div>
      </div>
    </div>

    <ToolsInventoryTab
      v-show="activeTab === 'tools'"
      :effective-unit="effectiveUnit"
      :is-leau="isLeau"
      :unit-lower="unitLower"
      :can-manage="canManage"
      @count-updated="toolsTotalCount = $event"
    />

    <MaterialsInventoryTab
      v-show="activeTab === 'materials'"
      :effective-unit="effectiveUnit"
      :is-leau="isLeau"
      :can-manage="canManage"
    />
  </div>
</template>

<script setup>
import { ref, computed, watch } from 'vue';
import { useRoute } from 'vue-router';
import { useAuthStore } from '@/stores/auth';
import { useOperationsHubStore } from '@/stores/operationsHub';
import ToolsInventoryTab from './components/ToolsInventoryTab.vue';
import MaterialsInventoryTab from './components/MaterialsInventoryTab.vue';

const props = defineProps({
  unitCode: { type: String, default: '' },
  embedded: { type: Boolean, default: false },
  defaultTab: { type: String, default: 'tools' },
});

const route = useRoute();
const authStore = useAuthStore();
const operationsStore = useOperationsHubStore();

const effectiveUnit = computed(() => {
  if (props.unitCode) return props.unitCode.toUpperCase();
  const path = route.path.toLowerCase();
  if (path.includes('/leau')) return 'LEAU';
  if (path.includes('/fgmu')) return 'FGMU';
  const userUnit = authStore.user?.unit_code || '';
  if (userUnit) return userUnit.toUpperCase();
  return 'FGMU';
});

const isLeau = computed(() => effectiveUnit.value === 'LEAU');
const unitLower = computed(() => effectiveUnit.value.toLowerCase());
const canManage = computed(() => {
  const role = (authStore.role || authStore.user?.role || '').toLowerCase();
  return ['admin', 'staff', 'superadmin', 'director'].includes(role);
});

const activeTab = ref(props.defaultTab === 'materials' ? 'materials' : 'tools');
const toolsTotalCount = ref(0);
const unitMaterialsCount = computed(() => operationsStore.materialsByUnit(effectiveUnit.value).length);

watch(
  () => route.query.tab,
  (newTab) => {
    if (newTab === 'materials' || newTab === 'tools') {
      activeTab.value = newTab;
    }
  },
  { immediate: true }
);
</script>

<style scoped>
.custom-scrollbar::-webkit-scrollbar {
  width: 6px;
  height: 6px;
}
.custom-scrollbar::-webkit-scrollbar-track {
  background: transparent;
}
.custom-scrollbar::-webkit-scrollbar-thumb {
  background: #cbd5e1;
  border-radius: 10px;
}

@keyframes fadeIn {
  from { opacity: 0; transform: translateY(6px); }
  to { opacity: 1; transform: translateY(0); }
}

.animate-fade-in {
  animation: fadeIn 0.3s cubic-bezier(0.16, 1, 0.3, 1) forwards;
}
</style>
