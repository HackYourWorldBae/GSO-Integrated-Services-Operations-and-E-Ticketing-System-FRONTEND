import { defineStore } from 'pinia';
import { ref, shallowRef, computed } from 'vue';
import { fetchPersonnelDashboard } from '@/api/personnel';

/**
 * Personnel Dashboard Store
 *
 * Dedicated store for responding field personnel to view only their assigned
 * tickets, ticket details, schedule, and team members assigned to each job.
 */
export const usePersonnelDashboardStore = defineStore('personnelDashboard', () => {
  const personnel          = ref(null);
  const assignments        = shallowRef([]);
  const historyAssignments = shallowRef([]);
  const activeCount        = ref(0);
  const completedCount     = ref(0);
  const totalCount         = ref(0);
  const filteredTotal      = ref(0);
  const totalPages         = ref(1);
  const isLoading          = ref(false);
  const errorMessage       = ref(null);

  const isJobCompleted = (a) => {
    if (!a) return false;
    if (a.completed_at && typeof a.completed_at === 'string' && !a.completed_at.startsWith('0000-00-00') && a.completed_at.trim()) {
      return true;
    }
    const s = String(a.ticket_status || a.assignment_status || '').toLowerCase().trim();
    return ['completed', 'resolved', 'closed', 'cancelled'].includes(s);
  };

  const activeAssignments = computed(() => {
    return assignments.value.filter(a => !isJobCompleted(a));
  });

  const completedAssignments = computed(() => {
    return historyAssignments.value.length > 0
      ? historyAssignments.value
      : assignments.value.filter(a => isJobCompleted(a));
  });

  const emergencyAssignments = computed(() => {
    return assignments.value.filter(a => !isJobCompleted(a) && a.is_emergency === 1);
  });

  const fetchDashboard = async (personnelId = null, options = {}) => {
    isLoading.value = true;
    errorMessage.value = null;
    try {
      const params = {};
      if (personnelId) params.personnel_id = personnelId;
      if (options.status) params.status = options.status;
      if (options.page) params.page = options.page;
      if (options.per_page) params.per_page = options.per_page;
      if (options.search) params.search = options.search;

      const response = await fetchPersonnelDashboard(
        Object.keys(params).length > 0 ? params : undefined
      );
      const data = response.data?.data || {};

      personnel.value      = data.personnel || null;
      assignments.value    = Array.isArray(data.assignments) ? data.assignments : [];
      activeCount.value    = Number(data.active_count || 0);
      completedCount.value = Number(data.completed_count || 0);
      totalCount.value     = Number(data.total_count || assignments.value.length);
      filteredTotal.value  = Number(data.filtered_total ?? assignments.value.length);
      totalPages.value     = Number(data.total_pages || 1);
      return data;
    } catch (err) {
      console.error('Failed to load personnel dashboard:', err);
      errorMessage.value = err?.response?.data?.message || 'Unable to load assigned tickets. Please check your network connection.';
      throw err;
    } finally {
      isLoading.value = false;
    }
  };

  const fetchHistory = async ({ personnelId = null, page = 1, per_page = 25, search = '' } = {}) => {
    isLoading.value = true;
    errorMessage.value = null;
    try {
      const params = {
        status: 'completed',
        page,
        per_page,
      };
      if (personnelId) params.personnel_id = personnelId;
      if (search && search.trim()) params.search = search.trim();

      const response = await fetchPersonnelDashboard(params);
      const data = response.data?.data || {};

      personnel.value          = data.personnel || null;
      historyAssignments.value = Array.isArray(data.assignments) ? data.assignments : [];
      activeCount.value        = Number(data.active_count || 0);
      completedCount.value     = Number(data.completed_count || 0);
      totalCount.value         = Number(data.total_count || 0);
      filteredTotal.value      = Number(data.filtered_total ?? historyAssignments.value.length);
      totalPages.value         = Number(data.total_pages || 1);
      return data;
    } catch (err) {
      console.error('Failed to load personnel history:', err);
      errorMessage.value = err?.response?.data?.message || 'Unable to load completed jobs history.';
      throw err;
    } finally {
      isLoading.value = false;
    }
  };

  return {
    personnel,
    assignments,
    historyAssignments,
    activeCount,
    completedCount,
    totalCount,
    filteredTotal,
    totalPages,
    isLoading,
    errorMessage,
    activeAssignments,
    completedAssignments,
    emergencyAssignments,
    isJobCompleted,
    fetchDashboard,
    fetchHistory,
  };
});
