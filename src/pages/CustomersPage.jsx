import { useMemo, useState } from 'react';
import { Building2, MapPin, Search, Users } from 'lucide-react';
import { Link } from 'react-router-dom';
import EmptyState from '../components/common/EmptyState.jsx';
import PageHeader from '../components/common/PageHeader.jsx';
import { useHelpdeskData } from '../context/HelpdeskDataProvider.jsx';

const customerStatuses = ['All customers', 'Active', 'At Risk', 'Inactive'];

export default function CustomersPage() {
  const { data } = useHelpdeskData();
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('All customers');

  const customers = useMemo(() => {
    if (!data) return [];
    const term = search.trim().toLocaleLowerCase();
    return data.customers
      .filter((customer) => {
        const matchesSearch =
          !term ||
          [
            customer.name,
            customer.email,
            customer.company,
            customer.location,
          ].some((value) => value.toLocaleLowerCase().includes(term));
        return (
          matchesSearch &&
          (status === 'All customers' || customer.status === status)
        );
      })
      .sort((left, right) => left.name.localeCompare(right.name));
  }, [data, search, status]);

  if (!data) {
    return (
      <p className="p-8 text-sm text-rose-800">
        Customer data is unavailable. Check the data notice above.
      </p>
    );
  }

  return (
    <div className="mx-auto w-full max-w-[1500px] px-4 pb-12 pt-7 sm:px-6 sm:pt-9 lg:px-8">
      <PageHeader
        eyebrow="Customer relationships"
        title="Customers"
        description="A read-only directory of the people and businesses behind your support conversations."
        action={
          <div className="inline-flex items-center gap-2 rounded-xl border border-warm-200 bg-white px-3.5 py-2.5 text-sm font-medium text-ink-600">
            <Users aria-hidden="true" size={16} className="text-teal-800" />
            {data.customers.length} demo customers
          </div>
        }
      />

      <section className="overflow-hidden rounded-2xl border border-warm-200 bg-white shadow-sm shadow-ink-950/[0.025]">
        <div className="flex flex-col gap-3 border-b border-warm-200 p-4 sm:flex-row sm:items-center sm:p-5">
          <label className="relative min-w-0 flex-1">
            <span className="sr-only">Search customers</span>
            <Search
              aria-hidden="true"
              size={17}
              className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-400"
            />
            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search name, company, location or email"
              className="h-10 w-full rounded-xl border border-warm-200 bg-warm-50/60 pl-10 pr-3 text-sm text-ink-900 outline-none placeholder:text-ink-400 focus:border-teal-700 focus:bg-white focus:ring-2 focus:ring-teal-700/15"
            />
          </label>
          <label>
            <span className="sr-only">Filter customers by status</span>
            <select
              aria-label="Filter customers by status"
              value={status}
              onChange={(event) => setStatus(event.target.value)}
              className="h-10 w-full rounded-xl border border-warm-200 bg-white px-3 text-sm text-ink-700 outline-none focus:border-teal-700 focus:ring-2 focus:ring-teal-700/15 sm:w-44"
            >
              {customerStatuses.map((item) => (
                <option key={item} value={item}>{item}</option>
              ))}
            </select>
          </label>
        </div>

        <div className="grid gap-3 p-4 sm:grid-cols-2 sm:p-5 xl:grid-cols-3">
          {customers.map((customer) => {
            const ticketCount = data.tickets.filter(
              (ticket) => ticket.customerId === customer.id,
            ).length;
            return (
              <Link
                key={customer.id}
                to={`/customers/${customer.id}`}
                className="group rounded-2xl border border-warm-200 p-4 outline-none transition hover:border-teal-700/30 hover:bg-teal-50/30 focus-visible:ring-2 focus-visible:ring-teal-700/30"
              >
                <div className="flex items-start gap-3">
                  <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-warm-100 text-sm font-semibold text-ink-700 transition group-hover:bg-teal-100 group-hover:text-teal-900">
                    {customer.name
                      .split(' ')
                      .map((part) => part[0])
                      .join('')
                      .slice(0, 2)}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <h2 className="truncate text-sm font-semibold text-ink-950 group-hover:text-teal-900">
                        {customer.name}
                      </h2>
                      <span
                        className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                          customer.status === 'Active'
                            ? 'bg-emerald-50 text-emerald-800'
                            : customer.status === 'At Risk'
                              ? 'bg-amber-50 text-amber-800'
                              : 'bg-warm-100 text-ink-600'
                        }`}
                      >
                        {customer.status}
                      </span>
                    </div>
                    <p className="mt-1 truncate text-xs text-ink-500">
                      {customer.email}
                    </p>
                  </div>
                </div>
                <div className="mt-4 space-y-2 border-t border-warm-100 pt-3">
                  <p className="flex items-center gap-2 text-xs text-ink-700">
                    <Building2 aria-hidden="true" size={14} className="shrink-0 text-ink-400" />
                    <span className="truncate">{customer.company}</span>
                  </p>
                  <div className="flex items-center justify-between gap-3">
                    <p className="flex min-w-0 items-center gap-2 text-xs text-ink-500">
                      <MapPin aria-hidden="true" size={14} className="shrink-0" />
                      <span className="truncate">{customer.location}</span>
                    </p>
                    <span className="shrink-0 text-xs font-medium text-ink-500">
                      {ticketCount} {ticketCount === 1 ? 'ticket' : 'tickets'}
                    </span>
                  </div>
                </div>
              </Link>
            );
          })}
          {customers.length === 0 && (
            <div className="sm:col-span-2 xl:col-span-3">
              <EmptyState
                title="No customers found"
                description="Try a different search or customer status."
                action={
                  <button
                    type="button"
                    onClick={() => {
                      setSearch('');
                      setStatus('All customers');
                    }}
                    className="rounded-xl border border-warm-200 bg-white px-4 py-2.5 text-sm font-semibold text-ink-700 outline-none hover:bg-warm-100 focus-visible:ring-2 focus-visible:ring-teal-700/30"
                  >
                    Clear filters
                  </button>
                }
              />
            </div>
          )}
        </div>
      </section>
      <p className="mt-4 text-xs leading-5 text-ink-500">
        Customer records are read-only in this version. All names, contact details
        and businesses are fictional demo data.
      </p>
    </div>
  );
}
