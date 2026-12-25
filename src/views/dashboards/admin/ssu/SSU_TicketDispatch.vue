<template>
  <MainLayout>

    <template #header-title>
      <h2 class="text-xl font-bold text-slate-900 tracking-tight truncate">
        SSU Operations
      </h2>
    </template>

    <template #main-content>
      <TicketDispatchWorkspace
        unit-code="SSU"
        unit-title="Safety &amp; Security Services Unit"
        :store="ssuStore"
      />
    </template>
  </MainLayout>
</template>

<script setup>
import MainLayout from '@/layouts/DashboardPageShell.vue';
import TicketDispatchWorkspace from '@/components/dispatch/TicketDispatchWorkspace.vue';
import { useSsuPersonnelStore } from '@/stores/ssuPersonnel';

const ssuStore = useSsuPersonnelStore();
</script>
