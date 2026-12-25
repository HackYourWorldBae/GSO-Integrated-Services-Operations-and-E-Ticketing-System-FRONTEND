import { createUnitPersonnelStore } from './createUnitPersonnelStore';

export const useLeauPersonnelStore = createUnitPersonnelStore({
  id: 'leauPersonnel',
  unitCode: 'LEAU',
  unitId: 2,
  defaultRole: 'General',
  defaultTask: 'Landscaping Work',
});
