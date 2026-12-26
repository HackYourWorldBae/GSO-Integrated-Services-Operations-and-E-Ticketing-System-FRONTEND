import { describe, it, expect } from 'vitest';
import {
  isFeedbackEligible,
  validateEvaluationForm,
  canRequestNewService,
  needsMaterialsConfirmation,
  isBorrowingActionNeeded,
  getBorrowingActionType,
  isTicketActionRequired,
  getRequesterActionItems,
} from '../userRatingPolicy';

describe('User Rating Policy & Evaluation Enforcement', () => {
  it('correctly identifies resolved FGMU/LEAU tickets requiring feedback', () => {
    const resolvedTicket = {
      ticketId: 'FGMU-TIC-1-2026',
      unit: 'FGMU',
      unit_id: 1,
      status: 'resolved',
      current_step: 7,
      service_type: 'Carpentry',
      isClosed: false,
    };
    expect(isFeedbackEligible(resolvedTicket)).toBe(true);
  });

  it('does NOT lock out active processing tickets even if current_step is 6 (Job Started)', () => {
    const activeJobStarted = {
      ticketId: 'FGMU-TIC-9-2026',
      unit: 'FGMU',
      unit_id: 1,
      status: 'processing',
      current_step: 6,
      service_type: 'Electrical Work',
      isClosed: false,
    };
    expect(isFeedbackEligible(activeJobStarted)).toBe(false);
    expect(canRequestNewService([activeJobStarted])).toBe(true);
  });

  it('excludes SSU incident tickets even when status is resolved', () => {
    const ssuResolved = {
      ticketId: 'SSU-TIC-4-2026',
      unit: 'SSU',
      unit_id: 3,
      status: 'resolved',
      current_step: 4,
      service_type: 'Incident Report',
      isClosed: false,
    };
    expect(isFeedbackEligible(ssuResolved)).toBe(false);
  });

  it('excludes borrowing tickets from service satisfaction ratings', () => {
    const borrowingTicket = {
      ticketId: 'LEAU-TIC-2-2026',
      unit: 'LEAU',
      unit_id: 2,
      status: 'resolved',
      current_step: 7,
      service_type: 'Borrowing of Plants',
      isClosed: false,
    };
    expect(isFeedbackEligible(borrowingTicket)).toBe(false);
  });

  it('excludes tickets that are already closed, completed, or have feedback', () => {
    expect(isFeedbackEligible({
      ticketId: 'FGMU-TIC-3-2026',
      unit: 'FGMU',
      unit_id: 1,
      status: 'closed',
      current_step: 7,
      isClosed: true,
    })).toBe(false);

    expect(isFeedbackEligible({
      ticketId: 'FGMU-TIC-5-2026',
      unit: 'FGMU',
      unit_id: 1,
      status: 'resolved',
      current_step: 7,
      isClosed: false,
      feedback: { id: 12, quality_rating: 5 },
    })).toBe(false);
  });

  it('blocks requestor from requesting a new service when previous job is unrated', () => {
    const tickets = [
      { ticketId: 'FGMU-1', unit: 'FGMU', unit_id: 1, status: 'resolved', current_step: 7, isClosed: false },
      { ticketId: 'FGMU-2', unit: 'FGMU', unit_id: 1, status: 'approved', current_step: 4, isClosed: false },
    ];
    expect(canRequestNewService(tickets)).toBe(false);
  });

  it('allows requestor to request a new service when all previous jobs are rated or non-resolved', () => {
    const tickets = [
      { ticketId: 'FGMU-1', unit: 'FGMU', unit_id: 1, status: 'closed', current_step: 7, isClosed: true },
      { ticketId: 'FGMU-2', unit: 'FGMU', unit_id: 1, status: 'processing', current_step: 6, isClosed: false },
    ];
    expect(canRequestNewService(tickets)).toBe(true);
  });

  it('rejects evaluation form when remarks are empty or whitespace only', () => {
    const formEmptyRemarks = {
      completionStatus: 'on-time',
      ratings: { quality: 5, efficiency: 5, timeliness: 5 },
      remarks: '',
    };
    const formWhitespaceRemarks = {
      completionStatus: 'on-time',
      ratings: { quality: 5, efficiency: 5, timeliness: 5 },
      remarks: '    ',
    };
    expect(validateEvaluationForm(formEmptyRemarks)).toBe(false);
    expect(validateEvaluationForm(formWhitespaceRemarks)).toBe(false);
  });

  it('accepts evaluation form when remarks and all ratings are provided', () => {
    const validForm = {
      completionStatus: 'on-time',
      ratings: { quality: 4, efficiency: 5, timeliness: 5 },
      remarks: 'Staff was very respectful and finished cleanly.',
    };
    expect(validateEvaluationForm(validForm)).toBe(true);
  });

  it('requires remarks even when completion status is not-completed', () => {
    const formNotCompletedNoRemarks = {
      completionStatus: 'not-completed',
      notCompletedReasons: { lackMaterials: true },
      remarks: '',
    };
    const formNotCompletedWithRemarks = {
      completionStatus: 'not-completed',
      notCompletedReasons: { lackMaterials: true },
      remarks: 'Materials were out of stock so the task could not proceed.',
    };
    expect(validateEvaluationForm(formNotCompletedNoRemarks)).toBe(false);
    expect(validateEvaluationForm(formNotCompletedWithRemarks)).toBe(true);
  });

  it('detects required materials confirmation needing requester action', () => {
    const waiting = {
      id: 'FGMU-MAT-1',
      status: 'pending',
      required_materials: [{ id: 1, material_name: 'PVC Pipe' }],
      required_materials_status: 'awaiting_requestor',
    };
    const ready = {
      ...waiting,
      required_materials_status: 'requestor_ready',
    };
    const approved = {
      ...waiting,
      status: 'approved',
    };
    expect(needsMaterialsConfirmation(waiting)).toBe(true);
    expect(needsMaterialsConfirmation(ready)).toBe(false);
    expect(needsMaterialsConfirmation(approved)).toBe(false);
  });

  it('detects borrowing ready_for_pickup and overdue actions and prioritizes all action items', () => {
    const overdue = {
      ticketId: 'FGMU-B-1',
      unit: 'FGMU',
      status: 'processing',
      service_type: 'Borrowing of tools/ equipment',
      borrowing: { status: 'overdue' },
    };
    const readyPickup = {
      ticketId: 'LEAU-B-2',
      unit: 'LEAU',
      status: 'processing',
      service_type: 'Borrowing of plants',
      borrowing: { status: 'ready_for_pickup' },
    };
    const materials = {
      ticketId: 'FGMU-M-3',
      unit: 'FGMU',
      status: 'pending',
      required_materials: [{ id: 1, material_name: 'Paint' }],
      required_materials_status: 'awaiting_requestor',
    };
    const unrated = {
      ticketId: 'LEAU-R-4',
      unit: 'LEAU',
      unit_id: 2,
      status: 'resolved',
      current_step: 7,
      service_type: 'Mowing/ Weeding',
    };
    const normal = {
      ticketId: 'FGMU-N-5',
      unit: 'FGMU',
      status: 'pending',
      service_type: 'Electrical Work',
    };

    expect(getBorrowingActionType(overdue)).toBe('overdue_return');
    expect(getBorrowingActionType(readyPickup)).toBe('ready_for_pickup');
    expect(isBorrowingActionNeeded(overdue)).toBe(true);
    expect(isBorrowingActionNeeded(readyPickup)).toBe(true);
    expect(isBorrowingActionNeeded(normal)).toBe(false);
    expect(isTicketActionRequired(normal)).toBe(false);

    const ordered = getRequesterActionItems([unrated, normal, materials, readyPickup, overdue]);
    expect(ordered.map((i) => i.actionType)).toEqual([
      'overdue_return',
      'ready_for_pickup',
      'materials_needed',
      'awaiting_rating',
    ]);
  });
});
