// ============================================================================
// Centralized Toast Notification Catalog & Defaults
//
// Single source of truth for toast durations, behavior defaults, copy,
// semantic severity, and trigger documentation across the entire application.
// ============================================================================

export const TOAST_DEFAULTS = {
  durationByType: {
    success: 4500,
    info: 4500,
    warning: 5500,
    error: 6500,
  },
  maxVisible: 4,
  position: 'top-right',
  pauseOnHover: true,
  clearOnRouteChange: false,
  dedupeWindowMs: 500,
};

/**
 * Helper to format ticket identifiers cleanly (avoid double "##").
 */
const fmtId = (ticketId) => {
  if (!ticketId) return '';
  const str = String(ticketId).trim().replace(/^#/, '');
  return str ? `#${str}` : '';
};

/**
 * Centralized registry of application toast notifications and their triggers.
 *
 * Each entry defines:
 *  - key:      Unique catalog identifier passed to `toast.trigger(key, params)`
 *  - category: Functional domain for grouping & auditing
 *  - type:     'success' | 'info' | 'warning' | 'error'
 *  - title:    Short scannable heading shown above the message
 *  - trigger:  Human-readable description of what invokes this notification
 *  - duration: Auto-dismiss duration in ms (defaults to TOAST_DEFAULTS.durationByType[type])
 *  - message:  Static string or `(params) => string` formatter
 */
export const TOAST_CATALOG = {
  // ---- Tickets & Submission ----
  TICKET_SUBMITTED: {
    key: 'TICKET_SUBMITTED',
    category: 'tickets',
    type: 'success',
    title: 'Request Submitted',
    trigger: 'One or more service requests are created successfully in FormsView.',
    duration: 5000,
    message: ({ count = 1, summary = '' } = {}) =>
      `Request${count > 1 ? 's' : ''} submitted successfully${summary}!`,
  },
  TICKET_SUBMITTED_ATTACHMENT_PARTIAL: {
    key: 'TICKET_SUBMITTED_ATTACHMENT_PARTIAL',
    category: 'tickets',
    type: 'warning',
    title: 'Submitted With Warnings',
    trigger: 'Service request(s) succeeded, but one or more attachment uploads failed in FormsView.',
    duration: 7500,
    message: ({ summary = '', detail = '' } = {}) =>
      `Request(s) submitted${summary}, but some attachments failed to upload.${detail ? ` ${detail}` : ''}`,
  },
  TICKET_SUBMIT_FAILED: {
    key: 'TICKET_SUBMIT_FAILED',
    category: 'tickets',
    type: 'error',
    title: 'Submission Failed',
    trigger: 'API returned a validation or server error while submitting a service request.',
    duration: 6500,
    message: ({ detail } = {}) =>
      detail || 'An error occurred while submitting. Please try again.',
  },
  FORM_VALIDATION_FAILED: {
    key: 'FORM_VALIDATION_FAILED',
    category: 'tickets',
    type: 'error',
    title: 'Missing Required Fields',
    trigger: 'User submits FormsView while one or more sections have invalid or empty required fields.',
    duration: 6000,
    message: ({ sections = [] } = {}) =>
      sections.length
        ? `Please complete the required fields in: ${sections.join(', ')}.`
        : 'Please complete all required fields before submitting.',
  },
  SERVICE_SELECTION_REQUIRED: {
    key: 'SERVICE_SELECTION_REQUIRED',
    category: 'tickets',
    type: 'warning',
    title: 'Select a Service',
    trigger: 'User clicks Continue/Submit in ServicesListView with no services selected.',
    duration: 5000,
    message: 'Please select at least one service to continue.',
  },
  STUDENT_SERVICE_RESTRICTED: {
    key: 'STUDENT_SERVICE_RESTRICTED',
    category: 'tickets',
    type: 'warning',
    title: 'Restricted Service',
    trigger: 'A student account clicks or attempts to submit a faculty/staff-only service in ServicesListView or FormsView.',
    duration: 6500,
    message: ({ service } = {}) =>
      service
        ? `"${service}" is reserved for University Faculty and Staff. Student accounts are authorized for Borrowing of Tools/Equipment, Borrowing of Plants, Hauling, Stage & Hall Decoration, and Incident Reports.`
        : 'Student accounts are only authorized for Borrowing of Tools/Equipment, Borrowing of Plants, Hauling, Stage & Hall Decoration, and Incident Reports.',
  },
  BORROWING_DATE_INVALID: {
    key: 'BORROWING_DATE_INVALID',
    category: 'tickets',
    type: 'error',
    title: 'Invalid Return Date',
    trigger: 'Expected return date is earlier than pickup date in FGMU or LEAU borrowing forms.',
    duration: 6000,
    message: ({ unit = 'Borrowing' } = {}) =>
      `${unit}: Expected return date must be on or after the pickup date.`,
  },
  TICKET_CANCELLED: {
    key: 'TICKET_CANCELLED',
    category: 'tickets',
    type: 'success',
    title: 'Request Cancelled',
    trigger: 'Requester confirms cancellation of a pending ticket in User_Tickets.',
    duration: 4500,
    message: ({ ticketId } = {}) =>
      ticketId
        ? `Your service request ${fmtId(ticketId)} has been cancelled.`
        : 'Your service request has been cancelled.',
  },
  TICKET_CANCEL_FAILED: {
    key: 'TICKET_CANCEL_FAILED',
    category: 'tickets',
    type: 'error',
    title: 'Cancellation Failed',
    trigger: 'Ticket cancellation API request fails in User_Tickets.',
    duration: 6500,
    message: ({ detail } = {}) =>
      detail || 'Failed to cancel request. Please try again.',
  },
  TICKET_SYNCED: {
    key: 'TICKET_SYNCED',
    category: 'tickets',
    type: 'success',
    title: 'Status Updated',
    trigger: 'User manually syncs an open ticket timeline modal in User_Tickets.',
    duration: 3500,
    message: 'Ticket status synced.',
  },
  TICKET_SYNC_SLOW: {
    key: 'TICKET_SYNC_SLOW',
    category: 'tickets',
    type: 'warning',
    title: 'Slow Connection',
    trigger: 'Manual ticket status sync fails or times out in User_Tickets.',
    duration: 5500,
    message: 'Network slow: unable to reach server. Retrying...',
  },
  PAGE_REFRESHED: {
    key: 'PAGE_REFRESHED',
    category: 'tickets',
    type: 'success',
    title: 'Refreshed',
    trigger: 'User manually refreshes their ticket list in User_Tickets.',
    duration: 3500,
    message: 'Page refreshed.',
  },
  PAGE_REFRESH_SLOW: {
    key: 'PAGE_REFRESH_SLOW',
    category: 'tickets',
    type: 'warning',
    title: 'Refresh Delayed',
    trigger: 'Manual ticket list refresh fails or times out in User_Tickets.',
    duration: 5500,
    message: 'Refresh took longer than expected due to network issues.',
  },

  // ---- Feedback & Evaluation ----
  FEEDBACK_SUBMITTED: {
    key: 'FEEDBACK_SUBMITTED',
    category: 'feedback',
    type: 'success',
    title: 'Evaluation Submitted',
    trigger: 'Requester successfully submits a post-completion evaluation and closes a ticket.',
    duration: 5500,
    message: ({ ticketId } = {}) =>
      ticketId
        ? `Thanks for the honest evaluation, ${fmtId(ticketId)} is now complete and closed!`
        : 'Thanks for the honest evaluation! Your request is now complete and closed.',
  },
  FEEDBACK_SUBMIT_FAILED: {
    key: 'FEEDBACK_SUBMIT_FAILED',
    category: 'feedback',
    type: 'error',
    title: 'Evaluation Failed',
    trigger: 'POST /api/v1/feedback fails when submitting a rating.',
    duration: 6500,
    message: ({ detail } = {}) =>
      detail || 'Failed to submit evaluation. Please check your internet connection and try again.',
  },

  // ---- Materials ----
  MATERIALS_CONFIRMED: {
    key: 'MATERIALS_CONFIRMED',
    category: 'materials',
    type: 'success',
    title: 'Materials Confirmed',
    trigger: 'Requester confirms required materials are ready in RequestorMaterialsChecklist.',
    duration: 5000,
    message: ({ ticketId } = {}) =>
      ticketId
        ? `Materials confirmed! Ticket ${fmtId(ticketId)} returned to the approval queue.`
        : 'Materials confirmed! Ticket returned to the approval queue.',
  },
  MATERIALS_CONFIRM_FAILED: {
    key: 'MATERIALS_CONFIRM_FAILED',
    category: 'materials',
    type: 'error',
    title: 'Confirmation Failed',
    trigger: 'confirmRequestorMaterials API request fails in RequestorMaterialsChecklist.',
    duration: 6500,
    message: ({ detail } = {}) =>
      detail || 'Failed to confirm materials readiness. Please try again.',
  },
  MATERIALS_UPDATED: {
    key: 'MATERIALS_UPDATED',
    category: 'materials',
    type: 'success',
    title: 'Materials Updated',
    trigger: 'Staff adjusts, adds, or logs materials for a ticket.',
    duration: 4500,
    message: ({ detail } = {}) => detail || 'Ticket materials updated successfully.',
  },

  // ---- Attachments ----
  ATTACHMENT_UPLOAD_FAILED: {
    key: 'ATTACHMENT_UPLOAD_FAILED',
    category: 'attachments',
    type: 'error',
    title: 'Upload Failed',
    trigger: 'Uploading a supporting document or attachment fails.',
    duration: 6500,
    message: ({ detail } = {}) => detail || 'Failed to upload attachment. Please try again.',
  },
  ATTACHMENT_DOWNLOAD_FAILED: {
    key: 'ATTACHMENT_DOWNLOAD_FAILED',
    category: 'attachments',
    type: 'error',
    title: 'Download Failed',
    trigger: 'Downloading or previewing a ticket attachment fails.',
    duration: 6500,
    message: ({ detail } = {}) => detail || 'Unable to load attachment. Please try again.',
  },

  // ---- Borrowing ----
  BORROWING_APPROVED: {
    key: 'BORROWING_APPROVED',
    category: 'borrowing',
    type: 'success',
    title: 'Borrowing Approved',
    trigger: 'Staff approves a tools/equipment or plants borrowing request.',
    duration: 4500,
    message: ({ ticketId } = {}) =>
      ticketId ? `Borrowing request ${fmtId(ticketId)} approved.` : 'Borrowing request approved.',
  },
  BORROWING_RELEASED: {
    key: 'BORROWING_RELEASED',
    category: 'borrowing',
    type: 'success',
    title: 'Items Released',
    trigger: 'Staff marks borrowed items as released to the requester.',
    duration: 4500,
    message: ({ ticketId } = {}) =>
      ticketId ? `Items released for ${fmtId(ticketId)}.` : 'Borrowed items marked as released.',
  },
  BORROWING_RETURNED: {
    key: 'BORROWING_RETURNED',
    category: 'borrowing',
    type: 'success',
    title: 'Items Returned',
    trigger: 'Staff confirms return of borrowed items.',
    duration: 4500,
    message: ({ ticketId } = {}) =>
      ticketId ? `Returned items logged for ${fmtId(ticketId)}.` : 'Returned items logged successfully.',
  },
  BORROWING_ACTION_FAILED: {
    key: 'BORROWING_ACTION_FAILED',
    category: 'borrowing',
    type: 'error',
    title: 'Borrowing Action Failed',
    trigger: 'A borrowing workflow action fails.',
    duration: 6500,
    message: ({ detail } = {}) => detail || 'Unable to update borrowing request. Please try again.',
  },

  // ---- Dispatch & Queues ----
  TICKET_DISPATCHED: {
    key: 'TICKET_DISPATCHED',
    category: 'dispatch',
    type: 'success',
    title: 'Ticket Dispatched',
    trigger: 'Admin/Director dispatches personnel to a service ticket.',
    duration: 4500,
    message: ({ ticketId } = {}) =>
      ticketId ? `Ticket ${fmtId(ticketId)} dispatched successfully.` : 'Ticket dispatched successfully.',
  },
  TICKET_SCHEDULED: {
    key: 'TICKET_SCHEDULED',
    category: 'dispatch',
    type: 'success',
    title: 'Ticket Scheduled',
    trigger: 'Admin/Director sets an inspection or work schedule for a ticket.',
    duration: 4500,
    message: ({ ticketId } = {}) =>
      ticketId ? `Schedule saved for ${fmtId(ticketId)}.` : 'Schedule saved successfully.',
  },
  TICKET_APPROVED: {
    key: 'TICKET_APPROVED',
    category: 'dispatch',
    type: 'success',
    title: 'Ticket Approved',
    trigger: 'Director or Admin approves a ticket.',
    duration: 4500,
    message: ({ ticketId } = {}) =>
      ticketId ? `Ticket ${fmtId(ticketId)} approved.` : 'Ticket approved successfully.',
  },
  TICKET_DECLINED: {
    key: 'TICKET_DECLINED',
    category: 'dispatch',
    type: 'info',
    title: 'Ticket Declined',
    trigger: 'Director or Admin declines a ticket.',
    duration: 5000,
    message: ({ ticketId } = {}) =>
      ticketId ? `Ticket ${fmtId(ticketId)} was declined.` : 'Ticket declined.',
  },
  COLLABORATION_UPDATED: {
    key: 'COLLABORATION_UPDATED',
    category: 'dispatch',
    type: 'success',
    title: 'Collaboration Updated',
    trigger: 'Cross-unit collaboration assignment or status is updated.',
    duration: 4500,
    message: ({ detail } = {}) => detail || 'Cross-unit collaboration updated.',
  },

  // ---- Inventory ----
  INVENTORY_SAVED: {
    key: 'INVENTORY_SAVED',
    category: 'inventory',
    type: 'success',
    title: 'Inventory Saved',
    trigger: 'Material or tool record is created or updated in Inventory workspaces.',
    duration: 4500,
    message: ({ detail } = {}) => detail || 'Inventory record saved successfully.',
  },
  INVENTORY_DELETED: {
    key: 'INVENTORY_DELETED',
    category: 'inventory',
    type: 'info',
    title: 'Inventory Removed',
    trigger: 'Material or tool record is removed from Inventory.',
    duration: 4500,
    message: ({ detail } = {}) => detail || 'Inventory record removed.',
  },
  INVENTORY_ACTION_FAILED: {
    key: 'INVENTORY_ACTION_FAILED',
    category: 'inventory',
    type: 'error',
    title: 'Inventory Error',
    trigger: 'Inventory API request fails.',
    duration: 6500,
    message: ({ detail } = {}) => detail || 'Unable to update inventory. Please try again.',
  },

  // ---- Personnel ----
  PERSONNEL_SAVED: {
    key: 'PERSONNEL_SAVED',
    category: 'personnel',
    type: 'success',
    title: 'Personnel Saved',
    trigger: 'Personnel profile is created or updated.',
    duration: 4500,
    message: ({ detail } = {}) => detail || 'Personnel record saved successfully.',
  },
  PERSONNEL_ASSIGNED: {
    key: 'PERSONNEL_ASSIGNED',
    category: 'personnel',
    type: 'success',
    title: 'Personnel Assigned',
    trigger: 'Personnel is assigned to a ticket or shift.',
    duration: 4500,
    message: ({ detail } = {}) => detail || 'Personnel assigned successfully.',
  },
  PERSONNEL_ACTION_FAILED: {
    key: 'PERSONNEL_ACTION_FAILED',
    category: 'personnel',
    type: 'error',
    title: 'Personnel Error',
    trigger: 'Personnel management action fails.',
    duration: 6500,
    message: ({ detail } = {}) => detail || 'Unable to update personnel. Please try again.',
  },

  // ---- Account & Auth ----
  PROFILE_UPDATED: {
    key: 'PROFILE_UPDATED',
    category: 'auth',
    type: 'success',
    title: 'Profile Updated',
    trigger: 'User updates account profile details in UniversalAccountSettings.',
    duration: 4500,
    message: 'Your profile has been updated.',
  },
  PASSWORD_UPDATED: {
    key: 'PASSWORD_UPDATED',
    category: 'auth',
    type: 'success',
    title: 'Password Updated',
    trigger: 'User updates or resets account password.',
    duration: 4500,
    message: 'Your password has been updated successfully.',
  },
  SIGNATURE_SAVED: {
    key: 'SIGNATURE_SAVED',
    category: 'auth',
    type: 'success',
    title: 'Signature Saved',
    trigger: 'User saves digital signature in SignatureManagerModal.',
    duration: 4500,
    message: 'Digital signature saved successfully.',
  },
  MFA_UPDATED: {
    key: 'MFA_UPDATED',
    category: 'auth',
    type: 'success',
    title: 'Security Updated',
    trigger: 'User enables, updates, or disables MFA in MfaSetupModal.',
    duration: 4500,
    message: ({ detail } = {}) => detail || 'Two-factor authentication settings updated.',
  },
  AUTH_ACTION_FAILED: {
    key: 'AUTH_ACTION_FAILED',
    category: 'auth',
    type: 'error',
    title: 'Account Error',
    trigger: 'Authentication, password reset, MFA, or profile action fails.',
    duration: 6500,
    message: ({ detail } = {}) => detail || 'Unable to complete account action. Please try again.',
  },

  // ---- Superadmin ----
  CONFIG_SAVED: {
    key: 'CONFIG_SAVED',
    category: 'superadmin',
    type: 'success',
    title: 'Configuration Saved',
    trigger: 'Superadmin saves system configuration changes.',
    duration: 4500,
    message: ({ detail } = {}) => detail || 'System configuration updated successfully.',
  },
  BACKUP_CREATED: {
    key: 'BACKUP_CREATED',
    category: 'superadmin',
    type: 'success',
    title: 'Backup Complete',
    trigger: 'Superadmin completes a database or system backup.',
    duration: 5000,
    message: ({ detail } = {}) => detail || 'Backup completed successfully.',
  },
  USER_UPDATED: {
    key: 'USER_UPDATED',
    category: 'superadmin',
    type: 'success',
    title: 'User Updated',
    trigger: 'Superadmin provisions, edits, or updates a user account.',
    duration: 4500,
    message: ({ detail } = {}) => detail || 'User account updated successfully.',
  },
  VERIFICATION_UPDATED: {
    key: 'VERIFICATION_UPDATED',
    category: 'superadmin',
    type: 'success',
    title: 'Verification Updated',
    trigger: 'Superadmin approves or rejects a user verification request.',
    duration: 4500,
    message: ({ detail } = {}) => detail || 'Account verification status updated.',
  },
  ADMIN_ACTION_FAILED: {
    key: 'ADMIN_ACTION_FAILED',
    category: 'superadmin',
    type: 'error',
    title: 'Action Failed',
    trigger: 'A superadmin action fails due to an API or network error.',
    duration: 6500,
    message: ({ detail } = {}) => detail || 'Unable to complete action. Please try again.',
  },
};

/**
 * Returns a flat array of catalog metadata for documentation, customization UIs,
 * and automated verification tests.
 */
export const listToastCatalog = () =>
  Object.values(TOAST_CATALOG).map((entry) => ({
    key: entry.key,
    category: entry.category,
    type: entry.type,
    title: entry.title,
    trigger: entry.trigger,
    duration: entry.duration ?? TOAST_DEFAULTS.durationByType[entry.type] ?? 4500,
  }));
