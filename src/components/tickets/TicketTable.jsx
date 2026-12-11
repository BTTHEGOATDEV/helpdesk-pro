import { ArrowDown, ArrowUp, ArrowUpDown } from 'lucide-react';
import { Link } from 'react-router-dom';
import { PriorityBadge, StatusBadge } from './TicketBadges.jsx';

function formatDate(value, compact = false) {
  const date = new Date(value);
  return new Intl.DateTimeFormat('en-NG', {
    day: 'numeric',
    month: compact ? 'short' : 'short',
    ...(compact ? {} : { year: 'numeric' }),
  }).format(date);
}

function SortButton({ label, sortKey, activeSort, direction, onSort }) {
  const Icon =
    activeSort !== sortKey ? ArrowUpDown : direction === 'asc' ? ArrowUp : ArrowDown;

  return (
    <button
      type="button"
      onClick={() => onSort(sortKey)}
      className="inline-flex items-center gap-1.5 rounded-md outline-none transition hover:text-ink-900 focus-visible:ring-2 focus-visible:ring-teal-700/40"
      aria-label={`Sort by ${label}`}
    >
      {label}
      <Icon aria-hidden="true" size={13} />
    </button>
  );
}

export default function TicketTable({
  tickets,
  customers,
  agents,
  categories,
  compact = false,
  sortable = true,
  sort,
  onSort,
}) {
  const customerById = new Map(customers.map((customer) => [customer.id, customer]));
  const agentById = new Map(agents.map((agent) => [agent.id, agent]));
  const categoryById = new Map(categories.map((category) => [category.id, category]));

  if (!tickets.length) return null;

  return (
    <>
      <div className="hidden overflow-x-auto sm:block">
        <table className="w-full min-w-[820px] border-collapse text-left">
          <thead>
            <tr className="border-b border-warm-200 bg-warm-50/70 text-[11px] font-semibold uppercase tracking-[0.1em] text-ink-500">
              <th className="px-5 py-3.5">
                {sortable ? (
                  <SortButton
                    label="Ticket"
                    sortKey="ticketNumber"
                    activeSort={sort?.key}
                    direction={sort?.direction}
                    onSort={onSort}
                  />
                ) : 'Ticket'}
              </th>
              <th className="px-5 py-3.5">
                {sortable ? (
                  <SortButton
                    label="Customer"
                    sortKey="customer"
                    activeSort={sort?.key}
                    direction={sort?.direction}
                    onSort={onSort}
                  />
                ) : 'Customer'}
              </th>
              <th className="px-5 py-3.5">
                {sortable ? (
                  <SortButton
                    label="Priority"
                    sortKey="priority"
                    activeSort={sort?.key}
                    direction={sort?.direction}
                    onSort={onSort}
                  />
                ) : 'Priority'}
              </th>
              <th className="px-5 py-3.5">
                {sortable ? (
                  <SortButton
                    label="Status"
                    sortKey="status"
                    activeSort={sort?.key}
                    direction={sort?.direction}
                    onSort={onSort}
                  />
                ) : 'Status'}
              </th>
              {!compact && <th className="px-5 py-3.5">Assignee</th>}
              {!compact && <th className="px-5 py-3.5">Category</th>}
              {!compact && (
                <th className="px-5 py-3.5">
                  <SortButton
                    label="Created"
                    sortKey="createdAt"
                    activeSort={sort?.key}
                    direction={sort?.direction}
                    onSort={onSort}
                  />
                </th>
              )}
              <th className="px-5 py-3.5">
                {sortable ? (
                  <SortButton
                    label={compact ? 'Updated' : 'Last updated'}
                    sortKey="updatedAt"
                    activeSort={sort?.key}
                    direction={sort?.direction}
                    onSort={onSort}
                  />
                ) : compact ? 'Updated' : 'Last updated'}
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-warm-100">
            {tickets.map((ticket) => {
              const customer = customerById.get(ticket.customerId);
              const agent = agentById.get(ticket.assigneeId);
              const category = categoryById.get(ticket.categoryId);

              return (
                <tr
                  key={ticket.id}
                  className="group transition hover:bg-warm-50/70"
                >
                  <td className="px-5 py-4">
                    <Link
                      to={`/tickets/${ticket.id}`}
                      className="block rounded-md outline-none focus-visible:ring-2 focus-visible:ring-teal-700/40"
                    >
                      <span className="block text-xs font-semibold text-teal-800">
                        {ticket.ticketNumber}
                      </span>
                      <span className="mt-1 block max-w-[24rem] truncate text-sm font-medium text-ink-950 group-hover:text-teal-900">
                        {ticket.subject}
                      </span>
                    </Link>
                  </td>
                  <td className="px-5 py-4">
                    <p className="text-sm font-medium text-ink-800">
                      {customer?.name ?? 'Unknown customer'}
                    </p>
                    <p className="mt-0.5 text-xs text-ink-500">
                      {customer?.company}
                    </p>
                  </td>
                  <td className="px-5 py-4">
                    <PriorityBadge priority={ticket.priority} />
                  </td>
                  <td className="px-5 py-4">
                    <StatusBadge status={ticket.status} />
                  </td>
                  {!compact && (
                    <td className="px-5 py-4 text-sm text-ink-700">
                      {agent?.name ?? (
                        <span className="text-ink-400">Unassigned</span>
                      )}
                    </td>
                  )}
                  {!compact && (
                    <td className="px-5 py-4 text-sm text-ink-600">
                      {category?.name ?? '—'}
                    </td>
                  )}
                  <td className="px-5 py-4 text-xs text-ink-500">
                    {!compact && (
                      <span className="block">{formatDate(ticket.createdAt)}</span>
                    )}
                    <span className="block">{formatDate(ticket.updatedAt)}</span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <div className="divide-y divide-warm-100 sm:hidden">
        {tickets.map((ticket) => {
          const customer = customerById.get(ticket.customerId);
          const agent = agentById.get(ticket.assigneeId);

          return (
            <article key={ticket.id} className="p-4">
              <div className="flex items-start justify-between gap-3">
                <Link
                  to={`/tickets/${ticket.id}`}
                  className="min-w-0 rounded-md outline-none focus-visible:ring-2 focus-visible:ring-teal-700/40"
                >
                  <span className="text-xs font-semibold text-teal-800">
                    {ticket.ticketNumber}
                  </span>
                  <span className="mt-1 block line-clamp-2 text-sm font-semibold text-ink-950">
                    {ticket.subject}
                  </span>
                </Link>
                <PriorityBadge priority={ticket.priority} />
              </div>
              <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-2">
                <StatusBadge status={ticket.status} />
                <span className="text-xs text-ink-600">
                  {customer?.name ?? 'Unknown customer'}
                </span>
              </div>
              <div className="mt-2 flex items-center justify-between gap-2 text-xs text-ink-500">
                <span>{agent?.name ?? 'Unassigned'}</span>
                <span>Updated {formatDate(ticket.updatedAt, true)}</span>
              </div>
            </article>
          );
        })}
      </div>
    </>
  );
}
