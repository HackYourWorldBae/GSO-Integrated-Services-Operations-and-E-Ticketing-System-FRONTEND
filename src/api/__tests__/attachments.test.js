import { describe, it, expect, vi, beforeEach } from 'vitest';
import apiClient from '@/api/client';
import { fetchAttachmentBlob, uploadTicketAttachments } from '@/api/attachments';

vi.mock('@/api/client', () => ({
  default: {
    get: vi.fn(),
    post: vi.fn(),
  },
}));

describe('Attachments API Module', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('fetchAttachmentBlob forces responseType blob and preserves caller config', async () => {
    apiClient.get.mockResolvedValueOnce({ data: new Blob(['ok']) });
    await fetchAttachmentBlob(99, { cancelable: false });
    expect(apiClient.get).toHaveBeenCalledWith('attachments/99', {
      cancelable: false,
      responseType: 'blob',
    });
  });

  it('uploadTicketAttachments posts formData with optional config', async () => {
    const fd = new FormData();
    apiClient.post.mockResolvedValueOnce({ data: { status: true } });
    await uploadTicketAttachments('FGMU-2026-001', fd);
    expect(apiClient.post).toHaveBeenCalledWith('tickets/FGMU-2026-001/attachments', fd);

    const cfg = { headers: { 'Content-Type': 'multipart/form-data' } };
    apiClient.post.mockResolvedValueOnce({ data: { status: true } });
    await uploadTicketAttachments('FGMU-2026-001', fd, cfg);
    expect(apiClient.post).toHaveBeenCalledWith('tickets/FGMU-2026-001/attachments', fd, cfg);
  });
});
