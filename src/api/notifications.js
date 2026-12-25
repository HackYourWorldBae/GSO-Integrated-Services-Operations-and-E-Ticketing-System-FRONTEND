import apiClient from './client';

/**
 * Notifications API Module
 */
export const fetchNotifications = (config) =>
  config !== undefined ? apiClient.get('/notifications', config) : apiClient.get('/notifications');

export const markNotificationRead = (notificationId) =>
  apiClient.post(`/notifications/read/${notificationId}`);

export const markAllNotificationsRead = () =>
  apiClient.post('/notifications/read-all');

export const clearNotifications = () =>
  apiClient.delete('/notifications/clear');
