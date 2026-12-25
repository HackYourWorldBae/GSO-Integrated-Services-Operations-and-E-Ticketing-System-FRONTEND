/**
 * fgmuTemplateData.js
 *
 * Pure data formatting & template placeholder mapping for FGMU/LEAU Job Request Forms.
 * Kept separate from fgmuDocxGenerator.js so PDF generation never pulls
 * docxtemplater/pizzip/file-saver into its chunk.
 */

export const formatDocDate = (dateVal) => {
  if (!dateVal) return '';
  if (typeof dateVal === 'string') {
    const ymdMatch = dateVal.trim().match(/^(\d{4})-(\d{2})-(\d{2})/);
    if (ymdMatch) {
      const [, y, m, d] = ymdMatch;
      const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
      const monthIdx = parseInt(m, 10) - 1;
      if (monthIdx >= 0 && monthIdx < 12) {
        return `${monthNames[monthIdx]} ${parseInt(d, 10)}, ${y}`;
      }
    }
  }
  const parsed = new Date(typeof dateVal === 'string' ? dateVal.replace(' ', 'T') : dateVal);
  if (isNaN(parsed.getTime())) return String(dateVal);
  return parsed.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
};

export const buildFgmuTemplateData = (ticket = {}, feedbackData = null, signaturesMeta = null) => {
  const t = ticket.ticket || ticket || {};
  const details = t.details || {};
  const assignment = t.assignment || (Array.isArray(t.assignments) && t.assignments[t.assignments.length - 1]) || (Array.isArray(t.assignments) && t.assignments[0]) || {};
  const feedback = feedbackData || t.feedback || {};

  const dateFiling = formatDocDate(t.submitted_at || t.created_at || t.date || new Date());

  const dateStarted = formatDocDate(
    assignment.implementation_date ||
    t.implementationDate ||
    t.implementation_date ||
    assignment.dispatched_at ||
    t.scheduled_date ||
    t.project_target_date ||
    assignment.assigned_at ||
    t.submitted_at ||
    t.created_at ||
    ''
  );

  const isCompleted = t.status === 'closed' || t.status === 'resolved' || t.status === 'completed' || !!t.completed_at;
  const dateCompleted = isCompleted ? formatDocDate(t.completed_at || t.updated_at) : '—';

  const building = details.college_building || t.college_building || t.location || details.location || 'Campus Facility';
  const room = details.office_room || t.office_room || t.officeRoom || details.room || 'N/A';
  const fund = details.source_of_fund || t.source_of_fund || t.sourceOfFund || details.fund || 'N/A';

  const userFullName = t.user ? `${t.user.first_name || ''} ${t.user.last_name || ''}`.trim() : '';
  const directFullName = (t.first_name || t.last_name) ? `${t.first_name || ''} ${t.last_name || ''}`.trim() : '';
  const baseRequestor = (
    t.requestedBy ||
    t.requested_by ||
    t.requester ||
    details.requesting_personnel ||
    details.end_user ||
    userFullName ||
    directFullName ||
    t.user_name ||
    'End User'
  ).trim();

  const contactNo = (
    t.contact_number ||
    t.requester_contact ||
    details.contact_number ||
    details.contact_no ||
    t.details?.contact_number ||
    t.details?.contact_no ||
    t.user?.contact_number ||
    t.user?.requester_contact ||
    ''
  ).trim();

  const requestor = baseRequestor;

  const workingDays = String(
    t.working_days ||
    assignment.working_days ||
    t.project_working_days ||
    t.workingDays ||
    t.total_working_days ||
    '1'
  );

  let jobParticulars = (
    t.job_description ||
    t.description ||
    t.title ||
    t.project_title ||
    t.service_type ||
    t.service ||
    'General maintenance and repair service.'
  ).trim();

  const serviceCategory = t.service || t.service_type || t.type;
  if (serviceCategory && serviceCategory !== 'General' && !jobParticulars.toLowerCase().includes(serviceCategory.toLowerCase())) {
    jobParticulars = `[${serviceCategory}]\n${jobParticulars}`;
  }

  let rawWorkers = [];
  if (Array.isArray(t.assignments) && t.assignments.length > 0) {
    t.assignments.forEach(a => {
      const name = a.personnel_name || a.assigned_to_name || a.worker_name || a.name || a.personnel?.name || a.worker?.name || '';
      if (name) rawWorkers.push(...name.split(/[,;\n]+/));
    });
  }
  if (Array.isArray(t.my_unit_assignments) && t.my_unit_assignments.length > 0) {
    t.my_unit_assignments.forEach(a => {
      const name = a.worker_name || a.personnel_name || a.name || '';
      if (name) rawWorkers.push(...name.split(/[,;\n]+/));
    });
  }
  if (Array.isArray(t.other_unit_assignments) && t.other_unit_assignments.length > 0) {
    t.other_unit_assignments.forEach(a => {
      const name = a.worker_name || a.personnel_name || a.name || '';
      if (name) rawWorkers.push(...name.split(/[,;\n]+/));
    });
  }
  if (Array.isArray(t.personnel) && t.personnel.length > 0) {
    t.personnel.forEach(p => {
      const name = typeof p === 'string' ? p : (p.name || p.personnel_name || '');
      if (name) rawWorkers.push(...name.split(/[,;\n]+/));
    });
  }
  const fallbackWorkers = assignment.personnel_name || assignment.worker_name || t.assignedWorker || t.assigned_worker || t.assigned_personnel || '';
  if (fallbackWorkers && typeof fallbackWorkers === 'string') {
    rawWorkers.push(...fallbackWorkers.split(/[,;\n]+/));
  }

  const personnelNames = Array.from(new Set(rawWorkers.map(n => n.trim()))).filter(name => {
    const lower = name.toLowerCase();
    return lower && lower !== 'unassigned' && lower !== 'n/a' && lower !== 'none';
  });

  const personnelData = {};
  for (let i = 1; i <= 10; i++) {
    const pName = personnelNames[i - 1] || '';
    personnelData[`Personnel_${i}`] = pName;
    personnelData[`personnel_${i}`] = pName;
    personnelData[`Personnel${i}`] = pName;
  }

  const remarks = (
    feedback.remarks ||
    t.remarks ||
    details.remarks ||
    ''
  ).trim();

  const ticketRef = String(t.ticket_number || t.reference_number || t.ticketRef || t.ticketId || t.id || '0000');
  const jrNo = details.jr_no || t.jr_no || ticketRef;

  const isLeau = t.unit_code === 'LEAU' || t.unit === 'LEAU' || t.unit_id === 2 || (typeof t.id === 'string' && t.id.includes('LEAU'));
  const unitCode = isLeau ? 'LEAU' : 'FGMU';

  const revUser = t.reviewed_by_user || null;
  const isDirectorApprover = (revUser?.role === 'director')
    || (t.reviewer_role === 'director')
    || (t.is_escalated_to_director == 1)
    || (!revUser && !t.reviewer_name && !!signaturesMeta?.director);

  const approverName = (
    revUser?.name ||
    t.reviewer_name ||
    t.approved_by ||
    (isDirectorApprover ? signaturesMeta?.director?.name : signaturesMeta?.dispatcher?.name) ||
    (signaturesMeta?.director?.name || '')
  ).trim();

  const unitAndRole = isDirectorApprover ? 'Director' : `${unitCode} Head`;

  const isApprovedOrLater = ['approved', 'processing', 'resolved', 'closed'].includes(t.status) || !!t.reviewed_at || !!assignment.assigned_at;
  const rawApprovalDate = t.reviewed_at || t.approved_at || assignment.assigned_at || (isApprovedOrLater ? (t.created_at || new Date()) : null);
  const approvalDate = rawApprovalDate ? formatDocDate(rawApprovalDate) : '';

  const dispUser = t.dispatched_by_user || null;
  const issuerName = (
    dispUser?.name ||
    t.dispatcher_name ||
    signaturesMeta?.dispatcher?.name ||
    (dispUser?.role === 'director' ? (signaturesMeta?.director?.name || '') : '') ||
    ''
  ).trim();

  return {
    Date: dateFiling,
    Building: building,
    Room: room,
    Fund: fund,
    Requestor: requestor,
    requestor: requestor,
    Requester: requestor,
    requester: requestor,
    contact_no: contactNo,
    Contact_no: contactNo,
    contact_number: contactNo,
    Working_days: workingDays,
    ' Working_days ': workingDays,
    Date_started: dateStarted,
    ' Date_started ': dateStarted,
    'Date Completed': dateCompleted,
    Date_completed: dateCompleted,
    Job_particulars: jobParticulars,
    ...personnelData,
    Remarks: remarks,
    remarks: remarks,
    JR_No: jrNo,
    'JR No.': jrNo,
    JR_no: jrNo,
    ticketId: String(t.ticketId || t.id || '0000'),
    ticketRef: ticketRef,
    unitCode: unitCode,
    Approved_by: approverName,
    approved_by: approverName,
    'Unit&Role': unitAndRole,
    'Unit&amp;Role': unitAndRole,
    'Unit & Role': unitAndRole,
    'unit_and_role': unitAndRole,
    UnitAndRole: unitAndRole,
    Approval_Date: approvalDate,
    approval_date: approvalDate,
    Issued_by: issuerName,
    issued_by: issuerName,
    Unit: unitCode,
    unit: unitCode,
  };
};
