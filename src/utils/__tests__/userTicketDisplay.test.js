import { describe, it, expect } from 'vitest';
import {
  formatFriendlyStatusLabel,
  formatFriendlyStepLabel,
  cleanStaffUpdateText,
  getCurrentStepLabel,
} from '../userTicketDisplay';

describe('userTicketDisplay helpers', () => {
  describe('formatFriendlyStatusLabel', () => {
    it('returns On Hold when approval is delayed', () => {
      expect(formatFriendlyStatusLabel({ is_approval_delayed: true, statusLabel: 'Pending Approval' })).toBe('On Hold');
    });

    it('maps bureaucratic status labels to plain English', () => {
      expect(formatFriendlyStatusLabel({ statusLabel: 'Pending Approval' })).toBe('Waiting for Review');
      expect(formatFriendlyStatusLabel({ statusLabel: 'Queued for Dispatch' })).toBe('Approved · Scheduling');
      expect(formatFriendlyStatusLabel({ statusLabel: 'Approved - Awaiting Inventory Assignment' })).toBe('Approved · Preparing Items');
      expect(formatFriendlyStatusLabel({ statusLabel: 'Inventory Assigned - Awaiting Pickup Prep' })).toBe('Items Reserved');
      expect(formatFriendlyStatusLabel({ statusLabel: 'Returned & Completed' })).toBe('Returned');
      expect(formatFriendlyStatusLabel({ statusLabel: 'Awaiting User Rating' })).toBe('Ready to Rate');
      expect(formatFriendlyStatusLabel({ statusLabel: 'For Ocular Inspection' })).toBe('Site Check Scheduled');
      expect(formatFriendlyStatusLabel({ status_label: 'Under Ocular Inspection' })).toBe('Site Check Scheduled');
      expect(formatFriendlyStatusLabel({ statusLabel: 'Under Investigation' })).toBe('Under Review');
    });

    it('preserves unknown labels and defaults empty input to In Progress', () => {
      expect(formatFriendlyStatusLabel({ statusLabel: 'Ready for Pickup' })).toBe('Ready for Pickup');
      expect(formatFriendlyStatusLabel({ statusLabel: '' })).toBe('In Progress');
      expect(formatFriendlyStatusLabel(null)).toBe('In Progress');
    });
  });

  describe('formatFriendlyStepLabel', () => {
    it('maps verbose step names to friendly labels', () => {
      expect(formatFriendlyStepLabel('Digital Submission')).toBe('Request Sent');
      expect(formatFriendlyStepLabel('Ticket Creation')).toBe('Received');
      expect(formatFriendlyStepLabel('Approval')).toBe('Approved');
      expect(formatFriendlyStepLabel('Inventory Allocation')).toBe('Items Reserved');
      expect(formatFriendlyStepLabel('Item Picked Up')).toBe('Picked Up');
      expect(formatFriendlyStepLabel('Returned & Completed')).toBe('Returned');
    });

    it('returns non-mapped step labels untouched', () => {
      expect(formatFriendlyStepLabel('Site Check')).toBe('Site Check');
      expect(formatFriendlyStepLabel('')).toBe('');
    });
  });

  describe('cleanStaffUpdateText', () => {
    it('strips leading bracketed ocular inspection headers and excess blank lines', () => {
      const raw = '[OCULAR INSPECTION RESULT - Nov 16, 2026]\nOutcome: Ready\n\n\nBring two bulbs.';
      expect(cleanStaffUpdateText(raw)).toBe('Outcome: Ready\n\nBring two bulbs.');
    });

    it('strips plain ocular headers case-insensitively', () => {
      expect(cleanStaffUpdateText('[ocular inspection result] Scope checked.')).toBe('Scope checked.');
    });

    it('leaves normal staff messages intact and handles empty values', () => {
      expect(cleanStaffUpdateText('Team will arrive at 9 AM.')).toBe('Team will arrive at 9 AM.');
      expect(cleanStaffUpdateText(null)).toBe('');
    });
  });

  describe('getCurrentStepLabel', () => {
    const steps = [
      { label: 'Digital Submission' },
      { label: 'Ticket Creation' },
      { label: 'Approval' },
      { label: 'Returned & Completed' },
    ];

    it('clamps step index and returns friendly label', () => {
      expect(getCurrentStepLabel({ currentStep: 0 }, steps)).toBe('Request Sent');
      expect(getCurrentStepLabel({ currentStep: 2 }, steps)).toBe('Received');
      expect(getCurrentStepLabel({ currentStep: 3 }, steps)).toBe('Approved');
      expect(getCurrentStepLabel({ currentStep: 9 }, steps)).toBe('Returned');
      expect(getCurrentStepLabel({ currentStep: 1 }, [])).toBe('');
    });
  });
});
