import assert from 'node:assert/strict';
import test from 'node:test';
import { createTicketsCsv, getReportData } from './reporting.js';

const ticket = (id, createdAt, status = 'New', subject = `Issue ${id}`) => ({
  id,
  ticketNumber: `HD-2026-${String(id).padStart(4, '0')}`,
  subject,
  description: 'A sample report ticket.',
  customerId: 'customer-1',
  status,
  priority: 'High',
  categoryId: 'category-1',
  assigneeId: 'agent-1',
  createdAt,
  updatedAt: status === 'Resolved' ? '2026-03-08T12:00:00.000Z' : createdAt,
  tags: [],
  channel: 'Email',
  attachments: [],
  messages: [],
});

function reportFixture() {
  return {
    tickets: [
      ticket(1, '2026-03-08T10:00:00.000Z', 'Resolved'),
      ticket(2, '2026-03-02T10:00:00.000Z'),
      ticket(3, '2026-02-01T10:00:00.000Z'),
    ],
    customers: [
      {
        id: 'customer-1',
        name: 'Nneka Eze',
        company: 'Daybreak Logistics',
      },
    ],
    agents: [{ id: 'agent-1', name: 'Amina Yusuf' }],
    categories: [{ id: 'category-1', name: 'Orders' }],
  };
}

test('report calculations respect the selected date range and resolution statuses', () => {
  const report = getReportData(
    reportFixture(),
    { range: '7d' },
    new Date('2026-03-08T16:00:00.000Z'),
  );

  assert.equal(report.summary.total, 2);
  assert.equal(report.summary.resolved, 1);
  assert.equal(report.summary.resolutionRate, 50);
  assert.equal(report.summary.open, 1);
  assert.equal(report.statusCounts.Resolved, 1);
});

test('custom report date bounds and CSV quoting are applied', () => {
  const data = reportFixture();
  const report = getReportData(
    data,
    { range: 'custom', startDate: '2026-03-08', endDate: '2026-03-08' },
    new Date('2026-03-08T16:00:00.000Z'),
  );
  const csv = createTicketsCsv(
    [{ ...report.tickets[0], subject: '=SUM(A1:A2), "quoted"' }],
    data,
  );

  assert.equal(report.tickets.length, 1);
  assert.match(csv, /"'=SUM\(A1:A2\), ""quoted"""/);
  assert.match(csv, /"Amina Yusuf"/);
});
