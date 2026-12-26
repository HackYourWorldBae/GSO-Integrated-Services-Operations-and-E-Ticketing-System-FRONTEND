/**
 * Borrowing workflow helpers (LEAU: Borrowing of Plants / Tools & Equipment).
 *
 * Pure functions only — no network, no DOM, no store access — so they are
 * cheaply unit-testable under Vitest (node environment).
 *
 * Consumed by: ApprovedTicketsWorkspace, BorrowingDispatchWorkspace,
 * BorrowingWorkspace, LEAUBorrowingForm (via FormsView).
 */

export const BORROWING_SERVICES = [
  'borrowing of plants',
  'borrowing of tools/equipment',
];

export const BORROWING_STATUSES = [
  'pending_director',
  'approved_director',
  'inventory_assigned',
  'ready_for_pickup',
  'picked_up',
  'overdue',
  'returned',
  'cancelled',
];

export const BORROWING_TERMINAL_STATUSES = ['returned', 'cancelled'];

/** Allowed status transitions for the borrowing state machine. */
export const BORROWING_TRANSITIONS = {
  pending_director: ['approved_director', 'cancelled'],
  approved_director: ['inventory_assigned', 'cancelled'],
  inventory_assigned: ['ready_for_pickup', 'approved_director', 'cancelled'],
  ready_for_pickup: ['picked_up', 'cancelled'],
  picked_up: ['overdue', 'returned', 'cancelled'],
  overdue: ['returned', 'cancelled'],
  returned: [],
  cancelled: [],
};

export const BORROWING_STEPS = [
  { label: 'Digital Submission',   description: 'The borrower completes and submits the digital borrowing form.' },
  { label: 'Ticket Creation',      description: 'System generated a Digital Ticket under Pending Approval.' },
  { label: 'Approval',             description: 'Request reviewed and approved for processing.' },
  { label: 'Inventory Allocation', description: 'Unit admin checks and allocates requested inventory item(s).' },
  { label: 'Ready for Pickup',     description: 'Item(s) prepped and ready for pickup at the unit office.' },
  { label: 'Item Picked Up',       description: 'Item(s) claimed by borrower for the approved borrowing duration.' },
  { label: 'Returned & Completed', description: 'Item(s) returned, inspected, and request finalized.' },
];

/**
 * Normalize a service name for comparison (case/space/slash tolerant).
 */
