import { describe, it, expect, vi, beforeEach } from 'vitest';
import { setActivePinia, createPinia } from 'pinia';
import { createUnitPersonnelStore } from '@/stores/createUnitPersonnelStore';
import {
  fetchPersonnelByUnit,
  fetchPersonnelCategories,
  createPersonnel,
  updatePersonnelStatus,
} from '@/api/personnel';

vi.mock('@/api/personnel', () => ({
  fetchPersonnelByUnit: vi.fn(),
  fetchPersonnelCategories: vi.fn(),
  createPersonnelCategory: vi.fn(),
  updatePersonnelCategory: vi.fn(),
  deletePersonnelCategory: vi.fn(),
  createPersonnel: vi.fn(),
  createPersonnelAccount: vi.fn(),
  updatePersonnel: vi.fn(),
  deletePersonnel: vi.fn(),
  updatePersonnelStatus: vi.fn(),
}));

describe('createUnitPersonnelStore factory', () => {
  beforeEach(() => {
    setActivePinia(createPinia());
    vi.clearAllMocks();
  });

  it('fetches personnel, maps statuses, and groups by specialty', async () => {
    fetchPersonnelByUnit.mockResolvedValueOnce({
      data: {
        data: {
          personnel: [
            { id: 1, name: 'Juan Dela Cruz', specialty: 'Plumbing', status: 'available', assignments: [] },
            { id: 2, name: 'Maria Santos', specialty: 'Plumbing', status: 'working', assigned_ticket_id: 'FGMU-001', assignments: [] },
            { id: 3, name: 'Pedro Reyes', specialty: 'Electrical', status: 'on_leave', assignments: [] },
          ],
        },
      },
    });

    const useStore = createUnitPersonnelStore({ id: 'testFgmu', unitCode: 'FGMU', unitId: 1 });
    const store = useStore();
    await store.fetchPersonnel();

    expect(fetchPersonnelByUnit).toHaveBeenCalledWith('FGMU');
    expect(store.personnel).toHaveLength(3);
    expect(store.personnel[0].status).toBe('Available');
    expect(store.personnel[1].status).toBe('Working');
    expect(store.personnel[2].status).toBe('On Leave');
    expect(store.groupedPersonnel.Plumbing).toHaveLength(2);
    expect(store.groupedPersonnel.Electrical).toHaveLength(1);
  });

  it('uses fallbackCategories when configured and API returns empty or fails', async () => {
    fetchPersonnelCategories.mockResolvedValueOnce({ data: { data: { categories: [] } } });
    const useWithFallback = createUnitPersonnelStore({
      id: 'testWithFallback',
      unitCode: 'SSU',
      unitId: 3,
      fallbackCategories: [{ id: 1, name: 'Security', services: ['Patrol'] }],
    });
    const storeWithFallback = useWithFallback();
    await storeWithFallback.fetchCategories();
    expect(storeWithFallback.categories).toEqual([{ id: 1, name: 'Security', services: ['Patrol'] }]);

    fetchPersonnelCategories.mockResolvedValueOnce({ data: { data: { categories: [] } } });
    const useNoFallback = createUnitPersonnelStore({ id: 'testNoFallback', unitCode: 'LEAU', unitId: 2 });
    const storeNoFallback = useNoFallback();
    await storeNoFallback.fetchCategories();
    expect(storeNoFallback.categories).toEqual([]);
  });

  it('builds formatted full name and optional credentials in addPersonnel', async () => {
    createPersonnel.mockResolvedValueOnce({ data: { status: true } });
    fetchPersonnelByUnit.mockResolvedValueOnce({ data: { data: { personnel: [] } } });

    const useStore = createUnitPersonnelStore({ id: 'testAdd', unitCode: 'FGMU', unitId: 1 });
    const store = useStore();
    await store.addPersonnel({
      firstName: 'Ana',
      middleInitial: 'M',
      lastName: 'Rizal',
      nameExtension: 'Jr.',
      specialty: 'Carpentry',
      createAccount: true,
      email: 'ana@bsu.edu.ph',
      password: 'secret',
    });

    expect(createPersonnel).toHaveBeenCalledWith({
      unit_id: 1,
      name: 'Ana M. Rizal Jr.',
      first_name: 'Ana',
      middle_initial: 'M',
      last_name: 'Rizal',
      name_extension: 'Jr.',
      specialty: 'Carpentry',
      create_account: true,
      username: 'ana@bsu.edu.ph',
      password: 'secret',
    });
  });

  it('toggles status for Available/On Leave workers and ignores Working workers', async () => {
    updatePersonnelStatus.mockResolvedValueOnce({ data: { status: true } });
    const useStore = createUnitPersonnelStore({ id: 'testToggle', unitCode: 'FGMU', unitId: 1 });
    const store = useStore();
    store.personnel = [
      { id: 10, status: 'Available' },
      { id: 11, status: 'Working' },
    ];

    await store.toggleWorkerStatus(10);
    expect(updatePersonnelStatus).toHaveBeenCalledWith(10, 'on_leave');
    expect(store.personnel[0].status).toBe('On Leave');

    await store.toggleWorkerStatus(11);
    expect(updatePersonnelStatus).toHaveBeenCalledTimes(1);
    expect(store.personnel[1].status).toBe('Working');
  });

  it('prioritizes emergency assignments and syncs legacy assignment fields on assign/unassign', () => {
    const useStore = createUnitPersonnelStore({ id: 'testAssign', unitCode: 'FGMU', unitId: 1 });
    const store = useStore();
    store.personnel = [{ id: 5, status: 'Available', assignments: [] }];

    store.assignWorker(5, 'TKT-1', '2026-12-25', 'Routine');
    store.assignWorker(5, 'TKT-URG', '2026-12-24', 'Emergency Repair', true);

    expect(store.personnel[0].assignedTicket).toBe('TKT-URG');
    expect(store.personnel[0].nextAssignmentId).toBe('TKT-1');

    store.unassignWorker(5, 'TKT-URG');
    expect(store.personnel[0].assignedTicket).toBe('TKT-1');
    expect(store.personnel[0].nextAssignment).toBeNull();
  });
});
