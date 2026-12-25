<template>
  <UnitArchivesWorkspace
    unit-code="FGMU"
    :unit-id="1"
    :services="FGMU_SERVICES"
    search-placeholder="Search Full Ticket Number (e.g. FGMU-TIC-42-2026)"
    :enable-job-request-form="true"
  />
</template>

<script setup>
import UnitArchivesWorkspace from '@/components/dashboards/UnitArchivesWorkspace.vue';
import { FGMU_SERVICES } from '@/constants/services';
</script>
