import { useEffect, useMemo, useState } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { Plus, Search, SlidersHorizontal, X } from 'lucide-react';
import EmptyState from '../components/common/EmptyState.jsx';
import PageHeader from '../components/common/PageHeader.jsx';
import TicketTable from '../components/tickets/TicketTable.jsx';
import { useHelpdeskData } from '../context/HelpdeskDataProvider.jsx';
import { TICKET_PRIORITIES, TICKET_STATUSES } from '../data/sampleData.js';

const PAGE_SIZE = 10;

const selectClass =
  'h-10 w-full rounded-xl border border-warm-200 bg-white px-3 text-sm text-ink-700 outline-none focus:border-teal-700 focus:ring-2 focus:ring-teal-700/15';

function sortValue(ticket, key, lookup) {
  if (key === 'customer') return lookup.customers.get(ticket.customerId)?.name ?? '';
  if (key === 'assignee') return lookup.agents.get(ticket.assigneeId)?.name ?? '';
  if (key === 'category') return lookup.categories.get(ticket.categoryId)?.name ?? '';
  return ticket[key] ?? '';
}

export default function TicketsPage() {
  const { data } = useHelpdeskData();
  const [searchParams, setSearchParams] = useSearchParams();
  const customerFilter = searchParams.get('customer') ?? '';
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState(searchParams.get('status') ?? '');
  const [priority, setPriority] = useState(searchParams.get('priority') ?? '');
  const [categoryId, setCategoryId] = useState('');
  const [assigneeId, setAssigneeId] = useState('');
  const [page, setPage] = useState(1);
  const [sort, setSort] = useState({ key: 'updatedAt', direction: 'desc' });

  useEffect(() => {
    setStatus(searchParams.get('status') ?? '');
    setPriority(searchParams.get('priority') ?? '');
  }, [searchParams]);

  const lookup = useMemo(
    () => ({
      customers: new Map((data?.customers ?? []).map((item) => [item.id, item])),
      agents: new Map((data?.agents ?? []).map((item) => [item.id, item])),
      categories: new Map((data?.categories ?? []).map((item) => [item.id, item])),
    }),
    [data],
  );

  const filteredTickets = useMemo(() => {
    const term = search.trim().toLocaleLowerCase();
    return (data?.tickets ?? [])
      .filter((ticket) => {
        const customer = lookup.customers.get(ticket.customerId);
        const matchesSearch =
          !term ||
          [
            ticket.ticketNumber,
            ticket.subject,
            ticket.description,
            customer?.name,
            customer?.company,
            ...ticket.tags,
          ]
            .filter(Boolean)
            .some((value) => value.toLocaleLowerCase().includes(term));

        return (
          matchesSearch &&
          (!customerFilter || ticket.customerId === customerFilter) &&
          (!status || ticket.status === status) &&
          (!priority || ticket.priority === priority) &&
          (!categoryId || ticket.categoryId === categoryId) &&
          (!assigneeId ||
            (assigneeId === 'unassigned'
              ? !ticket.assigneeId
              : ticket.assigneeId === assigneeId))
        );
      })
      .sort((left, right) => {
        const a = sortValue(left, sort.key, lookup);
        const b = sortValue(right, sort.key, lookup);
        const comparison =
          typeof a === 'number' && typeof b === 'number'
            ? a - b
            : String(a).localeCompare(String(b), undefined, {
                numeric: true,
                sensitivity: 'base',
              });
        return sort.direction === 'asc' ? comparison : -comparison;
      });
  }, [data?.tickets, lookup, search, status, priority, categoryId, assigneeId, sort, customerFilter]);

  const pageCount = Math.max(1, Math.ceil(filteredTickets.length / PAGE_SIZE));
  const visibleTickets = filteredTickets.slice(
    (page - 1) * PAGE_SIZE,
    page * PAGE_SIZE,
  );

  useEffect(() => {
    if (page > pageCount) setPage(pageCount);
  }, [page, pageCount]);

  const activeFilters = Boolean(search || status || priority || categoryId || assigneeId || customerFilter);
  const clearFilters = () => {
    setSearch('');
    setStatus('');
    setPriority('');
    setCategoryId('');
    setAssigneeId('');
    setSearchParams({});
    setPage(1);
  };

  const handleSort = (key) => {
    setSort((current) => ({
      key,
      direction:
        current.key === key && current.direction === 'asc' ? 'desc' : 'asc',
    }));
    setPage(1);
  };

  if (!data) return <p className="p-8 text-sm text-rose-800">Ticket data is unavailable. Check the data notice above.</p>;

  return (
    <div className="mx-auto w-full max-w-[1600px] px-4 pb-12 pt-7 sm:px-6 sm:pt-9 lg:px-8">
      <PageHeader
        eyebrow="Support inbox"
        title="Tickets"
        description="Find the right conversation, see who owns it, and keep the next action clear."
        action={
          data.preferences.demoRole !== 'Read-only Manager' && (
            <Link
              to="/tickets/new"
              className="inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-teal-800 px-4 text-sm font-semibold text-white outline-none transition hover:bg-teal-900 focus-visible:ring-2 focus-visible:ring-teal-700 focus-visible:ring-offset-2"
            >
              <Plus aria-hidden="true" size={16} />
              New ticket
            </Link>
          )
        }
      />

      <section className="overflow-hidden rounded-2xl border border-warm-200 bg-white shadow-sm shadow-ink-950/[0.025]">
        <div className="border-b border-warm-200 p-4 sm:p-5">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
            <label className="relative min-w-0 flex-1">
              <span className="sr-only">Search tickets</span>
              <Search
                aria-hidden="true"
                size={17}
                className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-400"
              />
              <input
                type="search"
                value={search}
                onChange={(event) => {
                  setSearch(event.target.value);
                  setPage(1);
                }}
                placeholder="Search subject, ticket, customer or tag"
                className="h-10 w-full rounded-xl border border-warm-200 bg-warm-50/60 pl-10 pr-3 text-sm text-ink-900 outline-none placeholder:text-ink-400 focus:border-teal-700 focus:bg-white focus:ring-2 focus:ring-teal-700/15"
              />
            </label>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 lg:w-[660px]">
              <label>
                <span className="sr-only">Filter by status</span>
                <select
                  aria-label="Filter by status"
                  value={status}
                  onChange={(event) => {
                    setStatus(event.target.value);
                    setPage(1);
                  }}
                  className={selectClass}
                >
                  <option value="">All statuses</option>
                  {TICKET_STATUSES.map((value) => (
                    <option key={value} value={value}>{value}</option>
                  ))}
                </select>
              </label>
              <label>
                <span className="sr-only">Filter by priority</span>
                <select
                  aria-label="Filter by priority"
                  value={priority}
                  onChange={(event) => {
                    setPriority(event.target.value);
                    setPage(1);
                  }}
                  className={selectClass}
                >
                  <option value="">All priorities</option>
                  {TICKET_PRIORITIES.map((value) => (
                    <option key={value} value={value}>{value}</option>
                  ))}
                </select>
              </label>
              <label>
                <span className="sr-only">Filter by category</span>
                <select
                  aria-label="Filter by category"
                  value={categoryId}
                  onChange={(event) => {
                    setCategoryId(event.target.value);
                    setPage(1);
                  }}
                  className={selectClass}
                >
                  <option value="">All categories</option>
                  {data.categories.map((category) => (
                    <option key={category.id} value={category.id}>
                      {category.name}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                <span className="sr-only">Filter by assigned agent</span>
                <select
                  aria-label="Filter by assigned agent"
                  value={assigneeId}
                  onChange={(event) => {
                    setAssigneeId(event.target.value);
                    setPage(1);
                  }}
                  className={selectClass}
                >
                  <option value="">All assignees</option>
                  <option value="unassigned">Unassigned</option>
                  {data.agents.map((agent) => (
                    <option key={agent.id} value={agent.id}>{agent.name}</option>
                  ))}
                </select>
              </label>
            </div>
          </div>
          <div className="mt-4 flex flex-wrap items-center justify-between gap-2 text-xs text-ink-500">
            <p className="inline-flex items-center gap-2">
              <SlidersHorizontal aria-hidden="true" size={14} />
              {filteredTickets.length} {filteredTickets.length === 1 ? 'ticket' : 'tickets'}
              {activeFilters && ' match your filters'}
            </p>
            {activeFilters && (
              <button
                type="button"
                onClick={clearFilters}
                className="inline-flex items-center gap-1 rounded-md font-semibold text-teal-800 outline-none hover:text-teal-900 focus-visible:ring-2 focus-visible:ring-teal-700/30"
              >
                <X aria-hidden="true" size={14} />
                Clear filters
              </button>
            )}
          </div>
        </div>

        {visibleTickets.length ? (
          <TicketTable
            tickets={visibleTickets}
            customers={data.customers}
            agents={data.agents}
            categories={data.categories}
            sort={sort}
            onSort={handleSort}
          />
        ) : (
          <EmptyState
            title="No tickets match those filters"
            description="Try a different search or clear the filters to see the full support queue."
            action={
              <button
                type="button"
                onClick={clearFilters}
                className="rounded-xl bg-teal-800 px-4 py-2.5 text-sm font-semibold text-white outline-none hover:bg-teal-900 focus-visible:ring-2 focus-visible:ring-teal-700 focus-visible:ring-offset-2"
              >
                Clear filters
              </button>
            }
          />
        )}

        {filteredTickets.length > 0 && (
          <div className="flex flex-col gap-3 border-t border-warm-200 px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-5">
            <p className="text-xs text-ink-500">
              Showing {(page - 1) * PAGE_SIZE + 1}–
              {Math.min(page * PAGE_SIZE, filteredTickets.length)} of {filteredTickets.length}
            </p>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setPage((current) => Math.max(1, current - 1))}
                disabled={page === 1}
                className="h-9 rounded-lg border border-warm-200 bg-white px-3 text-sm font-medium text-ink-700 outline-none hover:bg-warm-100 focus-visible:ring-2 focus-visible:ring-teal-700/30 disabled:cursor-not-allowed disabled:opacity-40"
              >
                Previous
              </button>
              <span className="min-w-16 text-center text-xs text-ink-600">
                Page {page} of {pageCount}
              </span>
              <button
                type="button"
                onClick={() => setPage((current) => Math.min(pageCount, current + 1))}
                disabled={page === pageCount}
                className="h-9 rounded-lg border border-warm-200 bg-white px-3 text-sm font-medium text-ink-700 outline-none hover:bg-warm-100 focus-visible:ring-2 focus-visible:ring-teal-700/30 disabled:cursor-not-allowed disabled:opacity-40"
              >
                Next
              </button>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
