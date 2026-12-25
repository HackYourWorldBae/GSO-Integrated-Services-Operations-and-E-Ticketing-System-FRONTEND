import { defineStore } from 'pinia';
import { ref, computed } from 'vue';
import {
  fetchPersonnelByUnit,
  fetchPersonnelCategories,
  createPersonnelCategory,
  updatePersonnelCategory,
  deletePersonnelCategory,
  createPersonnel,
  createPersonnelAccount as apiCreatePersonnelAccount,
  updatePersonnel as apiUpdatePersonnel,
  deletePersonnel,
  updatePersonnelStatus,
} from '@/api/personnel';

const formatShortDate = (value, fallback = null) =>
  value
    ? new Date(value).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
    : fallback;

const mapStatusLabel = (status) => {
  if (status === 'available') return 'Available';
  if (status === 'working') return 'Working';
  if (status === 'on_leave') return 'On Leave';
  if (status === 'on_trip') return 'On Trip';
  return status;
};

/**
 * Factory that builds a unit-scoped Pinia personnel store (FGMU / LEAU / SSU).
 */
export function createUnitPersonnelStore({
  id,
  unitCode,
  unitId,
  defaultRole = 'General',
  defaultTask = 'Service Work',
  fallbackCategories = null,
}) {
  return defineStore(id, () => {
    const personnel = ref([]);
    const categories = ref([]);

    const groupedPersonnel = computed(() => {
      return personnel.value.reduce((groups, worker) => {
        const rawRole = worker.specialty || worker.role || defaultRole;
        const role = typeof rawRole === 'string' && rawRole.trim() ? rawRole.trim() : defaultRole;
        if (!groups[role]) groups[role] = [];
        groups[role].push(worker);
        return groups;
      }, {});
    });

    const syncLegacyAssignmentFields = (worker) => {
      const list = Array.isArray(worker.assignments) ? worker.assignments : [];
      worker.assignedTicket = list[0]?.ticket_id || null;
      worker.ticketTask = list[0]?.task_notes || null;
      worker.implementationDate = list[0]?.implementation_date || null;

      if (list.length > 1) {
        worker.nextAssignmentId = list[1].ticket_id;
        worker.nextTicketTask = list[1].task_notes;
        worker.nextAssignment = {
          ticketId: list[1].ticket_id,
          task: list[1].task_notes,
          date: list[1].implementation_date,
        };
      } else {
        worker.nextAssignment = null;
        worker.nextAssignmentId = null;
        worker.nextTicketTask = null;
      }
    };

    const fetchPersonnel = async () => {
      try {
        const response = await fetchPersonnelByUnit(unitCode);
        const rows = response.data?.data?.personnel;
        if (Array.isArray(rows) && rows.length > 0) {
          personnel.value = rows.map((p) => ({
            ...p,
            status: mapStatusLabel(p.status),
            role: p.specialty,
            assignedTicket: p.assigned_ticket_id || null,
            isProject: Boolean(p.is_project || (p.assigned_ticket_id && String(p.assigned_ticket_id).includes('-PRJ-'))),
            projectTitle: p.project_title || null,
            ticketTask: p.ticket_task || null,
            implementationDate: formatShortDate(p.implementation_date, null),
            nextAssignmentId: p.next_assignment_id || null,
            nextIsProject: Boolean(p.next_is_project || (p.next_assignment_id && String(p.next_assignment_id).includes('-PRJ-'))),
            nextTicketTask: p.next_ticket_task || null,
            nextAssignment: p.next_assignment_id
              ? {
                  ticketId: p.next_assignment_id,
                  task: p.next_ticket_task || defaultTask,
                  date: formatShortDate(p.next_implementation_date, 'Scheduled Next'),
                }
              : null,
            assignments: Array.isArray(p.assignments) ? p.assignments : [],
            hasAccount: Boolean(p.has_account || p.user_id),
            userEmail: p.user_email || null,
            userContact: p.user_contact || null,
          }));
        } else {
          personnel.value = [];
        }
      } catch (error) {
        console.error(`Failed to fetch ${unitCode} personnel:`, error);
      }
    };

    const fetchCategories = async () => {
      try {
        const response = await fetchPersonnelCategories(unitCode);
        const loaded = response.data?.data?.categories || [];
        if (loaded.length > 0) {
          categories.value = loaded;
        } else if (Array.isArray(fallbackCategories) && categories.value.length === 0) {
          categories.value = fallbackCategories.map((c) => ({ ...c, services: [...(c.services || [])] }));
        } else if (!Array.isArray(fallbackCategories)) {
          categories.value = [];
        }
      } catch (error) {
        console.error(`Failed to fetch ${unitCode} categories:`, error);
        if (Array.isArray(fallbackCategories) && categories.value.length === 0) {
          categories.value = fallbackCategories.map((c) => ({ ...c, services: [...(c.services || [])] }));
        }
      }
    };

    const addCategory = async (name, services = []) => {
      const response = await createPersonnelCategory({ unit_code: unitCode, name, services });
      await fetchCategories();
      return response.data;
    };

    const removeCategory = async (categoryId) => {
      await deletePersonnelCategory(categoryId);
      await fetchCategories();
    };

    const updateCategory = async (categoryId, name, services = null) => {
      const payload = {};
      if (name !== undefined && name !== null) payload.name = name;
      if (services !== undefined && services !== null) payload.services = services;
      const response = await updatePersonnelCategory(categoryId, payload);
      await fetchCategories();
      await fetchPersonnel();
      return response.data;
    };

    const addPersonnel = async ({
      firstName,
      middleInitial,
      lastName,
      nameExtension,
      specialty,
      createAccount = false,
      username = '',
      email = '',
      password = '',
    }) => {
      const nameParts = [firstName.trim()];
      if (middleInitial?.trim()) nameParts.push(middleInitial.trim().replace(/\.?$/, '.'));
      nameParts.push(lastName.trim());
      if (nameExtension?.trim()) nameParts.push(nameExtension.trim());

      const payload = {
        unit_id: unitId,
        name: nameParts.join(' '),
        first_name: firstName.trim(),
        middle_initial: middleInitial?.trim() || null,
        last_name: lastName.trim(),
        name_extension: nameExtension?.trim() || null,
        specialty,
      };

      if (createAccount) {
        payload.create_account = true;
        payload.username = (username || email).trim();
        payload.password = password;
      }

      const response = await createPersonnel(payload);
      await fetchPersonnel();
      return response.data;
    };

    const createPersonnelAccount = async (personnelId, { username, email, password }) => {
      const response = await apiCreatePersonnelAccount(personnelId, {
        username: (username || email).trim(),
        password,
      });
      await fetchPersonnel();
      return response.data;
    };

    const updatePersonnel = async (personnelId, { name, specialty }) => {
      const payload = {};
      if (name) payload.name = name.trim();
      if (specialty) payload.specialty = specialty.trim();
      const response = await apiUpdatePersonnel(personnelId, payload);
      await fetchPersonnel();
      return response.data;
    };

    const removePersonnel = async (personnelId) => {
      await deletePersonnel(personnelId);
      await fetchPersonnel();
    };

    const toggleWorkerStatus = async (workerId) => {
      const worker = personnel.value.find((w) => w.id === workerId);
      if (!worker || worker.status === 'Working') return;
      const newStatusBackend = worker.status === 'Available' ? 'on_leave' : 'available';
      try {
        await updatePersonnelStatus(workerId, newStatusBackend);
        worker.status = worker.status === 'Available' ? 'On Leave' : 'Available';
      } catch (error) {
        console.error('Failed to update worker status:', error);
      }
    };

    const setWorkerStatus = (workerId, status) => {
      const worker = personnel.value.find((w) => w.id === workerId);
      if (!worker) return;
      worker.status = status;
      if (status === 'Available' || status === 'On Leave') {
        worker.assignedTicket = null;
        worker.ticketTask = null;
        worker.implementationDate = null;
      }
    };

    const assignWorker = (workerId, ticketId, implementationDate, ticketTask = defaultTask, isEmergency = false) => {
      const worker = personnel.value.find((w) => w.id === workerId);
      if (!worker) return;
      if (!Array.isArray(worker.assignments)) {
        worker.assignments = [];
      }

      const newAssignment = {
        ticket_id: ticketId,
        task_notes: ticketTask,
        implementation_date: implementationDate,
        is_emergency: isEmergency ? 1 : 0,
        status: 'pending',
      };

      if (isEmergency) {
        worker.assignments.unshift(newAssignment);
      } else {
        worker.assignments.push(newAssignment);
      }

      syncLegacyAssignmentFields(worker);
    };

    const unassignWorker = (workerId, ticketId) => {
      const worker = personnel.value.find((w) => w.id === workerId);
      if (!worker) return;

      if (Array.isArray(worker.assignments)) {
        worker.assignments = worker.assignments.filter(
          (a) => String(a.ticket_id) !== String(ticketId) && String(a.id) !== String(ticketId)
        );
      } else {
        worker.assignments = [];
      }

      syncLegacyAssignmentFields(worker);
    };

    const updateTicketDate = (ticketId, date) => {
      personnel.value.forEach((w) => {
        if (w.assignedTicket === ticketId) w.implementationDate = date;
      });
    };

    const startWork = (workerId) => {
      const worker = personnel.value.find((w) => w.id === workerId);
      if (!worker || !worker.assignedTicket) return;
      worker.status = 'Working';
    };

    return {
      personnel,
      categories,
      groupedPersonnel,
      fetchPersonnel,
      fetchCategories,
      addCategory,
      removeCategory,
      updateCategory,
      addPersonnel,
      createPersonnelAccount,
      updatePersonnel,
      removePersonnel,
      toggleWorkerStatus,
      setWorkerStatus,
      assignWorker,
      unassignWorker,
      updateTicketDate,
      startWork,
    };
  });
}
