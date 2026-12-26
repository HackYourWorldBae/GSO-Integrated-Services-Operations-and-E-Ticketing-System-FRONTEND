// ============================================================================
// Plain-English Display Helpers for Requester Service Tickets
//
// Keeps backend / shared workflow constants untouched while presenting calm,
// everyday language to regular users in My Service Tickets.
// ============================================================================

const STATUS_LABEL_MAP = {
  'pending approval': 'Waiting for Review',
  'queued for dispatch': 'Approved · Scheduling',
  'approved - awaiting inventory assignment': 'Approved · Preparing Items',
  'inventory assigned - awaiting pickup prep': 'Items Reserved',
  'returned & completed': 'Returned',
  'awaiting user rating': 'Ready to Rate',
  'for ocular inspection': 'Site Check Scheduled',
  'under ocular inspection': 'Site Check Scheduled',
  'ocular inspection': 'Site Check Scheduled',
  'under investigation': 'Under Review',
};

const STEP_LABEL_MAP = {
  'digital submission': 'Request Sent',
  'ticket creation': 'Received',
  approval: 'Approved',
  'inventory allocation': 'Items Reserved',
  'item picked up': 'Picked Up',
  'returned & completed': 'Returned',
};

/**
 * Convert technical or bureaucratic ticket status labels into plain English.
 *
 * @param {Object | null | undefined} ticket
 * @returns {string}
 */
export function formatFriendlyStatusLabel(ticket) {
  if (ticket?.is_approval_delayed) {
    return 'On Hold';
  }

  const raw = String(ticket?.statusLabel || ticket?.status_label || '').trim();
  if (!raw) {
    return 'In Progress';
  }

  const mapped = STATUS_LABEL_MAP[raw.toLowerCase()];
  return mapped || raw;
}

/**
 * Convert verbose workflow step names into concise, friendly labels.
 *
 * @param {string | null | undefined} label
 * @returns {string}
 */
export function formatFriendlyStepLabel(label) {
  const raw = String(label || '').trim();
  if (!raw) return '';
  return STEP_LABEL_MAP[raw.toLowerCase()] || raw;
}

/**
 * Strip leading bracketed system headers (e.g. "[OCULAR INSPECTION RESULT - Nov 16, 2026]")
 * and collapse excess blank lines so card previews lead with the human message.
 *
 * @param {string | null | undefined} rawNotation
 * @returns {string}
 */
export function cleanStaffUpdateText(rawNotation) {
  if (!rawNotation) return '';
  let text = String(rawNotation).trim();
  // Remove one or more leading bracketed system header lines
  text = text.replace(/^(?:\[[^\]]*(?:ocular|inspection)[^\]]*\]\s*)+/i, '');
  // Collapse 3+ consecutive newlines or excessive blank lines
  text = text.replace(/\r\n/g, '\n').replace(/\n{3,}/g, '\n\n').trim();
  return text;
}

/**
 * Resolve the current workflow step label in plain English.
 *
 * @param {Object | null | undefined} ticket
 * @param {Array<{ label?: string }>} steps
 * @returns {string}
 */
export function getCurrentStepLabel(ticket, steps = []) {
  if (!Array.isArray(steps) || steps.length === 0) return '';
  const idx = Math.max(0, Math.min(steps.length - 1, (Number(ticket?.currentStep) || 1) - 1));
  return formatFriendlyStepLabel(steps[idx]?.label);
}
