import { createUnitPersonnelStore } from './createUnitPersonnelStore';

export const useFgmuPersonnelStore = createUnitPersonnelStore({
  id: 'fgmuPersonnel',
  unitCode: 'FGMU',
  unitId: 1,
  defaultRole: 'General',
  defaultTask: 'Facilities Maintenance Work',
});
