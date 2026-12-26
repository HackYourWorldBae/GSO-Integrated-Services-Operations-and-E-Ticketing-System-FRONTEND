import apiClient from './client';

// ============================================================================
// Feedback API Module
//
// Wraps post-completion performance evaluation calls.
// Consumed by: User_CompletedTickets.vue
// ============================================================================

/**
 * Submit a performance evaluation for a completed ticket.
 *
 * @param {string | Object} ticketIdOrPayload
 * @param {{
 *   completion_status: 'early' | 'on-time' | 'beyond-time' | 'not-completed',
 *   courtesy_rating?: number,
 *   quality_rating: number,
 *   efficiency_rating: number,
 *   timeliness_rating: number,
 *   cleanliness_rating?: number,
 *   delay_reasons?: string[],
 *   remarks?: string
 * }} [ratingData]
 */
export const submitFeedback = (ticketIdOrPayload, ratingData = {}) => {
  const payload =
    ticketIdOrPayload && typeof ticketIdOrPayload === 'object'
      ? { ...ticketIdOrPayload }
      : { ...(ratingData || {}), ticket_id: ticketIdOrPayload };

  return apiClient.post('/feedback', payload);
};

/**
 * Get the feedback record for a specific ticket.
 * @param {string} ticketId
 */
export const fetchFeedback = (ticketId) =>
  apiClient.get(`/feedback/${ticketId}`);
