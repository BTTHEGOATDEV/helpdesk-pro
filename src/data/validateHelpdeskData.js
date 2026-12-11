import {
  TICKET_CHANNELS,
  TICKET_PRIORITIES,
  TICKET_STATUSES,
} from './sampleData.js';

const isRecord = (value) =>
  value !== null && typeof value === 'object' && !Array.isArray(value);

const isNonEmptyString = (value) =>
  typeof value === 'string' && value.trim().length > 0;

const hasUniqueValues = (items, selectValue) => {
  const values = items.map(selectValue);
  return new Set(values).size === values.length;
};

const isIsoDate = (value) =>
  typeof value === 'string' &&
  Number.isFinite(Date.parse(value)) &&
  new Date(value).toISOString() === value;

const CUSTOMER_STATUSES = ['Active', 'At Risk', 'Inactive'];
const REPORT_RANGES = ['7d', '30d', '90d', 'all'];
const DEMO_ROLES = ['Supervisor', 'Support Agent', 'Read-only Manager'];

export function validateHelpdeskData(data) {
  const errors = [];

  if (!isRecord(data)) {
    return { valid: false, errors: ['Saved data must be an object.'] };
  }

  if (data.schemaVersion !== 1) {
    errors.push('The saved data version is not supported.');
  }

  const collectionNames = ['tickets', 'customers', 'agents', 'categories'];
  for (const name of collectionNames) {
    if (!Array.isArray(data[name])) {
      errors.push(`The ${name} collection is missing or invalid.`);
    }
  }

  if (errors.length > 0) return { valid: false, errors };

  const { tickets, customers, agents, categories } = data;
  for (const [name, items] of Object.entries({
    tickets,
    customers,
    agents,
    categories,
  })) {
    if (
      !items.every((item) => isRecord(item) && isNonEmptyString(item.id)) ||
      !hasUniqueValues(
        items,
        (item) => (isRecord(item) ? item.id : undefined),
      )
    ) {
      errors.push(`${name} must contain records with unique IDs.`);
    }
  }

  const customerIds = new Set(
    customers.filter(isRecord).map((customer) => customer.id),
  );
  const agentIds = new Set(agents.filter(isRecord).map((agent) => agent.id));
  const categoryIds = new Set(
    categories.filter(isRecord).map((category) => category.id),
  );

  if (
    !customers.every(
      (customer) =>
        isRecord(customer) &&
        isNonEmptyString(customer.name) &&
        isNonEmptyString(customer.email) &&
        isNonEmptyString(customer.company) &&
        isNonEmptyString(customer.location) &&
        isNonEmptyString(customer.phone) &&
        CUSTOMER_STATUSES.includes(customer.status),
    )
  ) {
    errors.push('Customer records contain missing required fields.');
  }

  if (
    !agents.every(
      (agent) =>
        isRecord(agent) &&
        isNonEmptyString(agent.name) &&
        isNonEmptyString(agent.email) &&
        isNonEmptyString(agent.role) &&
        isNonEmptyString(agent.initials),
    )
  ) {
    errors.push('Agent records contain missing required fields.');
  }

  if (
    !categories.every(
      (category) => isRecord(category) && isNonEmptyString(category.name),
    )
  ) {
    errors.push('Category records contain missing names.');
  }

  if (
    !isRecord(data.preferences) ||
    !DEMO_ROLES.includes(data.preferences.demoRole) ||
    !REPORT_RANGES.includes(data.preferences.reportRange) ||
    !Number.isInteger(data.preferences.nextTicketSequence) ||
    data.preferences.nextTicketSequence < 1 ||
    (data.preferences.currentAgentId !== null &&
      !agentIds.has(data.preferences.currentAgentId)) ||
    !isRecord(data.preferences.notifications) ||
    typeof data.preferences.notifications.emailUpdates !== 'boolean' ||
    typeof data.preferences.notifications.inAppUpdates !== 'boolean'
  ) {
    errors.push('Workspace preferences are invalid.');
  }

  if (
    !hasUniqueValues(
      tickets,
      (ticket) => (isRecord(ticket) ? ticket.ticketNumber : undefined),
    ) ||
    tickets.some(
      (ticket) =>
        !isRecord(ticket) ||
        !/^HD-2026-\d{4,}$/.test(ticket.ticketNumber ?? ''),
    )
  ) {
    errors.push('Ticket reference numbers must be unique and use HD-2026-NNNN format.');
  }

  for (const ticket of tickets) {
    if (!isRecord(ticket)) continue;

    if (
      !isNonEmptyString(ticket.subject) ||
      !isNonEmptyString(ticket.description)
    ) {
      errors.push(`Ticket ${ticket.id} is missing a subject or description.`);
    }

    if (!customerIds.has(ticket.customerId)) {
      errors.push(`Ticket ${ticket.id} references an unknown customer.`);
    }

    if (!categoryIds.has(ticket.categoryId)) {
      errors.push(`Ticket ${ticket.id} references an unknown category.`);
    }

    if (
      ticket.assigneeId !== null &&
      !agentIds.has(ticket.assigneeId)
    ) {
      errors.push(`Ticket ${ticket.id} references an unknown assigned agent.`);
    }

    if (!TICKET_STATUSES.includes(ticket.status)) {
      errors.push(`Ticket ${ticket.id} has an unsupported status.`);
    }

    if (!TICKET_PRIORITIES.includes(ticket.priority)) {
      errors.push(`Ticket ${ticket.id} has an unsupported priority.`);
    }

    if (!TICKET_CHANNELS.includes(ticket.channel)) {
      errors.push(`Ticket ${ticket.id} has an unsupported channel.`);
    }

    if (
      !isIsoDate(ticket.createdAt) ||
      !isIsoDate(ticket.updatedAt) ||
      Date.parse(ticket.updatedAt) < Date.parse(ticket.createdAt)
    ) {
      errors.push(`Ticket ${ticket.id} has invalid creation or update dates.`);
    }

    if (
      !Array.isArray(ticket.tags) ||
      !ticket.tags.every(isNonEmptyString)
    ) {
      errors.push(`Ticket ${ticket.id} has invalid tags.`);
    }

    if (
      !Array.isArray(ticket.attachments) ||
      !ticket.attachments.every(
        (attachment) =>
          isRecord(attachment) &&
          isNonEmptyString(attachment.id) &&
          isNonEmptyString(attachment.name) &&
          isNonEmptyString(attachment.type) &&
          Number.isFinite(attachment.size) &&
          attachment.size >= 0 &&
          !('content' in attachment),
      )
    ) {
      errors.push(`Ticket ${ticket.id} has invalid attachment metadata.`);
    }

    if (
      !Array.isArray(ticket.messages) ||
      ticket.messages.length === 0 ||
      !ticket.messages.every(
        (message) =>
          isRecord(message) &&
          isNonEmptyString(message.id) &&
          isNonEmptyString(message.body) &&
          isIsoDate(message.createdAt),
      )
    ) {
      errors.push(`Ticket ${ticket.id} must have a valid communication timeline.`);
      continue;
    }

    if (!hasUniqueValues(ticket.messages, (message) => message.id)) {
      errors.push(`Ticket ${ticket.id} contains duplicate timeline IDs.`);
    }

    let previousMessageTime = Date.parse(ticket.createdAt);
    for (const message of ticket.messages) {
      const messageTime = Date.parse(message.createdAt);
      if (
        messageTime < previousMessageTime ||
        messageTime > Date.parse(ticket.updatedAt)
      ) {
        errors.push(`Ticket ${ticket.id} has an out-of-order timeline.`);
        break;
      }
      previousMessageTime = messageTime;

      const validAuthor =
        (message.authorType === 'customer' &&
          customerIds.has(message.authorId)) ||
        (message.authorType === 'agent' && agentIds.has(message.authorId)) ||
        (message.authorType === 'system' && message.authorId === null);
      const validType =
        (message.type === 'publicReply' &&
          ['customer', 'agent'].includes(message.authorType)) ||
        (message.type === 'internalNote' &&
          message.authorType === 'agent') ||
        (message.type === 'system' && message.authorType === 'system');

      if (!validAuthor || !validType) {
        errors.push(`Ticket ${ticket.id} has an invalid timeline author or type.`);
        break;
      }
    }
  }

  return { valid: errors.length === 0, errors };
}
