<template>
  <MainLayout>

    <template #header-title>
      <h2 class="text-xl font-bold text-slate-900 tracking-tight truncate">
        {{ isDirector ? 'SSU Incident Reports Ticket Overview' : 'Under Investigation Reports' }}
      </h2>
    </template>

    <template #main-content>
      <SSU_IncidentWorkspace active-queue="investigating" />
    </template>
  </MainLayout>
</template>

<script setup>
import { computed } from 'vue';
import { useAuthStore } from '@/stores/auth';
import MainLayout from '@/layouts/DashboardPageShell.vue';
import SSU_IncidentWorkspace from '@/components/ssu/SSU_IncidentWorkspace.vue';

const authStore = useAuthStore();
const isDirector = computed(() => authStore.role === 'director' || authStore.role === 'superadmin');
</script>
