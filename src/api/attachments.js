import apiClient from './client';

/**
 * Ticket Attachments API Module
 */
export const fetchAttachmentBlob = (attachmentId, config = {}) =>
  apiClient.get(`attachments/${attachmentId}`, { ...config, responseType: 'blob' });

export const uploadTicketAttachments = (ticketId, formData, config) =>
  config !== undefined
    ? apiClient.post(`tickets/${ticketId}/attachments`, formData, config)
    : apiClient.post(`tickets/${ticketId}/attachments`, formData);
