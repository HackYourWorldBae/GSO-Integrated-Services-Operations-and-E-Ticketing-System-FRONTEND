<template>
  <UnitArchivesWorkspace
    unit-code="LEAU"
    :unit-id="2"
    :services="LEAU_SERVICES"
    search-placeholder="Search Full Ticket Number (e.g. LEAU-TIC-18-2026)"
    :enable-borrowing-details="true"
  />
</template>

<script setup>
import UnitArchivesWorkspace from '@/components/dashboards/UnitArchivesWorkspace.vue';
import { LEAU_SERVICES } from '@/constants/services';
</script>
