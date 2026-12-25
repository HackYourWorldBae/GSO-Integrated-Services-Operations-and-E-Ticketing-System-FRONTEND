<template>
  <MainLayout>

    <template #header-title>
      <h2 class="text-xl font-bold text-slate-900 tracking-tight truncate">
        SSU Collab Tickets
      </h2>
    </template>

    <template #main-content>
      <div class="space-y-4 animate-fade-in pb-12">
        <CollabTicketsWorkspace
          unit-code="SSU"
          :show-stage-tabs="true"
          assign-route="/admin/ssu/assign-workers"
          :show-dispatch-action="true"
        />
      </div>
    </template>
  </MainLayout>
</template>

<script setup>
import MainLayout from '@/layouts/DashboardPageShell.vue';
import CollabTicketsWorkspace from '@/components/dispatch/CollabTicketsWorkspace.vue';
</script>
