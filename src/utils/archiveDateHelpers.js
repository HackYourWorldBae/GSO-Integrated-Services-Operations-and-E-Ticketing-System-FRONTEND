/**
 * archiveDateHelpers.js
 *
 * Tiny dependency-free date/year helpers for archive filtering.
 * Kept separate from archiveBulkExporter.js so archive views don't statically
 * pull PizZip, docxtemplater, or PDF generators into their initial chunks.
 */

export const getTicketYear = (ticket = {}) => {
  if (ticket.submitted_at) {
    const y = new Date(ticket.submitted_at).getFullYear();
    if (!isNaN(y) && y > 2000) return String(y);
  }
  if (ticket.date) {
    const y = new Date(ticket.date).getFullYear();
    if (!isNaN(y) && y > 2000) return String(y);
  }
  if (ticket.completed_at) {
    const y = new Date(ticket.completed_at).getFullYear();
    if (!isNaN(y) && y > 2000) return String(y);
  }
  const idMatch = String(ticket.ticketId || ticket.id || '').match(/-(\d{4})$/);
  if (idMatch) return idMatch[1];
  return String(new Date().getFullYear());
};

export const getAvailableYearsFromTickets = (tickets = []) => {
  const years = new Set();
  tickets.forEach(t => {
    const y = getTicketYear(t);
    if (y) years.add(y);
  });
  if (years.size === 0) {
    years.add(String(new Date().getFullYear()));
  }
  return Array.from(years).sort((a, b) => b.localeCompare(a));
};

export const filterTicketsByYear = (tickets = [], year = 'all') => {
  if (!year || year === 'all') return [...tickets];
  return tickets.filter(t => getTicketYear(t) === String(year));
};
