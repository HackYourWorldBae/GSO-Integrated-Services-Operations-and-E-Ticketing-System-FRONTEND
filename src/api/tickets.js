import apiClient from './client';

// ============================================================================
// Tickets API Module
//
// Wraps all ticket lifecycle HTTP calls.
// Consumed by: tickets.js store, User_Dashboard, Admin dashboards, Dispatcher views
// ============================================================================

// --- Requestor (Student / Employee) ---

/** Get the current user's active (non-archived) tickets. */
export const fetchMyRequests = (config) =>
  config !== undefined
    ? apiClient.get('/tickets/my-requests', config)
    : apiClient.get('/tickets/my-requests');

/** Get the current user's completed/archived tickets. */
export const fetchCompletedTickets = (config) =>
  config !== undefined
    ? apiClient.get('/tickets/completed', config)
    : apiClient.get('/tickets/completed');

/** Submit a consolidated multi-service intake request. */
export const submitIntake = (payload) =>
  apiClient.post('/tickets/intake', payload);

// --- Single Ticket ---

/** Get a single ticket with its unit-specific details, attachments, and logs. */
export const fetchTicket = (ticketId, config) =>
  config !== undefined
    ? apiClient.get(`/tickets/${ticketId}`, config)
    : apiClient.get(`/tickets/${ticketId}`);

/** Get audit logs for a specific ticket. */
export const fetchTicketLogs = (ticketId) =>
  apiClient.get(`/tickets/${ticketId}/logs`);

// --- Admin Queues ---

/** Get the pending approval queue for a unit (admin dashboard). */
export const fetchPendingQueue = (unitCode, config) =>
  config !== undefined
    ? apiClient.get(`/tickets/queue/${unitCode}`, config)
    : apiClient.get(`/tickets/queue/${unitCode}`);

/** Get tickets delayed for approval for a unit (e.g. awaiting materials). */
export const fetchDelayedApprovalQueue = (unitCode, config) =>
  config !== undefined
    ? apiClient.get(`/tickets/delayed-approval/${unitCode}`, config)
    : apiClient.get(`/tickets/delayed-approval/${unitCode}`);

/** Get the approved/queued-for-dispatch tickets for a unit. */
export const fetchDispatchQueue = (unitCode, config) =>
  config !== undefined
    ? apiClient.get(`/tickets/dispatch/${unitCode}`, config)
    : apiClient.get(`/tickets/dispatch/${unitCode}`);

/** Get in-progress/active tickets for a unit. */
export const fetchActiveTickets = (unitCode, config) =>
  config !== undefined
    ? apiClient.get(`/tickets/active/${unitCode}`, config)
    : apiClient.get(`/tickets/active/${unitCode}`);

/** Get archived/completed tickets for a unit, with optional filters. */
export const fetchArchives = (unitCode, filters = {}, config) =>
  config !== undefined
    ? apiClient.get(`/tickets/archives/${unitCode}`, { params: filters, ...config })
    : apiClient.get(`/tickets/archives/${unitCode}`, { params: filters });

/** Get dashboard statistics for a unit (pending, processing, resolved counts). */
export const fetchUnitStats = (unitCode, config) =>
  config !== undefined
    ? apiClient.get(`/tickets/stats/${unitCode}`, config)
    : apiClient.get(`/tickets/stats/${unitCode}`);

// --- Admin Actions ---

/** Approve a pending ticket. */
export const approveTicket = (ticketId, payload) =>
  payload !== undefined
    ? apiClient.patch(`/tickets/${ticketId}/approve`, payload)
    : apiClient.patch(`/tickets/${ticketId}/approve`);

/**
 * Move a pending ticket to "Approval Delayed" with a reason.
 * @param {string} ticketId
 * @param {string} reason
 */
export const delayTicketApproval = (ticketId, reason) =>
  apiClient.patch(`/tickets/${ticketId}/delay-approval`, { reason, delay_reason: reason });

/**
 * Resume ticket approval (move back to general pending queue).
 * @param {string} ticketId
 */
export const resumeTicketApproval = (ticketId) =>
  apiClient.patch(`/tickets/${ticketId}/resume-approval`);

/**
 * Decline a pending ticket with a reason.
 * @param {string} ticketId
 * @param {string} declineReason
 */
