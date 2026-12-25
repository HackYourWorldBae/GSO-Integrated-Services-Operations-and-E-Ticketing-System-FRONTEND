import { defineStore } from 'pinia';
import {
  fetchOperationsConfig,
  fetchOperationsMaterials,
  createOperationsMaterial,
  updateOperationsMaterial,
  deleteOperationsMaterial,
  adjustOperationsMaterialQuantity,
  createHoliday as apiCreateHoliday,
  updateHoliday as apiUpdateHoliday,
  deleteHoliday as apiDeleteHoliday,
  updateWorkingHours as apiUpdateWorkingHours,
} from '@/api/operations';
import { configureWorkCalendar } from '@/utils/workCalendar';
import { COMMON_MATERIALS } from '@/constants/materials';

export const useOperationsHubStore = defineStore('operationsHub', {
  state: () => ({
    workingHours: {
      work_start_time: '08:00',
      work_end_time: '17:00',
      lunch_start_time: '12:00',
      lunch_end_time: '13:00',
      standard_daily_hours: 8.0,
      daily_continuation_enabled: true,
      continuation_start_time: '08:00',
      continuation_cutoff_time: '17:00',
      lunch_break_enabled: true,
      morning_break_enabled: false,
      morning_break_start: '10:00',
      morning_break_end: '10:15',
      afternoon_break_enabled: false,
      afternoon_break_start: '15:00',
      afternoon_break_end: '15:15',
      exclude_weekends: true,
      exclude_saturday: true,
      exclude_sunday: true,
    },
    holidays: [],
    materials: [...COMMON_MATERIALS],
    categories: {
      FGMU: [],
      LEAU: [],
    },
    isLoading: false,
    isSaving: false,
    isInitialized: false,
    isConfigInitialized: false,
    isMaterialsLoaded: false,
  }),

  getters: {
    fgmuMaterials: (state) => {
      const list = state.materials.filter(m => (m.unit_code || '').toUpperCase() === 'FGMU');
      return list.length > 0 ? list : COMMON_MATERIALS.filter(m => m.unit_code === 'FGMU');
    },

    leauMaterials: (state) => {
      const list = state.materials.filter(m => (m.unit_code || '').toUpperCase() === 'LEAU');
      return list.length > 0 ? list : COMMON_MATERIALS.filter(m => m.unit_code === 'LEAU');
    },

    materialsByUnit: (state) => (unit = 'ALL') => {
      const norm = String(unit || 'ALL').toUpperCase().trim();
      if (norm === 'FGMU') {
        const list = state.materials.filter(m => (m.unit_code || '').toUpperCase() === 'FGMU');
        return list.length > 0 ? list : COMMON_MATERIALS.filter(m => m.unit_code === 'FGMU');
      }
      if (norm === 'LEAU') {
        const list = state.materials.filter(m => (m.unit_code || '').toUpperCase() === 'LEAU');
        return list.length > 0 ? list : COMMON_MATERIALS.filter(m => m.unit_code === 'LEAU');
      }
      return state.materials.length > 0 ? state.materials : COMMON_MATERIALS;
    },

    materialNamesByUnit: (state) => (unit = 'ALL') => {
      const norm = String(unit || 'ALL').toUpperCase().trim();
      let source = state.materials;
      if (norm === 'FGMU') {
        source = state.materials.filter(m => (m.unit_code || '').toUpperCase() === 'FGMU');
        if (source.length === 0) source = COMMON_MATERIALS.filter(m => m.unit_code === 'FGMU');
      } else if (norm === 'LEAU') {
        source = state.materials.filter(m => (m.unit_code || '').toUpperCase() === 'LEAU');
        if (source.length === 0) source = COMMON_MATERIALS.filter(m => m.unit_code === 'LEAU');
      } else {
        if (source.length === 0) source = COMMON_MATERIALS;
      }
      return source.map(m => m.name).sort();
    },

    categoriesByUnit: (state) => (unit = 'ALL') => {
      const norm = String(unit || 'ALL').toUpperCase().trim();
      let source = state.materials;
      if (norm === 'FGMU' || norm === 'LEAU') {
        source = state.materials.filter(m => (m.unit_code || '').toUpperCase() === norm);
      }
      if (source.length === 0) {
        source = norm === 'ALL' ? COMMON_MATERIALS : COMMON_MATERIALS.filter(m => m.unit_code === norm);
      }
      return Array.from(new Set(source.map(m => m.category).filter(Boolean))).sort();
    },

    getMaterialInfo: (state) => (name, unit = 'ALL') => {
      if (!name) return null;
      const target = String(name).toLowerCase().trim();
      const norm = String(unit || 'ALL').toUpperCase().trim();

      let pool = state.materials;
      if (norm === 'FGMU' || norm === 'LEAU') {
        const filtered = pool.filter(m => (m.unit_code || '').toUpperCase() === norm);
        if (filtered.length > 0) pool = filtered;
      }

      const match = pool.find(m => (m.name || '').toLowerCase() === target) ||
                    COMMON_MATERIALS.find(m => (m.name || '').toLowerCase() === target);
      return match || null;
    },

    getDefaultUnit: (state) => (name, unit = 'ALL') => {
      if (!name) return 'pcs';
      const target = String(name).toLowerCase().trim();
      const norm = String(unit || 'ALL').toUpperCase().trim();

      let pool = state.materials;
      if (norm === 'FGMU' || norm === 'LEAU') {
        const filtered = pool.filter(m => (m.unit_code || '').toUpperCase() === norm);
        if (filtered.length > 0) pool = filtered;
      }

      const match = pool.find(m => (m.name || '').toLowerCase() === target) ||
                    COMMON_MATERIALS.find(m => (m.name || '').toLowerCase() === target);
      return match?.unit || 'pcs';
    },

    getDefaultPrice: (state) => (name, unit = 'ALL') => {
      if (!name) return 0;
      const target = String(name).toLowerCase().trim();
      const norm = String(unit || 'ALL').toUpperCase().trim();

      let pool = state.materials;
      if (norm === 'FGMU' || norm === 'LEAU') {
        const filtered = pool.filter(m => (m.unit_code || '').toUpperCase() === norm);
        if (filtered.length > 0) pool = filtered;
      }

      const match = pool.find(m => (m.name || '').toLowerCase() === target) ||
                    COMMON_MATERIALS.find(m => (m.name || '').toLowerCase() === target);
      return match?.default_price ? Number(match.default_price) : 0;
    },
  },

  actions: {
    resetOperationsHub() {
      this.isInitialized = false;
      this.isConfigInitialized = false;
      this.isMaterialsLoaded = false;
      this.holidays = [];
      this.materials = [...COMMON_MATERIALS];
      this.categories = { FGMU: [], LEAU: [] };
      this.workingHours = {
        work_start_time: '08:00',
        work_end_time: '17:00',
        lunch_start_time: '12:00',
        lunch_end_time: '13:00',
        standard_daily_hours: 8.0,
        daily_continuation_enabled: true,
        continuation_start_time: '08:00',
        continuation_cutoff_time: '17:00',
        lunch_break_enabled: true,
        morning_break_enabled: false,
        morning_break_start: '10:00',
        morning_break_end: '10:15',
        afternoon_break_enabled: false,
        afternoon_break_start: '15:00',
        afternoon_break_end: '15:15',
        exclude_weekends: true,
        exclude_saturday: true,
        exclude_sunday: true,
      };
    },

    /**
     * Lightweight boot init: loads ONLY working hours & holidays config
     * (skips downloading full materials catalog for non-material roles).
     */
    async initWorkCalendarConfig(forceRefresh = false) {
      if (this.isConfigInitialized && !forceRefresh) return;
      try {
        const configRes = await fetchOperationsConfig();
        const cfg = configRes?.data?.data;
        if (cfg) {
          if (cfg.working_hours) {
            this.workingHours = { ...this.workingHours, ...cfg.working_hours };
          }
          if (Array.isArray(cfg.holidays)) {
            this.holidays = cfg.holidays;
          }
          configureWorkCalendar({
            ...this.workingHours,
            holidays: this.holidays,
          });
          this.isConfigInitialized = true;
        }
      } catch (err) {
        console.warn('Could not sync work calendar config from backend, using baseline defaults:', err);
      }
    },

    /**
     * Lazy loader for the materials catalog (called only by inventory/dispatch/material views).
     */
    async ensureMaterialsCatalogLoaded(forceRefresh = false) {
      if (this.isMaterialsLoaded && !forceRefresh) return;
      try {
        const materialsRes = await fetchOperationsMaterials({ unit: 'ALL' });
        const mData = materialsRes?.data?.data;
        if (mData) {
          if (Array.isArray(mData.materials) && mData.materials.length > 0) {
            this.materials = mData.materials;
          }
          if (mData.categories) {
            this.categories = mData.categories;
          }
          this.isMaterialsLoaded = true;
        }
      } catch (err) {
        console.warn('Could not load materials catalog from backend, using baseline defaults:', err);
      }
    },

    /**
     * Initializes the central operations configuration from the backend.
     * Kept intact for material views and existing tests.
     */
    async initOperationsHub(forceRefresh = false) {
      if (this.isInitialized && !forceRefresh) return;
      this.isLoading = true;
      try {
        const [configRes, materialsRes] = await Promise.allSettled([
          fetchOperationsConfig(),
          fetchOperationsMaterials({ unit: 'ALL' }),
        ]);

        const configOk = configRes.status === 'fulfilled' && !!configRes.value?.data?.data;
        const materialsOk = materialsRes.status === 'fulfilled' && !!materialsRes.value?.data?.data;

        if (configOk) {
          const cfg = configRes.value.data.data;
          if (cfg.working_hours) {
            this.workingHours = { ...this.workingHours, ...cfg.working_hours };
          }
          if (Array.isArray(cfg.holidays)) {
            this.holidays = cfg.holidays;
          }
          this.isConfigInitialized = true;
        }

        if (materialsOk) {
          const mData = materialsRes.value.data.data;
          if (Array.isArray(mData.materials) && mData.materials.length > 0) {
            this.materials = mData.materials;
          }
          if (mData.categories) {
            this.categories = mData.categories;
          }
          this.isMaterialsLoaded = true;
        }

        // Synchronize workCalendar.js calculations with the loaded config
        configureWorkCalendar({
          ...this.workingHours,
          holidays: this.holidays,
        });

        // Only mark initialized when both endpoints succeeded so 401/offline boots retry after login
        this.isInitialized = configOk && materialsOk;
      } catch (err) {
        console.warn('Could not sync operations config from backend, using baseline defaults:', err);
      } finally {
        this.isLoading = false;
      }
    },

    /**
     * Fetch materials catalog from API
     */
    async fetchMaterials(unit = 'ALL', search = '', category = '') {
      try {
        const params = { unit };
        if (search) params.search = search;
        if (category) params.category = category;
        const res = await fetchOperationsMaterials(params);
        if (res.data?.data?.materials) {
          if (unit === 'ALL' && !search && !category) {
            this.materials = res.data.data.materials;
          }
          return res.data.data.materials;
        }
      } catch (err) {
        console.error('Failed to fetch materials:', err);
      }
      return this.materialsByUnit(unit);
    },

    /**
     * Create a new material
     */
    async saveMaterial(materialData) {
      this.isSaving = true;
      try {
        const res = await createOperationsMaterial(materialData);
        if (res.data?.data) {
          const created = res.data.data;
          const idx = this.materials.findIndex(m => m.id === created.id);
          if (idx !== -1) {
            this.materials[idx] = created;
          } else {
            this.materials.unshift(created);
          }
          return { success: true, material: created, message: res.data.message };
        }
        return { success: false, message: 'Invalid server response' };
      } catch (err) {
        const msg = err.response?.data?.message || 'Failed to save material';
        return { success: false, message: msg };
      } finally {
        this.isSaving = false;
      }
    },

    /**
     * Update an existing material
     */
    async updateMaterial(id, materialData) {
      this.isSaving = true;
      try {
        const res = await updateOperationsMaterial(id, materialData);
        if (res.data?.data) {
          const updated = res.data.data;
          const idx = this.materials.findIndex(m => m.id === id);
          if (idx !== -1) {
            this.materials[idx] = { ...this.materials[idx], ...updated };
          }
          return { success: true, material: updated, message: res.data.message };
        }
        return { success: false, message: 'Invalid response' };
      } catch (err) {
        const msg = err.response?.data?.message || 'Failed to update material';
        return { success: false, message: msg };
      } finally {
        this.isSaving = false;
      }
    },

    /**
     * Delete a material
     */
    async deleteMaterial(id) {
      this.isSaving = true;
      try {
        const res = await deleteOperationsMaterial(id);
        this.materials = this.materials.filter(m => m.id !== id);
        return { success: true, message: res.data?.message || 'Material deleted successfully' };
      } catch (err) {
        const msg = err.response?.data?.message || 'Failed to delete material';
        return { success: false, message: msg };
      } finally {
        this.isSaving = false;
      }
    },

    /**
     * Adjust the available stock quantity of a material
     */
    async adjustMaterialQuantity(id, newQuantity, newTotal = null) {
      this.isSaving = true;
      try {
        const payload = { new_quantity: Number(newQuantity) };
        if (newTotal !== null && newTotal !== undefined) {
          payload.quantity_total = Number(newTotal);
        }
        let res;
        try {
          res = await adjustOperationsMaterialQuantity(id, payload);
        } catch (apiErr) {
          const status = apiErr?.response?.status;
          // Only fall back to general PATCH when the dedicated adjust-quantity route is missing
          if (status === 404 || status === 405) {
            res = await updateOperationsMaterial(id, {
              quantity_available: Number(newQuantity),
              ...(newTotal ? { quantity_total: Number(newTotal) } : {}),
            });
          } else {
            throw apiErr;
          }
        }
        const updated = res.data?.data?.material || res.data?.data;
        if (updated) {
          const idx = this.materials.findIndex(m => m.id === id);
          if (idx !== -1) {
            this.materials[idx] = { ...this.materials[idx], ...updated };
          }
          return { success: true, material: updated, message: res.data.message };
        }
        // Only apply local state update after a confirmed 2xx server response
        const idx = this.materials.findIndex(m => m.id === id);
        if (idx !== -1) {
          this.materials[idx].quantity_available = Number(newQuantity);
          if (newTotal) this.materials[idx].quantity_total = Number(newTotal);
        }
        return { success: true, message: 'Material stock updated successfully' };
      } catch (err) {
        const msg = err.response?.data?.message || 'Failed to adjust material quantity';
        return { success: false, message: msg };
      } finally {
        this.isSaving = false;
      }
    },

    /**
     * Save / Add a non-working day or date range (working break)
     */
    async saveHoliday(holidayData) {
      this.isSaving = true;
      try {
        const res = await apiCreateHoliday(holidayData);
        if (res.data?.data) {
          const data = res.data.data;
          const items = Array.isArray(data)
            ? data
            : (Array.isArray(data.created) ? data.created : [data]);

          for (const item of items) {
            if (item && item.holiday_date) {
              const existingIdx = this.holidays.findIndex(h => h.id === item.id || h.holiday_date === item.holiday_date);
              if (existingIdx !== -1) {
                this.holidays[existingIdx] = item;
              } else {
                this.holidays.push(item);
              }
            }
          }
          this.holidays.sort((a, b) => (a.holiday_date || '').localeCompare(b.holiday_date || ''));

          configureWorkCalendar({ holidays: this.holidays });
          return { success: true, holidays: items, message: res.data.message };
        }
        return { success: false, message: 'Invalid response' };
      } catch (err) {
        const errors = err.response?.data?.errors;
        let msg = err.response?.data?.message || 'Failed to add non-working day';
        if (errors && typeof errors === 'object') {
          const details = Object.values(errors).flat().join(', ');
          if (details) msg += `: ${details}`;
        }
        return { success: false, message: msg };
      } finally {
        this.isSaving = false;
      }
    },

    /**
     * Update a special holiday
     */
    async updateHoliday(id, holidayData) {
      this.isSaving = true;
      try {
        const res = await apiUpdateHoliday(id, holidayData);
        if (res.data?.data) {
          const updated = res.data.data;
          const idx = this.holidays.findIndex(h => h.id === id);
          if (idx !== -1) {
            this.holidays[idx] = { ...this.holidays[idx], ...updated };
            this.holidays.sort((a, b) => (a.holiday_date || '').localeCompare(b.holiday_date || ''));
          }

          configureWorkCalendar({ holidays: this.holidays });
          return { success: true, holiday: updated, message: res.data.message };
        }
        return { success: false, message: 'Invalid response' };
      } catch (err) {
        const errors = err.response?.data?.errors;
        let msg = err.response?.data?.message || 'Failed to update holiday';
        if (errors && typeof errors === 'object') {
          const details = Object.values(errors).flat().join(', ');
          if (details) msg += `: ${details}`;
        }
        return { success: false, message: msg };
      } finally {
        this.isSaving = false;
      }
    },

    /**
     * Delete a special holiday
     */
    async deleteHoliday(id) {
      this.isSaving = true;
      try {
        const res = await apiDeleteHoliday(id);
        this.holidays = this.holidays.filter(h => h.id !== id);

        configureWorkCalendar({ holidays: this.holidays });
        return { success: true, message: res.data?.message || 'Holiday deleted' };
      } catch (err) {
        const msg = err.response?.data?.message || 'Failed to delete holiday';
        return { success: false, message: msg };
      } finally {
        this.isSaving = false;
      }
    },

    /**
     * Update operational working hours
     */
    async saveWorkingHours(hoursData) {
      this.isSaving = true;
      try {
        const res = await apiUpdateWorkingHours(hoursData);
        if (res.data?.data) {
          this.workingHours = { ...this.workingHours, ...res.data.data };

          configureWorkCalendar({
            ...this.workingHours,
            holidays: this.holidays,
          });

          return { success: true, data: this.workingHours, message: res.data.message };
        }
        return { success: false, message: 'Invalid response' };
      } catch (err) {
        const msg = err.response?.data?.message || 'Failed to update working hours';
        return { success: false, message: msg };
      } finally {
        this.isSaving = false;
      }
    },
  },
});
