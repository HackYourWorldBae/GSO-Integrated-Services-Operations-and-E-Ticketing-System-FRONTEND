import apiClient from './client';

// ============================================================================
// Personnel API Module
//
// Wraps all personnel roster management calls.
// Consumed by: FGMU/LEAU Personnel management views, Admin assignment dropdowns
// ============================================================================

/**
 * Get the full personnel roster for a unit (admin view).
 * @param {string} unitCode - 'FGMU' | 'LEAU'
 */
export const fetchPersonnelByUnit = (unitCode) =>
  apiClient.get(`/personnel/${unitCode}`);

/**
 * Get only available workers for a unit (for admin assignment dropdowns).
 * @param {string} unitCode
 */
export const fetchAvailablePersonnel = (unitCode) =>
  apiClient.get(`/personnel/${unitCode}/available`);

/**
 * Update a worker's availability status.
 * @param {string} personnelId
 * @param {'available' | 'on_leave'} status
 */
export const updatePersonnelStatus = (personnelId, statusOrPayload) => {
  const body = (statusOrPayload && typeof statusOrPayload === 'object')
    ? statusOrPayload
    : { status: statusOrPayload };
  return apiClient.patch(`/personnel/${personnelId}/status`, body);
};

/**
 * Create a new personnel record.
 * @param {{ name, specialty, unit_id, user_id? }} data
 */
export const createPersonnel = (data) =>
  apiClient.post('/personnel', data);

/**
 * Update an existing personnel record's name or specialty.
 * @param {string} personnelId
 * @param {{ name?, specialty? }} data
 */
export const updatePersonnel = (personnelId, data) =>
  apiClient.put(`/personnel/${personnelId}`, data);

/**
 * Delete a personnel record (only if not currently active on a job).
 * @param {string} personnelId
 */
export const deletePersonnel = (personnelId) =>
  apiClient.delete(`/personnel/${personnelId}`);

/**
 * Fetch personnel specialty categories for a unit.
 * @param {string} unitCode - 'FGMU' | 'LEAU' | 'SSU'
 */
export const fetchPersonnelCategories = (unitCode) =>
  apiClient.get(`/personnel/categories/${unitCode}`);

/**
 * Create a new personnel specialty category.
 */
export const createPersonnelCategory = (data) =>
  apiClient.post('/personnel/categories', data);

/**
 * Update a personnel specialty category.
 */
export const updatePersonnelCategory = (categoryId, data) =>
  apiClient.patch(`/personnel/categories/${categoryId}`, data);

/**
 * Delete a personnel specialty category.
 */
export const deletePersonnelCategory = (categoryId) =>
  apiClient.delete(`/personnel/categories/${categoryId}`);

/**
 * Provision a worker portal login account for an existing personnel record.
 */
export const createPersonnelAccount = (personnelId, data) =>
  apiClient.post(`/personnel/${personnelId}/create-account`, data);

/**
 * Fetch the assigned jobs dashboard for the authenticated worker (or scoped personnel_id).
 */
export const fetchPersonnelDashboard = (params) =>
  params !== undefined
    ? apiClient.get('/personnel/my-dashboard', { params })
    : apiClient.get('/personnel/my-dashboard');