export const declineTicket = (ticketId, declineReason) =>
  apiClient.patch(`/tickets/${ticketId}/decline`, { decline_reason: declineReason });

/**
 * Change nature of work / recategorize a pending ticket.
 * @param {string} ticketId
 * @param {string} serviceType
 * @param {string} [reason]
 * @param {number|null} [unitId]
 */
export const recategorizeTicket = (ticketId, serviceType, reason = '', unitId = null) => {
  const payload = {
    service_type: serviceType,
    service: serviceType,
    reason,
  };
  if (unitId) {
    payload.unit_id = unitId;
  }
  return apiClient.patch(`/tickets/${ticketId}/recategorize`, payload);
};

/** Mark a ticket as completed/resolved. */
export const completeTicket = (ticketId, payload) =>
  payload !== undefined
    ? apiClient.patch(`/tickets/${ticketId}/complete`, payload)
    : apiClient.patch(`/tickets/${ticketId}/complete`);

/**
 * Request Director approval (escalate heavy or important tasks to the Director).
 * @param {string} ticketId
 * @param {string} reason
 */
export const escalateTicketToDirector = (ticketId, reason) =>
  apiClient.patch(`/tickets/${ticketId}/escalate-to-director`, { reason });

/**
 * Return or cancel escalation (return from Director back to Unit Head).
 * @param {string} ticketId
 * @param {string} [notes]
 */
export const deescalateTicketFromDirector = (ticketId, notes = '') =>
  apiClient.patch(`/tickets/${ticketId}/deescalate`, { notes });

// --- Ocular Assessment Required Materials Workflow ---

/**
 * Save or update materials needed after ocular inspection when GSO inventory is short/empty.
 * @param {string} ticketId
 * @param {{ materials: Array<Object>, notes?: string }} payload
 */
export const saveRequiredMaterials = (ticketId, payload) =>
  apiClient.post(`/tickets/${ticketId}/required-materials`, payload);

/**
 * Requestor confirms all listed required materials are already on-hand so ticket
 * returns to the active approval queue.
 * @param {string} ticketId
 * @param {{ material_ids: Array<number>, note?: string }} payload
 */
export const confirmRequestorMaterials = (ticketId, payload) =>
  apiClient.patch(`/tickets/${ticketId}/confirm-materials`, payload);

// --- Ocular Inspection Scheduling & Triage Workflow ---

/**
 * Set a job request for ocular inspection.
 * Procedural step moving ticket from "New Requests" to "Under Inspection".
 * @param {string} ticketId
 * @param {{ inspector?: string, scheduled_date?: string, notes?: string }} payload
 */
export const setTicketForInspection = (ticketId, payload = {}) =>
  apiClient.patch(`/tickets/${ticketId}/set-inspection`, payload);

/**
 * Reverts a job request from "Under Inspection" back to "New Requests".
 * @param {string} ticketId
 */
export const unsetTicketForInspection = (ticketId) =>
  apiClient.patch(`/tickets/${ticketId}/unset-inspection`);

// --- Lifecycle, Materials, Notation & SSU Incident Actions ---

export const cancelTicket = (ticketId, payload = {}) =>
  apiClient.patch(`/tickets/${ticketId}/cancel`, payload);

export const saveTicketMaterials = (ticketId, payload) =>
  apiClient.post(`/tickets/${ticketId}/materials`, payload);

export const saveTicketNotation = (ticketId, payload) =>
  apiClient.patch(`/tickets/${ticketId}/notation`, payload);

export const rescheduleTicket = (ticketId, payload) =>
  apiClient.patch(`/tickets/${ticketId}/reschedule`, payload);

export const extendTicket = (ticketId, payload) =>
  apiClient.patch(`/tickets/${ticketId}/extend`, payload);

export const fetchInvestigatingQueue = (unitCode, config) =>
  config !== undefined
    ? apiClient.get(`/tickets/investigating/${unitCode}`, config)
    : apiClient.get(`/tickets/investigating/${unitCode}`);

export const investigateTicket = (ticketId, payload = {}) =>
  apiClient.patch(`/tickets/${ticketId}/investigate`, payload);

export const resolveTicket = (ticketId, payload = {}) =>
  apiClient.patch(`/tickets/${ticketId}/resolve`, payload);




