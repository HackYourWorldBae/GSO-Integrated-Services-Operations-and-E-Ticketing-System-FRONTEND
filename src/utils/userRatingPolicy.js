/**
 * Shared requester rating policy and pending-action helpers.
 *
 * Pure functions only — no network, DOM, or store access — so they are
 * cheaply unit-testable and act as the single source of truth across
 * User_Dashboard, User_Tickets, ServicesListView, and AppSidebar.
 */
import { isBorrowingService } from './borrowing.js';

const TERMINAL_STATUSES = new Set([
  'closed',
  'completed',
  'cancelled',
  'declined',
  'rejected',
]);

/**
 * Determine whether a ticket is currently eligible for post-service rating
 * and evaluation by the requester.
 *
 * Policy:
 * - Only non-borrowing FGMU (unit_id 1) and LEAU (unit_id 2) tickets require rating.
 * - A ticket is ONLY eligible once its status is strictly 'resolved' (Job Finished),
 *   preventing premature Step-6 ("Job Started") lockouts.
 * - Closed/completed/cancelled/declined/rejected or already-rated tickets return false.
 */
export function isFeedbackEligible(ticket) {
  if (!ticket || typeof ticket !== 'object') return false;
  if (ticket.isClosed || ticket.is_archived === 1 || ticket.is_archived === true) return false;
  if (ticket.feedback) return false;

  const status = String(ticket.status || '').toLowerCase().trim();
  if (TERMINAL_STATUSES.has(status)) return false;

  if (isBorrowingService(ticket)) return false;

  const unit = String(ticket.unit || ticket.unit_code || '').toUpperCase().trim();
  const unitId = Number(ticket.unit_id);
  const isTargetUnit = unit === 'FGMU' || unit === 'LEAU' || unitId === 1 || unitId === 2;

  return isTargetUnit && status === 'resolved';
}

/**
 * Validate the requester satisfaction evaluation form before submission.
 */
export function validateEvaluationForm(form) {
  if (!form || !form.completionStatus) return false;
  // Remarks are strictly mandatory under GSO policy
  if (!form.remarks || !String(form.remarks).trim()) return false;

  if (['early', 'on-time', 'beyond-time'].includes(form.completionStatus)) {
    const r = form.ratings || {};
    return Number(r.quality) > 0 && Number(r.efficiency) > 0 && Number(r.timeliness) > 0;
  }
  if (form.completionStatus === 'not-completed') {
    const nr = form.notCompletedReasons || {};
    return Boolean(nr.lackWorkingDays || nr.lackMaterials || nr.lackSkills);
  }
  return false;
}

/**
 * True when the requester has no unrated resolved FGMU/LEAU tickets.
 */
export function canRequestNewService(userActiveTickets = []) {
  if (!Array.isArray(userActiveTickets)) return true;
  return userActiveTickets.filter((t) => isFeedbackEligible(t)).length === 0;
}

/**
 * True when a pending ticket has ocular required materials waiting for
 * the requester to check off and confirm readiness.
 */
export function needsMaterialsConfirmation(ticket) {
  if (!ticket || typeof ticket !== 'object') return false;
  const status = String(ticket.status || '').toLowerCase().trim();
  if (status !== 'pending') return false;
  const materials = Array.isArray(ticket.required_materials) ? ticket.required_materials : [];
  if (materials.length === 0) return false;
  const reqStatus = String(ticket.required_materials_status || 'awaiting_requestor').toLowerCase().trim();
  return reqStatus !== 'requestor_ready';
}

/**
 * Returns the borrowing action subtype if a borrowing ticket needs requester
 * attention ('overdue_return' | 'ready_for_pickup' | null).
 */
export function getBorrowingActionType(ticket) {
  if (!ticket || typeof ticket !== 'object') return null;
  if (!isBorrowingService(ticket)) return null;
  const status = String(ticket.status || '').toLowerCase().trim();
  if (TERMINAL_STATUSES.has(status)) return null;

  const b = ticket.borrowing || ticket.details || {};
  const bStatus = String(b.status || ticket.borrowing_status || '').toLowerCase().trim();
  const label = String(ticket.statusLabel || ticket.status_label || '').toLowerCase();

  if (bStatus === 'overdue' || label.includes('overdue')) {
    return 'overdue_return';
  }
  if (bStatus === 'ready_for_pickup' || label.includes('ready for pickup')) {
    return 'ready_for_pickup';
  }
  return null;
}

/**
 * True when a borrowing ticket is ready for pickup or overdue for return.
 */
export function isBorrowingActionNeeded(ticket) {
  return getBorrowingActionType(ticket) !== null;
}

/**
 * True when a ticket requires any action from the requester.
 */
export function isTicketActionRequired(ticket) {
  return (
    isFeedbackEligible(ticket) ||
    needsMaterialsConfirmation(ticket) ||
    isBorrowingActionNeeded(ticket)
  );
}

/**
 * Build a prioritized list of actionable tickets for the requester dashboard
 * and sidebar badge.
 *
 * Priority order:
 * 1. overdue_return (highest urgency)
 * 2. ready_for_pickup
 * 3. materials_needed
 * 4. awaiting_rating
 */
export function getRequesterActionItems(tickets = []) {
  if (!Array.isArray(tickets)) return [];

  const items = [];
  for (const ticket of tickets) {
    const borrowingAction = getBorrowingActionType(ticket);
    if (borrowingAction === 'overdue_return') {
      items.push({
        ticketId: ticket.ticketId || ticket.id,
        actionType: 'overdue_return',
        actionLabel: 'Overdue Return',
        ctaLabel: 'View Return Details',
        urgency: 1,
        ticket,
      });
    } else if (borrowingAction === 'ready_for_pickup') {
      items.push({
        ticketId: ticket.ticketId || ticket.id,
        actionType: 'ready_for_pickup',
        actionLabel: 'Ready for Pickup',
        ctaLabel: 'View Pickup Info',
        urgency: 2,
        ticket,
      });
    } else if (needsMaterialsConfirmation(ticket)) {
      items.push({
        ticketId: ticket.ticketId || ticket.id,
        actionType: 'materials_needed',
        actionLabel: 'Materials Needed',
        ctaLabel: 'Confirm Materials',
        urgency: 3,
        ticket,
      });
    } else if (isFeedbackEligible(ticket)) {
      items.push({
        ticketId: ticket.ticketId || ticket.id,
        actionType: 'awaiting_rating',
        actionLabel: 'Awaiting Rating',
        ctaLabel: 'Rate & Close',
        urgency: 4,
        ticket,
      });
    }
  }

  return items.sort((a, b) => a.urgency - b.urgency);
}