export function normalizeServiceName(value) {
  return String(value ?? '')
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * True when a service name / ticket object is a borrowing service.
 * Accepts a raw string or a ticket-like object with service/service_type/type/borrowing.
 */
export function isBorrowingService(input) {
  if (!input) return false;

  // Direct flag on mapped ticket objects
  if (typeof input === 'object' && input.is_borrowing === true) {
    return true;
  }

  // Check borrowing property, details, or root fields for valid borrowing fields first if input is an object
  if (typeof input === 'object') {
    const b = input.borrowing || input.details;
    if (b && typeof b === 'object') {
      if (
        b.item_name_requested ||
        b.item_name ||
        b.date_needed ||
        b.expected_return_date ||
        b.borrowing_request_id ||
        (b.status && BORROWING_STATUSES.includes(b.status))
      ) {
        return true;
      }
    }
    if (
      input.borrowing_request_id ||
      input.item_name_requested ||
      (input.borrowing_status && BORROWING_STATUSES.includes(input.borrowing_status))
    ) {
      return true;
    }
  }

  let name = '';
  if (typeof input === 'string') {
    name = input;
  } else if (typeof input === 'object') {
    name = input.service || input.service_type || input.title || input.type || '';
  }
  const normalized = normalizeServiceName(name);
  if (
    normalized.startsWith('borrow') ||
    normalized.includes('borrowing') ||
    normalized.includes('borrowed') ||
    normalized.includes('borrow request')
  ) {
    return true;
  }

  return false;
}

/**
  * Centralized resolver for ticket emergency/urgency status.
  * Enforces business rule: Borrowing tickets cannot be marked as emergencies.
  * For standard work orders, normalizes numeric flags, boolean flags, and urgency/priority strings.
  *
  * @param {Object} ticket
  * @returns {boolean}
  */
export function isTicketEmergency(ticket) {
  if (!ticket || typeof ticket !== 'object') return false;
  if (isBorrowingService(ticket)) return false;

  const prio = String(ticket.priority || '').toLowerCase();
  const urg = String(ticket.urgency || '').toLowerCase();

  return Boolean(
    Number(ticket.is_emergency) === 1 ||
    ticket.is_emergency === true ||
    urg === 'emergency' ||
    urg === 'high' ||
    prio === 'emergency' ||
    prio === 'urgent'
  );
}

/**
 * Human-readable label for a borrowing status slug.
 */
export function borrowingStatusLabel(status) {
  const s = String(status ?? '').toLowerCase().trim();
  if (s === 'pending_director' || s === 'pending') {
    return 'Pending Approval';
  }
  return String(status ?? '')
    .replace(/_/g, ' ')
    .replace(/\b\w/g, (c) => c.toUpperCase());
}

/**
 * Map a borrowing ticket / request record to an accurate, user-facing status label.
 * Specifically overrides generic job-order dispatch labels like "Queued for Dispatch".
 *
 * @param {Object} ticket
 * @returns {string}
 */
export function getBorrowingStatusLabel(ticket) {
  if (!ticket) return 'Pending Approval';

  const b = ticket.borrowing || ticket.details || {};
  const bStatus = String(b.status || ticket.borrowing_status || '').toLowerCase().trim();
  const tStatus = String(ticket.status || '').toLowerCase().trim();
  const rawLabel = String(ticket.status_label || ticket.statusLabel || '').trim();

  // Cancelled or declined states
  if (tStatus === 'cancelled') {
    return 'Cancelled';
  }
  if (['declined', 'rejected'].includes(tStatus)) {
    return 'Declined';
  }
  if (bStatus === 'cancelled') {
    return 'Cancelled';
  }

  // Step 7: Returned & Completed
  if (['closed', 'completed'].includes(tStatus) || bStatus === 'returned') {
    return 'Returned & Completed';
  }

  // Step 6 (variant): Overdue
  if (bStatus === 'overdue' || rawLabel.toLowerCase().includes('overdue')) {
    return 'Overdue for Return';
  }

  // Step 6: Item Picked Up
  if (bStatus === 'picked_up' || rawLabel.toLowerCase().includes('picked up')) {
    return 'Item Picked Up';
  }

  // Step 5: Ready for Pickup
  if (bStatus === 'ready_for_pickup' || rawLabel.toLowerCase().includes('ready for pickup')) {
    return 'Ready for Pickup';
  }

  // Step 4: Inventory Assigned
  if (bStatus === 'inventory_assigned' || rawLabel.toLowerCase().includes('inventory assigned')) {
    return 'Inventory Assigned - Awaiting Pickup Prep';
  }

  // Step 3: Approved (explicitly catches and replaces stale "Queued for Dispatch")
  if (
    ['approved', 'approved_director'].includes(tStatus) ||
    bStatus === 'approved_director' ||
    rawLabel.toLowerCase().includes('dispatch') ||
    rawLabel.toLowerCase().includes('approved')
  ) {
    return 'Approved - Awaiting Inventory Assignment';
  }

  // Step 2: Pending Approval
  if (['pending', 'pending_director'].includes(tStatus) || bStatus === 'pending_director') {
    return 'Pending Approval';
  }

  if (rawLabel && !rawLabel.toLowerCase().includes('director')) {
    return rawLabel;
  }
  return 'Pending Approval';
}

/**
 * True when a status is terminal (returned / cancelled).
 */
export function isBorrowingTerminal(status) {
  return BORROWING_TERMINAL_STATUSES.includes(String(status ?? ''));
}

/**
 * True when a transition from -> to is allowed.
 */
export function canBorrowingTransition(from, to) {
  const allowed = BORROWING_TRANSITIONS[String(from ?? '')];
  if (!Array.isArray(allowed)) return false;
  return allowed.includes(String(to ?? ''));
}

/**
 * True when a picked-up request is past its expected return date.
 * `today` is injectable (YYYY-MM-DD) for deterministic tests.
 */
export function isOverdueBorrowing(request, today = null) {
  if (!request || typeof request !== 'object') return false;
  if (request.status === 'overdue') return true;
  if (request.status !== 'picked_up' || !request.expected_return_date) return false;
  const todayStr = today || new Date().toISOString().split('T')[0];
  return String(request.expected_return_date) < String(todayStr);
}

/**
 * Validate pickup/return date pair from the borrowing form.
 * Returns { valid: boolean, error: string | null }.
 */
export function validateBorrowingDates(dateNeeded, expectedReturnDate) {
  if (!dateNeeded) {
    return { valid: false, error: 'Pickup date is required.' };
  }
  if (!expectedReturnDate) {
    return { valid: false, error: 'Return date is required.' };
  }
  if (String(expectedReturnDate) < String(dateNeeded)) {
    return { valid: false, error: 'Return date must be on or after the pickup date.' };
  }
  return { valid: true, error: null };
}

/**
 * Clamp an assignment quantity to sane bounds.
 * Returns at least 1 and at most min(available, requested).
 */
export function clampAssignQuantity(quantity, available, requested) {
  const avail = Math.max(0, Number(available || 0));
  const req = Math.max(1, Number(requested || 1));
  const qty = Math.max(1, Number(quantity || 1));
  return Math.min(qty, Math.max(1, Math.min(avail, req)));
}

/**
 * True when inventory may be assigned (director-approved, nothing assigned yet).
 */
export function canAssignInventory(borrowingStatus) {
  return String(borrowingStatus ?? '') === 'approved_director';
}

/**
 * True when inventory may be unassigned (currently in inventory_assigned state).
 */
export function canUnassignInventory(borrowingStatus) {
  return String(borrowingStatus ?? '') === 'inventory_assigned';
}

/**
 * Dispatch link for a borrowing ticket.
 * Borrowing is unified into the unit's Dispatch tickets page, which switches to
 * inventory assignment when the ticket nature is a borrowing request.
 */
export function borrowingDispatchLink(ticketId, unitCode = '') {
  let detectedUnit = (unitCode || '').toLowerCase();
  if (!detectedUnit && ticketId) {
    const tid = String(ticketId).toUpperCase();
    if (tid.startsWith('FGMU')) detectedUnit = 'fgmu';
    else if (tid.startsWith('LEAU')) detectedUnit = 'leau';
    else detectedUnit = 'leau';
  }
  detectedUnit = detectedUnit || 'leau';
  return `/admin/${detectedUnit}/assign-workers?ticket=${ticketId}&mode=borrowing`;
}

/**
 * Calculate the current step index (1-7) for a borrowing ticket.
 *
 * 1: Digital Submission (completed upon submit)
 * 2: Ticket Creation (active while pending review)
 * 3: Approval (active once approved)
 * 4: Inventory Allocation (active once inventory is assigned)
 * 5: Ready for Pickup (active once marked ready for pickup)
 * 6: Item Picked Up (active during borrowing period / overdue)
 * 7: Returned & Completed (terminal)
 */
export function getBorrowingCurrentStep(ticket) {
  if (!ticket) return 1;
  const b = ticket.borrowing || ticket.details || {};
  const bStatus = String(b.status || ticket.borrowing_status || '').toLowerCase();
  const tStatus = String(ticket.status || '').toLowerCase();
  const rawStep = parseInt(ticket.current_step, 10);

  if (['closed', 'completed'].includes(tStatus) || bStatus === 'returned' || rawStep >= 7) {
    return 7;
  }
  if (bStatus === 'picked_up' || bStatus === 'overdue' || rawStep === 6 || tStatus === 'picked_up') {
    return 6;
  }
  if (bStatus === 'ready_for_pickup' || rawStep === 5) {
    return 5;
  }
  if (bStatus === 'inventory_assigned' || rawStep === 4) {
    return 4;
  }
  if (['approved', 'approved_director'].includes(tStatus) || bStatus === 'approved_director' || rawStep === 3) {
    return 3;
  }
  if (rawStep >= 2 || ['pending', 'pending_director'].includes(tStatus)) {
    return 2;
  }
  return Math.max(rawStep || 1, 1);
}

/**
 * Resolve the responsible unit code ('FGMU' | 'LEAU') for a borrowing ticket.
 */
function resolveBorrowingUnitCode(ticket) {
  if (!ticket || typeof ticket !== 'object') return 'LEAU';
  const explicit = String(ticket.unit || ticket.unit_code || '').toUpperCase().trim();
  if (explicit === 'FGMU' || explicit === 'LEAU') return explicit;
  if (Number(ticket.unit_id) === 1) return 'FGMU';
  if (Number(ticket.unit_id) === 2) return 'LEAU';
  const idStr = String(ticket.id || ticket.ticketId || '').toUpperCase();
  if (idStr.startsWith('FGMU')) return 'FGMU';
  if (idStr.startsWith('LEAU')) return 'LEAU';
  const srv = String(ticket.service || ticket.service_type || ticket.title || '').toLowerCase();
  if (srv.includes('tool') || srv.includes('equipment')) return 'FGMU';
  return 'LEAU';
}

/**
 * Dynamic description for each step of a borrowing ticket.
 */
export function getBorrowingStepDescription(ticket, step, index, formatDateFn = null) {
  if (!ticket) return step?.description || '';
  const b = ticket.borrowing || ticket.details || {};
  const format = typeof formatDateFn === 'function' ? formatDateFn : (d) => d;
  const stepNum = ticket.currentStep || getBorrowingCurrentStep(ticket);
  const unitCode = resolveBorrowingUnitCode(ticket);

  switch (index) {
    case 0: { // Digital Submission
      const itemName = b.item_name_requested || '';
      const qty = b.quantity_needed || 1;
      if (itemName) {
        return `Borrower submitted request for ${qty} unit(s) of "${itemName}".`;
      }
      return step?.description || 'The borrower completes and submits the digital borrowing form.';
    }
    case 1: { // Ticket Creation
      return 'System generated a Digital Ticket under Pending Approval.';
    }
    case 2: { // Approval
      if (stepNum >= 3 || ['approved', 'approved_director'].includes(String(ticket?.status || '').toLowerCase()) || ['approved_director', 'inventory_assigned', 'ready_for_pickup', 'picked_up', 'overdue', 'returned'].includes(b.status)) {
        return 'Request approved. Queued for inventory assignment.';
      }
      return step?.description || 'Request reviewed and approved for processing.';
    }
    case 3: { // Inventory Allocation
      if (stepNum > 4 || ['inventory_assigned', 'ready_for_pickup', 'picked_up', 'overdue', 'returned'].includes(b.status)) {
        const assignedQty = b.assigned_quantity || b.quantity_needed || 1;
        const itemName = b.item_name_requested || 'requested item(s)';
        return `${unitCode} allocated ${assignedQty} unit(s) of "${itemName}". Ready for preparation.`;
      }
      return step?.description || `${unitCode} checks and allocates requested inventory item(s).`;
    }
    case 4: { // Ready for Pickup
      if (stepNum >= 5) {
        const pickupDate = b.date_needed ? format(b.date_needed) : null;
        if (pickupDate) {
          return `Item(s) prepared and ready for pickup at the ${unitCode} office (Pickup Date: ${pickupDate}).`;
        }
        return `Item(s) prepared and ready for pickup at the ${unitCode} office.`;
      }
      return step?.description || `Item(s) prepped and ready for pickup at the ${unitCode} office.`;
    }
    case 5: { // Item Picked Up
      if (b.status === 'overdue') {
        const returnDate = b.expected_return_date ? format(b.expected_return_date) : '';
        return `Item is OVERDUE for return${returnDate ? ` (Due: ${returnDate})` : ''}. Please return to the ${unitCode} office immediately.`;
      }
      if (stepNum >= 6) {
        const returnDate = b.expected_return_date ? format(b.expected_return_date) : null;
        if (returnDate) {
          return `Item(s) claimed by borrower. Expected return date: ${returnDate}.`;
        }
        return 'Item(s) claimed by borrower for the approved borrowing duration.';
      }
      return step?.description || 'Item(s) claimed by borrower for the approved borrowing duration.';
    }
    case 6: { // Returned & Completed
      const isClosed = ticket.isClosed || ['closed', 'completed'].includes(ticket.status) || b.status === 'returned';
      if (isClosed) {
        const cond = b.return_condition ? ` (Condition: ${String(b.return_condition).toUpperCase()})` : '';
        return `Item(s) successfully returned to ${unitCode} and inspected${cond}. Request finalized and archived.`;
      }
      return step?.description || `Item(s) returned to ${unitCode}, inspected, and request finalized.`;
    }
    default:
      return step?.description || '';
  }
}
