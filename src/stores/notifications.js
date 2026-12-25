import { defineStore } from 'pinia';
import { ref, shallowRef } from 'vue';
import {
  fetchNotifications as fetchNotificationsApi,
  markNotificationRead,
  markAllNotificationsRead,
  clearNotifications as clearNotificationsApi,
} from '@/api/notifications';
import { playNotificationSound } from '@/utils/sound';
import { createVisibilityAwarePoller } from '@/utils/pollingHelpers';

const NOTIFICATIONS_POLL_MS = 60000; // Ultra-lightweight 60s interval for Intel i3 / 4GB RAM

export const useNotificationsStore = defineStore('notifications', () => {
  const notifications = shallowRef([]);
  const unreadCount = ref(0);
  const isLoading = ref(false);

  let isFetching = false;
  let hasInitialLoaded = false;
  let poller = null;

  const fetchNotifications = async () => {
    if (isFetching) return;
    isFetching = true;
    isLoading.value = !hasInitialLoaded;

    try {
      const prevCount = unreadCount.value;
      // cancelable: false ensures rapid route changes inside the persistent layout
      // never cancel background notification refreshes.
      const response = await fetchNotificationsApi({ cancelable: false });
      if (response.data?.data) {
        notifications.value = response.data.data.notifications || [];
        const newCount = response.data.data.unread_count || 0;
        unreadCount.value = newCount;

        if (hasInitialLoaded && newCount > prevCount) {
          playNotificationSound();
        }
        hasInitialLoaded = true;
      }
    } catch (error) {
      if (error?.code === 'ERR_CANCELED' || error?.name === 'CanceledError' || error?.name === 'AbortError') return;
      console.error('Failed to fetch notifications:', error);
    } finally {
      isFetching = false;
      isLoading.value = false;
    }
  };

  const markRead = async (notif) => {
    if (!notif || notif.is_read != 0) return;
    // Immutable replacement so shallowRef triggers reactive update cleanly
    notifications.value = notifications.value.map((n) =>
      n.id === notif.id ? { ...n, is_read: 1 } : n
    );
    unreadCount.value = Math.max(0, unreadCount.value - 1);
    try {
      await markNotificationRead(notif.id);
    } catch (e) {
      console.error('Failed to mark read:', e);
    }
  };

  const markAllAsRead = async () => {
    unreadCount.value = 0;
    notifications.value = notifications.value.map((n) => ({ ...n, is_read: 1 }));
    try {
      await markAllNotificationsRead();
    } catch (error) {
      console.error('Failed to mark all as read:', error);
    } finally {
      fetchNotifications();
    }
  };

  const clearRead = async () => {
    notifications.value = notifications.value.filter((n) => n.is_read == 0);
    try {
      await clearNotificationsApi();
    } catch (error) {
      console.error('Failed to clear notifications:', error);
    } finally {
      fetchNotifications();
    }
  };

  const startPolling = () => {
    if (poller) return;
    fetchNotifications();
    poller = createVisibilityAwarePoller(fetchNotifications, NOTIFICATIONS_POLL_MS, {
      focusCooldownMs: 3000,
    });
  };

  const stopPolling = () => {
    if (poller) {
      poller.stop();
      poller = null;
    }
    isFetching = false;
  };

  const reset = () => {
    stopPolling();
    notifications.value = [];
    unreadCount.value = 0;
    hasInitialLoaded = false;
  };

  return {
    notifications,
    unreadCount,
    isLoading,
    fetchNotifications,
    markRead,
    markAllAsRead,
    clearRead,
    startPolling,
    stopPolling,
    reset,
  };
});
