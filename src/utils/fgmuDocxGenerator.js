import { generateDocxBlob } from '@/utils/docxGenerator';
import { uploadTicketAttachments } from '@/api/attachments';
import { fetchDocumentSignatures } from '@/utils/signatureUtils';
import { loadImageAsPngDataUrl } from '@/utils/imageUtils';
import { formatDocDate, buildFgmuTemplateData } from '@/utils/fgmuTemplateData';

export { formatDocDate, buildFgmuTemplateData };

/**
 * Generates the FGMU Job Request Form Docx file as a Blob by filling public/templates/FGMU Job Request Form.docx.
 * Automatically injects digital signatures slightly above the approved by and issued by placeholders.
 *
 * @param {Object} ticket - Ticket data
 * @param {Object} [feedbackData] - User feedback data
 * @returns {Promise<Blob>}
 */
export const generateFgmuJobRequestFormDocxBlob = async (ticket, feedbackData = null) => {
  const t = ticket.ticket || ticket || {};
  const isLeau = t.unit_code === 'LEAU' || t.unit === 'LEAU' || t.unit_id === 2 || (typeof t.id === 'string' && t.id.includes('LEAU'));
  const unitCode = isLeau ? 'LEAU' : 'FGMU';

  let signaturesMeta = null;
  try {
    signaturesMeta = await fetchDocumentSignatures(unitCode);
  } catch (err) {
    console.warn('Could not fetch signatures metadata for docx generation:', err);
  }

  const templateData = buildFgmuTemplateData(t, feedbackData, signaturesMeta);

  // Load signature images if available
  const images = {};
  const revUser = t.reviewed_by_user || null;
  const dispUser = t.dispatched_by_user || null;

  // 1. Approver Signature
  const isDirectorApprover = (revUser?.role === 'director')
    || (t.reviewer_role === 'director')
    || (t.is_escalated_to_director == 1)
    || (!revUser && !t.reviewer_name && !!signaturesMeta?.director);

  let approverSigUrl = null;
  if (isDirectorApprover) {
    // If approved by Director, ONLY use the Director's signature; never fall back to dispatcher
    if (revUser?.role === 'director' && revUser?.signature_url) {
      approverSigUrl = revUser.signature_url;
    } else if (signaturesMeta?.director?.signature_url) {
      approverSigUrl = signaturesMeta.director.signature_url;
    }
  } else {
    // Approved by Unit Admin / Head
    if (revUser?.signature_url) {
      approverSigUrl = revUser.signature_url;
    } else if (signaturesMeta?.dispatcher?.signature_url) {
      const isSamePerson = (revUser && signaturesMeta.dispatcher.id && revUser.id === signaturesMeta.dispatcher.id)
        || (templateData.Approved_by && signaturesMeta.dispatcher.name && templateData.Approved_by.toLowerCase() === signaturesMeta.dispatcher.name.toLowerCase());
      if (isSamePerson) {
        approverSigUrl = signaturesMeta.dispatcher.signature_url;
      }
    }
  }

  // 2. Issuer Signature
  let issuerSigUrl = null;
  if (dispUser?.signature_url) {
    issuerSigUrl = dispUser.signature_url;
  } else if (signaturesMeta?.dispatcher?.signature_url) {
    issuerSigUrl = signaturesMeta.dispatcher.signature_url;
  } else if (dispUser?.role === 'director' && signaturesMeta?.director?.signature_url) {
    issuerSigUrl = signaturesMeta.director.signature_url;
  }

  // Guard against cross-signee duplication when different authorities sign
  if (approverSigUrl && issuerSigUrl && approverSigUrl === issuerSigUrl) {
    const isSamePerson = templateData.Approved_by && templateData.Issued_by
      && templateData.Approved_by.toLowerCase() === templateData.Issued_by.toLowerCase();
    if (!isSamePerson) {
      approverSigUrl = null;
    }
  }

  if (approverSigUrl && templateData.Approved_by) {
    try {
      images.approved = await loadImageAsPngDataUrl(approverSigUrl);
    } catch (e) {
      console.warn('Could not load approver signature image for docx:', e);
    }
  }

  if (issuerSigUrl && templateData.Issued_by) {
    try {
      images.issued = await loadImageAsPngDataUrl(issuerSigUrl);
    } catch (e) {
      console.warn('Could not load issuer signature image for docx:', e);
    }
  }

  return await generateDocxBlob('/templates/FGMU Job Request Form.docx', templateData, { images });
};

// Alias for backwards compatibility
export const generateFgmuJobRequestFormBlob = generateFgmuJobRequestFormDocxBlob;

/**
 * Generates and automatically uploads the filled FGMU Job Request Form docx as a permanent attachment to the ticket.
 * @param {Object} ticket - Ticket data
 * @param {Object} [feedbackData] - Feedback data
 * @returns {Promise<Object>} API Response
 */
export const attachFgmuJobRequestForm = async (ticket, feedbackData = null) => {
  const t = ticket.ticket || ticket || {};
  const ticketId = t.ticketId || t.id;
  if (!ticketId) {
    throw new Error('Ticket ID is required to attach document.');
  }

  const docxBlob = await generateFgmuJobRequestFormDocxBlob(t, feedbackData);
  const unit = t.unit_code || t.unit || 'FGMU';

  const formData = new FormData();
  formData.append('attachments[]', docxBlob, `${unit}_Job_Order_#${ticketId}.docx`);

  return await uploadTicketAttachments(ticketId, formData, {
    headers: { 'Content-Type': undefined },
  });
};

/**
 * Generates and downloads the FGMU Job Request Form Word document directly.
 * @param {Object} ticket - Ticket data
 * @param {Object} [feedbackData] - Feedback data
 */
export const downloadFgmuJobRequestForm = async (ticket, feedbackData = null) => {
  const t = ticket.ticket || ticket || {};
  const ticketId = t.ticketId || t.id || 'document';
  const blob = await generateFgmuJobRequestFormDocxBlob(t, feedbackData);
  const { saveAs } = await import('file-saver');
  saveAs(blob, `FGMU Job Request Form - #${ticketId}.docx`);
};
