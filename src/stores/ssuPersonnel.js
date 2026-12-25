import { createUnitPersonnelStore } from './createUnitPersonnelStore';

const SSU_FALLBACK_CATEGORIES = [
  { id: 1, unit_id: 3, name: 'Campus Security & Patrol', is_system: 1, services: ['Campus Security / Patrol', 'Incident Report'] },
  { id: 2, unit_id: 3, name: 'Traffic & Parking Control', is_system: 1, services: ['Traffic & Parking Assistance'] },
  { id: 3, unit_id: 3, name: 'Event & Crowd Control', is_system: 1, services: ['Crowd Management / Escort'] },
  { id: 4, unit_id: 3, name: 'Perimeter & Access Control', is_system: 1, services: ['Perimeter Security'] },
  { id: 5, unit_id: 3, name: 'Surveillance & CCTV Monitoring', is_system: 1, services: ['CCTV / Surveillance Check'] },
  { id: 6, unit_id: 3, name: 'Incident Response & Investigation', is_system: 1, services: ['Emergency Response', 'Incident Report'] },
];

export const useSsuPersonnelStore = createUnitPersonnelStore({
  id: 'ssuPersonnel',
  unitCode: 'SSU',
  unitId: 3,
  defaultRole: 'Security Officer',
  defaultTask: 'Security & Collab Dispatch',
  fallbackCategories: SSU_FALLBACK_CATEGORIES,
});
