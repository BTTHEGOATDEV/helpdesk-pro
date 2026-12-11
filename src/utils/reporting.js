const CLOSED_STATUSES = new Set(['Resolved', 'Closed']);
const OPEN_STATUSES = new Set([
  'New',
  'In Progress',
  'Waiting on Customer',
]);

function inRange(ticket, start, end) {
  const created = new Date(ticket.createdAt).getTime();
  return created >= start.getTime() && created <= end.getTime();
}

function startOfDay(value) {
  const date = new Date(value);
  date.setHours(0, 0, 0, 0);
  return date;
}

function endOfDay(value) {
  const date = new Date(value);
  date.setHours(23, 59, 59, 999);
  return date;
}

function getDateBounds({ range, startDate, endDate }, now = new Date()) {
  const end = endDate ? endOfDay(`${endDate}T00:00:00`) : endOfDay(now);
  if (range === 'custom') {
    const start = startDate
      ? startOfDay(`${startDate}T00:00:00`)
      : startOfDay(new Date(end.getTime() - 29 * 24 * 60 * 60 * 1000));
    return start.getTime() <= end.getTime()
      ? { start, end }
      : { start: end, end: start };
  }
  if (range === 'all') return { start: new Date(0), end };
  const days = Number.parseInt(range, 10) || 30;
  return {
    start: startOfDay(new Date(end.getTime() - (days - 1) * 24 * 60 * 60 * 1000)),
    end,
  };
}

function formatDay(date) {
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${date.getFullYear()}-${month}-${day}`;
}

export function getReportData(data, options = {}, now = new Date()) {
  const { start, end } = getDateBounds(options, now);
  const tickets = data.tickets.filter((ticket) => inRange(ticket, start, end));
  const statusCounts = Object.fromEntries(
    ['New', 'In Progress', 'Waiting on Customer', 'Resolved', 'Closed'].map(
      (status) => [
        status,
        tickets.filter((ticket) => ticket.status === status).length,
      ],
    ),
  );
  const priorityCounts = Object.fromEntries(
    ['Urgent', 'High', 'Normal', 'Low'].map((priority) => [
      priority,
      tickets.filter((ticket) => ticket.priority === priority).length,
    ]),
  );
  const resolved = tickets.filter((ticket) => CLOSED_STATUSES.has(ticket.status));
  const resolutionHours = resolved
    .map(
      (ticket) =>
        (new Date(ticket.updatedAt).getTime() -
          new Date(ticket.createdAt).getTime()) /
        (60 * 60 * 1000),
    )
    .filter((hours) => Number.isFinite(hours) && hours >= 0);
  const assignedOpen = tickets.filter(
    (ticket) => OPEN_STATUSES.has(ticket.status) && ticket.assigneeId,
  );
  const needsAttention = tickets.filter((ticket) => {
    if (!OPEN_STATUSES.has(ticket.status)) return false;
    return (
      now.getTime() - new Date(ticket.createdAt).getTime() >
      24 * 60 * 60 * 1000
    );
  });

  const byCategory = new Map();
  for (const ticket of tickets) {
    const category = data.categories.find(
      (item) => item.id === ticket.categoryId,
    );
    const name = category?.name ?? 'Uncategorized';
    byCategory.set(name, (byCategory.get(name) ?? 0) + 1);
  }

  const byDay = new Map();
  for (const ticket of tickets) {
    const day = formatDay(new Date(ticket.createdAt));
    byDay.set(day, (byDay.get(day) ?? 0) + 1);
  }
  const dailyVolume = [...byDay.entries()]
    .sort(([left], [right]) => left.localeCompare(right))
    .map(([date, count]) => ({ date, count }));

  return {
    tickets,
    start,
    end,
    statusCounts,
    priorityCounts,
    categoryCounts: [...byCategory.entries()]
      .map(([name, count]) => ({ name, count }))
      .sort((left, right) => right.count - left.count),
    dailyVolume,
    summary: {
      total: tickets.length,
      resolved: resolved.length,
      resolutionRate: tickets.length
        ? Math.round((resolved.length / tickets.length) * 100)
        : 0,
      averageResolutionHours: resolutionHours.length
        ? resolutionHours.reduce((sum, hours) => sum + hours, 0) /
          resolutionHours.length
        : null,
      open: tickets.filter((ticket) => OPEN_STATUSES.has(ticket.status)).length,
      assignedOpen: assignedOpen.length,
      needsAttention: needsAttention.length,
    },
  };
}

function safeCsvValue(value) {
  const text = String(value ?? '');
  const protectedText = /^[\s]*[=+\-@]/.test(text) ? `'${text}` : text;
  return `"${protectedText.replaceAll('"', '""')}"`;
}

export function createTicketsCsv(tickets, data) {
  const customerById = new Map(data.customers.map((item) => [item.id, item]));
  const agentById = new Map(data.agents.map((item) => [item.id, item]));
  const categoryById = new Map(data.categories.map((item) => [item.id, item]));
  const columns = [
    'Ticket',
    'Subject',
    'Customer',
    'Company',
    'Status',
    'Priority',
    'Category',
    'Assigned agent',
    'Channel',
    'Created',
    'Last updated',
  ];
  const rows = tickets.map((ticket) => {
    const customer = customerById.get(ticket.customerId);
    const agent = agentById.get(ticket.assigneeId);
    const category = categoryById.get(ticket.categoryId);
    return [
      ticket.ticketNumber,
      ticket.subject,
      customer?.name,
      customer?.company,
      ticket.status,
      ticket.priority,
      category?.name,
      agent?.name ?? 'Unassigned',
      ticket.channel,
      ticket.createdAt,
      ticket.updatedAt,
    ];
  });
  return [columns, ...rows]
    .map((row) => row.map(safeCsvValue).join(','))
    .join('\r\n');
}
