import { TICKET_CHANNELS, TICKET_PRIORITIES, TICKET_STATUSES } from './sampleData.js';

const ticketFieldNames = [
  'subject',
  'description',
  'customerId',
  'status',
  'priority',
  'categoryId',
  'assigneeId',
  'tags',
  'channel',
  'attachments',
];

function createId(prefix) {
  const randomId = globalThis.crypto?.randomUUID?.();
  return randomId
    ? `${prefix}-${randomId}`
    : `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}

function getNextSequence(data) {
  const highestExisting = data.tickets.reduce((highest, ticket) => {
    const match = /^HD-2026-(\d+)$/.exec(ticket.ticketNumber);
    return match ? Math.max(highest, Number(match[1])) : highest;
  }, 0);

  return Math.max(data.preferences.nextTicketSequence ?? 1, highestExisting + 1);
}

function normalizeTags(tags) {
  if (!Array.isArray(tags)) return [];
  return [...new Set(tags.map((tag) => tag.trim()).filter(Boolean))];
}

function normalizeAttachments(attachments) {
  if (!Array.isArray(attachments)) return [];
  return attachments.map(({ id, name, size, type }) => ({
    id: id || createId('attachment'),
    name,
    size,
    type: type || 'application/octet-stream',
  }));
}

function ensureTicketReferences(data, ticketInput) {
  if (!data.customers.some((customer) => customer.id === ticketInput.customerId)) {
    throw new Error('Choose a customer from the directory.');
  }
  if (!data.categories.some((category) => category.id === ticketInput.categoryId)) {
    throw new Error('Choose a valid ticket category.');
  }
  if (
    ticketInput.assigneeId &&
    !data.agents.some((agent) => agent.id === ticketInput.assigneeId)
  ) {
    throw new Error('Choose a valid assigned agent.');
  }
  if (!TICKET_STATUSES.includes(ticketInput.status)) {
    throw new Error('Choose a valid ticket status.');
  }
  if (!TICKET_PRIORITIES.includes(ticketInput.priority)) {
    throw new Error('Choose a valid ticket priority.');
  }
  if (!TICKET_CHANNELS.includes(ticketInput.channel)) {
    throw new Error('Choose a valid communication channel.');
  }
}

function nextUpdateDate(ticket) {
  return new Date(
    Math.max(Date.now(), Date.parse(ticket.updatedAt) + 1),
  ).toISOString();
}

export function createTicketRecord(data, input) {
  if (!input.subject?.trim()) throw new Error('Enter a ticket subject.');
  if (!input.description?.trim()) throw new Error('Enter a ticket description.');
  ensureTicketReferences(data, input);

  const sequence = getNextSequence(data);
  const paddedSequence = String(sequence).padStart(4, '0');
  const now = new Date().toISOString();
  const ticket = {
    id: createId('ticket'),
    ticketNumber: `HD-2026-${paddedSequence}`,
    subject: input.subject.trim(),
    description: input.description.trim(),
    customerId: input.customerId,
    status: input.status,
    priority: input.priority,
    categoryId: input.categoryId,
    assigneeId: input.assigneeId || null,
    createdAt: now,
    updatedAt: now,
    messages: [
      {
        id: createId('message'),
        type: 'publicReply',
        authorType: 'customer',
        authorId: input.customerId,
        body: input.description.trim(),
        createdAt: now,
      },
    ],
    tags: normalizeTags(input.tags),
    channel: input.channel,
    attachments: normalizeAttachments(input.attachments),
  };

  return {
    ticket,
    data: {
      ...data,
      tickets: [ticket, ...data.tickets],
      preferences: {
        ...data.preferences,
        nextTicketSequence: sequence + 1,
      },
    },
  };
}

export function updateTicketRecord(data, ticketId, updates) {
  const currentTicket = data.tickets.find((ticket) => ticket.id === ticketId);
  if (!currentTicket) throw new Error('This ticket could not be found.');

  const safeUpdates = Object.fromEntries(
    ticketFieldNames
      .filter((field) => Object.hasOwn(updates, field))
      .map((field) => [field, updates[field]]),
  );
  const updatedAt = nextUpdateDate(currentTicket);
  const nextTicket = {
    ...currentTicket,
    ...safeUpdates,
    subject: safeUpdates.subject?.trim() ?? currentTicket.subject,
    description: safeUpdates.description?.trim() ?? currentTicket.description,
    assigneeId: Object.hasOwn(safeUpdates, 'assigneeId')
      ? safeUpdates.assigneeId || null
      : currentTicket.assigneeId,
    tags: Object.hasOwn(safeUpdates, 'tags')
      ? normalizeTags(safeUpdates.tags)
      : currentTicket.tags,
    attachments: Object.hasOwn(safeUpdates, 'attachments')
      ? normalizeAttachments(safeUpdates.attachments)
      : currentTicket.attachments ?? [],
    updatedAt,
  };

  if (!nextTicket.subject) throw new Error('Enter a ticket subject.');
  if (!nextTicket.description) throw new Error('Enter a ticket description.');
  ensureTicketReferences(data, nextTicket);

  const changes = [];
  if (nextTicket.status !== currentTicket.status) {
    changes.push(`Status changed from ${currentTicket.status} to ${nextTicket.status}.`);
  }
  if (nextTicket.priority !== currentTicket.priority) {
    changes.push(
      `Priority changed from ${currentTicket.priority} to ${nextTicket.priority}.`,
    );
  }
  if (nextTicket.assigneeId !== currentTicket.assigneeId) {
    const previousAgent =
      data.agents.find((agent) => agent.id === currentTicket.assigneeId)?.name ??
      'Unassigned';
    const nextAgent =
      data.agents.find((agent) => agent.id === nextTicket.assigneeId)?.name ??
      'Unassigned';
    changes.push(`Assignment changed from ${previousAgent} to ${nextAgent}.`);
  }
  if (changes.length) {
    nextTicket.messages = [
      ...currentTicket.messages,
      {
        id: createId('message'),
        type: 'system',
        authorType: 'system',
        authorId: null,
        body: changes.join(' '),
        createdAt: updatedAt,
      },
    ];
  }

  return {
    ticket: nextTicket,
    data: {
      ...data,
      tickets: data.tickets.map((ticket) =>
        ticket.id === ticketId ? nextTicket : ticket,
      ),
    },
  };
}

export function addTicketMessage(data, ticketId, messageInput) {
  const currentTicket = data.tickets.find((ticket) => ticket.id === ticketId);
  if (!currentTicket) throw new Error('This ticket could not be found.');
  if (!messageInput.body?.trim()) throw new Error('Write a message before saving.');

  const allowedAuthor =
    (messageInput.authorType === 'agent' &&
      data.agents.some((agent) => agent.id === messageInput.authorId)) ||
    (messageInput.authorType === 'customer' &&
      data.customers.some((customer) => customer.id === messageInput.authorId));
  if (!allowedAuthor) throw new Error('Choose a valid message author.');

  const timestamp = nextUpdateDate(currentTicket);
  const message = {
    id: createId('message'),
    type: messageInput.type === 'internalNote' ? 'internalNote' : 'publicReply',
    authorType: messageInput.authorType,
    authorId: messageInput.authorId,
    body: messageInput.body.trim(),
    createdAt: timestamp,
  };
  const updatedTicket = {
    ...currentTicket,
    messages: [...currentTicket.messages, message],
    updatedAt: timestamp,
  };

  return {
    ticket: updatedTicket,
    data: {
      ...data,
      tickets: data.tickets.map((ticket) =>
        ticket.id === ticketId ? updatedTicket : ticket,
      ),
    },
  };
}

export function deleteTicketRecord(data, ticketId) {
  const ticket = data.tickets.find((item) => item.id === ticketId);
  if (!ticket) throw new Error('This ticket could not be found.');

  return {
    ticket,
    data: {
      ...data,
      tickets: data.tickets.filter((item) => item.id !== ticketId),
    },
  };
}

export function updateHelpdeskPreferences(data, updates) {
  return {
    ...data,
    preferences: {
      ...data.preferences,
      ...updates,
      notifications: {
        ...data.preferences.notifications,
        ...(updates.notifications ?? {}),
      },
    },
  };
}

export function renameCategory(data, categoryId, name) {
  const trimmedName = name.trim();
  if (!trimmedName) throw new Error('Category names cannot be empty.');
  if (
    data.categories.some(
      (category) =>
        category.id !== categoryId &&
        category.name.toLocaleLowerCase() === trimmedName.toLocaleLowerCase(),
    )
  ) {
    throw new Error('A category with that name already exists.');
  }
  if (!data.categories.some((category) => category.id === categoryId)) {
    throw new Error('This category could not be found.');
  }

  return {
    ...data,
    categories: data.categories.map((category) =>
      category.id === categoryId ? { ...category, name: trimmedName } : category,
    ),
  };
}
