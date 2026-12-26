<script setup>
import { onMounted, onUnmounted, watch } from 'vue';
import { RouterView } from 'vue-router';
import { useAuthStore } from '@/stores/auth';
import { useOperationsHubStore } from '@/stores/operationsHub';
import { useNotificationsStore } from '@/stores/notifications';
import { useIdleTimeout } from '@/composables/useIdleTimeout';
import IdleTimeoutModal from '@/components/IdleTimeoutModal.vue';
import MaintenanceEvictionModal from '@/components/MaintenanceEvictionModal.vue';
import GlobalNetworkBanner from '@/components/common/GlobalNetworkBanner.vue';
import UniversalToastContainer from '@/components/common/UniversalToastContainer.vue';

const authStore = useAuthStore();
const operationsStore = useOperationsHubStore();
const notificationsStore = useNotificationsStore();
const { isWarningVisible, remainingSeconds, stayLoggedIn, logoutNow } = useIdleTimeout();

watch(
  () => authStore.isAuthenticated,
  (authed) => {
    if (authed) {
      // Load ONLY lightweight work-calendar config at boot; materials catalog loads lazily on demand.
      operationsStore.initWorkCalendarConfig();
    } else {
      operationsStore.resetOperationsHub();
      notificationsStore.reset();
    }
  },
  { immediate: true }
);

onMounted(() => {
  // If user has an active session, start proactive session heartbeat immediately.
  const hasUser = !!(
    authStore.user ||
    (typeof localStorage !== 'undefined' && localStorage.getItem('auth')) ||
    (typeof sessionStorage !== 'undefined' && sessionStorage.getItem('auth'))
  );

  if (hasUser) {
    authStore.startSessionHeartbeat();
  }
});

onUnmounted(() => {
  authStore.stopSessionHeartbeat();
});
</script>

<template>
  <GlobalNetworkBanner />
  <UniversalToastContainer />
  <RouterView />
  <IdleTimeoutModal
    :is-open="isWarningVisible"
    :remaining-seconds="remainingSeconds"
    @stay-logged-in="stayLoggedIn"
    @logout="logoutNow"
  />
  <MaintenanceEvictionModal
    :is-open="authStore.showMaintenanceModal"
    :remaining-seconds="authStore.maintenanceCountdown"
    :message="authStore.maintenanceMessage"
    @logout="authStore.executeEvictionLogout"
  />
</template>