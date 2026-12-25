<template>
  <template v-if="inPersistentLayout">
    <!-- Wait until Main_Dashboard_Layout has mounted target nodes before teleporting -->
    <Teleport v-if="hasHeaderTitle && layoutReady" to="#layout-header-title-slot">
      <slot name="header-title" />
    </Teleport>

    <slot name="main-content">
      <slot />
    </slot>

    <Teleport v-if="hasModalOverlay && layoutReady" to="#layout-modal-overlay-slot">
      <slot name="modal-overlay" />
    </Teleport>
  </template>

  <!-- Standalone fallback (e.g., isolated component tests outside router) -->
  <div v-else class="w-full">
    <div v-if="hasHeaderTitle" class="mb-4">
      <slot name="header-title" />
    </div>
    <slot name="main-content">
      <slot />
    </slot>
    <slot name="modal-overlay" />
  </div>
</template>

<script setup>
import { inject, computed, useSlots, onBeforeUnmount, onMounted, ref } from 'vue';

const inPersistentLayout = inject('inPersistentLayout', false);
const layoutReady = inject('persistentLayoutReady', ref(false));
const registerHeaderTitle = inject('registerHeaderTitle', null);
const slots = useSlots();

const hasHeaderTitle = computed(() => Boolean(slots['header-title']));
const hasModalOverlay = computed(() => Boolean(slots['modal-overlay']));

let unregisterTitle = null;
onMounted(() => {
  if (inPersistentLayout && hasHeaderTitle.value && typeof registerHeaderTitle === 'function') {
    unregisterTitle = registerHeaderTitle();
  }
});

onBeforeUnmount(() => {
  if (typeof unregisterTitle === 'function') {
    unregisterTitle();
    unregisterTitle = null;
  }
});
</script>
