import assert from 'node:assert/strict';
import test from 'node:test';
import {
  addTicketMessage,
  createTicketRecord,
  deleteTicketRecord,
  updateTicketRecord,
} from './ticketOperations.js';
import { createSampleData } from './sampleData.js';
import { validateHelpdeskData } from './validateHelpdeskData.js';

function validInput(data) {
  return {
    subject: 'Demo ticket from tests',
    description: 'A focused test ticket with valid references.',
    customerId: data.customers[0].id,
    status: 'New',
    priority: 'Normal',
    categoryId: data.categories[0].id,
    assigneeId: data.agents[0].id,
    tags: ['test'],
    channel: 'Email',
    attachments: [{ name: 'receipt.pdf', size: 1024, type: 'application/pdf' }],
  };
}

test('ticket creation generates the next reference and metadata-only attachments', () => {
  const data = createSampleData();
  const result = createTicketRecord(data, validInput(data));

  assert.equal(result.ticket.ticketNumber, 'HD-2026-0031');
  assert.equal(result.data.preferences.nextTicketSequence, 32);
  assert.equal(result.ticket.attachments[0].name, 'receipt.pdf');
  assert.equal('content' in result.ticket.attachments[0], false);
  assert.equal(validateHelpdeskData(result.data).valid, true);
});

test('updating a ticket status preserves its existing assignment', () => {
  const data = createSampleData();
  const ticket = data.tickets.find((item) => item.assigneeId);
  const result = updateTicketRecord(data, ticket.id, { status: 'Resolved' });

  assert.equal(result.ticket.assigneeId, ticket.assigneeId);
  assert.equal(result.ticket.status, 'Resolved');
  assert.equal(result.ticket.messages.at(-1).type, 'system');
  assert.match(result.ticket.messages.at(-1).body, /Status changed from/);
  assert.equal(validateHelpdeskData(result.data).valid, true);
});

test('messages update the timeline and deletions do not reuse ticket references', () => {
  let data = createSampleData();
  const created = createTicketRecord(data, validInput(data));
  data = created.data;
  const replied = addTicketMessage(data, created.ticket.id, {
    authorType: 'agent',
    authorId: data.agents[0].id,
    type: 'internalNote',
    body: 'Check the account record before responding.',
  });
  assert.equal(replied.ticket.messages.at(-1).type, 'internalNote');

  data = deleteTicketRecord(replied.data, created.ticket.id).data;
  const next = createTicketRecord(data, validInput(data));
  assert.equal(next.ticket.ticketNumber, 'HD-2026-0032');
});
