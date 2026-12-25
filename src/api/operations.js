import apiClient from './client';

/**
 * Operations Hub API Module (working hours, holidays, materials catalog)
 */
export const fetchOperationsConfig = (config) =>
  config !== undefined ? apiClient.get('operations/config', config) : apiClient.get('operations/config');

export const fetchOperationsMaterials = (params = {}) =>
  apiClient.get('operations/materials', { params });

export const createOperationsMaterial = (materialData) =>
  apiClient.post('operations/materials', materialData);

export const updateOperationsMaterial = (id, materialData) =>
  apiClient.patch(`operations/materials/${id}`, materialData);

export const deleteOperationsMaterial = (id) =>
  apiClient.delete(`operations/materials/${id}`);

export const adjustOperationsMaterialQuantity = (id, payload) =>
  apiClient.patch(`operations/materials/${id}/adjust-quantity`, payload);

export const createHoliday = (holidayData) =>
  apiClient.post('operations/holidays', holidayData);

export const updateHoliday = (id, holidayData) =>
  apiClient.patch(`operations/holidays/${id}`, holidayData);

export const deleteHoliday = (id) =>
  apiClient.delete(`operations/holidays/${id}`);

export const updateWorkingHours = (hoursData) =>
  apiClient.post('operations/working-hours', hoursData);
