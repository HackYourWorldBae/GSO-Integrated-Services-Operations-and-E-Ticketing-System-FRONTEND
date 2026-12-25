import { describe, it, expect, vi, beforeEach } from 'vitest';
import apiClient from '@/api/client';
import {
  fetchOperationsConfig,
  fetchOperationsMaterials,
  createOperationsMaterial,
  updateOperationsMaterial,
  deleteOperationsMaterial,
  adjustOperationsMaterialQuantity,
  createHoliday,
  updateHoliday,
  deleteHoliday,
  updateWorkingHours,
} from '@/api/operations';

vi.mock('@/api/client', () => ({
  default: {
    get: vi.fn(),
    post: vi.fn(),
    patch: vi.fn(),
    delete: vi.fn(),
  },
}));

describe('Operations API Module', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('fetches config and materials', async () => {
    apiClient.get.mockResolvedValue({ data: { status: true } });

    await fetchOperationsConfig();
    expect(apiClient.get).toHaveBeenCalledWith('operations/config');

    const cfg = { cancelable: false };
    await fetchOperationsConfig(cfg);
    expect(apiClient.get).toHaveBeenCalledWith('operations/config', cfg);

    await fetchOperationsMaterials({ unit_code: 'FGMU' });
    expect(apiClient.get).toHaveBeenCalledWith('operations/materials', { params: { unit_code: 'FGMU' } });
  });

  it('performs material CRUD and stock adjustments', async () => {
    apiClient.post.mockResolvedValue({ data: { status: true } });
    apiClient.patch.mockResolvedValue({ data: { status: true } });
    apiClient.delete.mockResolvedValue({ data: { status: true } });

    await createOperationsMaterial({ name: 'Pipe' });
    expect(apiClient.post).toHaveBeenCalledWith('operations/materials', { name: 'Pipe' });

    await updateOperationsMaterial(7, { name: 'Copper Pipe' });
    expect(apiClient.patch).toHaveBeenCalledWith('operations/materials/7', { name: 'Copper Pipe' });

    await adjustOperationsMaterialQuantity(7, { quantity_available: 12 });
    expect(apiClient.patch).toHaveBeenCalledWith('operations/materials/7/adjust-quantity', { quantity_available: 12 });

    await deleteOperationsMaterial(7);
    expect(apiClient.delete).toHaveBeenCalledWith('operations/materials/7');
  });

  it('performs holiday CRUD and updates working hours', async () => {
    apiClient.post.mockResolvedValue({ data: { status: true } });
    apiClient.patch.mockResolvedValue({ data: { status: true } });
    apiClient.delete.mockResolvedValue({ data: { status: true } });

    await createHoliday({ name: 'Foundation Day' });
    expect(apiClient.post).toHaveBeenCalledWith('operations/holidays', { name: 'Foundation Day' });

    await updateHoliday(3, { name: 'BSU Foundation Day' });
    expect(apiClient.patch).toHaveBeenCalledWith('operations/holidays/3', { name: 'BSU Foundation Day' });

    await deleteHoliday(3);
    expect(apiClient.delete).toHaveBeenCalledWith('operations/holidays/3');

    await updateWorkingHours({ work_start_time: '08:00' });
    expect(apiClient.post).toHaveBeenCalledWith('operations/working-hours', { work_start_time: '08:00' });
  });
});
