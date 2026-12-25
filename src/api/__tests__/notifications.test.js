import { describe, it, expect, vi, beforeEach } from 'vitest';
import apiClient from '@/api/client';
import {
  fetchNotifications,
  markNotificationRead,
  markAllNotificationsRead,
  clearNotifications,
} from '@/api/notifications';

vi.mock('@/api/client', () => ({
  default: {
    get: vi.fn(),
    post: vi.fn(),
    delete: vi.fn(),
  },
}));

describe('Notifications API Module', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('fetchNotifications calls GET /notifications with optional config', async () => {
    apiClient.get.mockResolvedValueOnce({ data: { notifications: [] } });
    await fetchNotifications();
    expect(apiClient.get).toHaveBeenCalledWith('/notifications');

    apiClient.get.mockResolvedValueOnce({ data: { notifications: [] } });
    const cfg = { params: { unread: 1 } };
    await fetchNotifications(cfg);
    expect(apiClient.get).toHaveBeenCalledWith('/notifications', cfg);
  });

  it('markNotificationRead calls POST /notifications/read/:id', async () => {
    apiClient.post.mockResolvedValueOnce({ data: { status: true } });
    await markNotificationRead(42);
    expect(apiClient.post).toHaveBeenCalledWith('/notifications/read/42');
  });

  it('markAllNotificationsRead calls POST /notifications/read-all', async () => {
    apiClient.post.mockResolvedValueOnce({ data: { status: true } });
    await markAllNotificationsRead();
    expect(apiClient.post).toHaveBeenCalledWith('/notifications/read-all');
  });

  it('clearNotifications calls DELETE /notifications/clear', async () => {
    apiClient.delete.mockResolvedValueOnce({ data: { status: true } });
    await clearNotifications();
    expect(apiClient.delete).toHaveBeenCalledWith('/notifications/clear');
  });
});
