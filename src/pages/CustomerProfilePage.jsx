import { Navigate, Link, useParams } from 'react-router-dom';
import { ArrowLeft, Building2, Mail, MapPin, Phone } from 'lucide-react';
import PageHeader from '../components/common/PageHeader.jsx';
import TicketTable from '../components/tickets/TicketTable.jsx';
import { useHelpdeskData } from '../context/HelpdeskDataProvider.jsx';

export default function CustomerProfilePage() {
  const { customerId } = useParams();
  const { data } = useHelpdeskData();

  if (!data) {
    return (
      <p className="p-8 text-sm text-rose-800">
        Customer data is unavailable. Check the data notice above.
      </p>
    );
  }
  const customer = data.customers.find((item) => item.id === customerId);
  if (!customer) return <Navigate to="/customers" replace />;

  const tickets = data.tickets
    .filter((ticket) => ticket.customerId === customer.id)
    .sort((left, right) => right.updatedAt.localeCompare(left.updatedAt));
  const openCount = tickets.filter(
    (ticket) => !['Resolved', 'Closed'].includes(ticket.status),
  ).length;
  const resolvedCount = tickets.filter((ticket) =>
    ['Resolved', 'Closed'].includes(ticket.status),
  ).length;

  return (
    <div className="mx-auto w-full max-w-[1500px] px-4 pb-12 pt-7 sm:px-6 sm:pt-9 lg:px-8">
      <Link
        to="/customers"
        className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-ink-600 outline-none hover:text-teal-800 focus-visible:ring-2 focus-visible:ring-teal-700/30"
      >
        <ArrowLeft aria-hidden="true" size={16} />
        Back to customers
      </Link>
      <PageHeader
        eyebrow="Customer profile · Read only"
        title={customer.name}
        description={`${customer.company} · ${customer.location}`}
        action={
          <span
            className={`rounded-full px-3 py-1.5 text-xs font-semibold ${
              customer.status === 'Active'
                ? 'bg-emerald-50 text-emerald-800'
                : customer.status === 'At Risk'
                  ? 'bg-amber-50 text-amber-800'
                  : 'bg-warm-100 text-ink-600'
            }`}
          >
            {customer.status}
          </span>
        }
      />

      <div className="grid gap-5 lg:grid-cols-[minmax(260px,0.65fr)_minmax(0,1.35fr)]">
        <aside className="space-y-4">
          <section className="rounded-2xl border border-warm-200 bg-white p-5 shadow-sm shadow-ink-950/[0.025]">
            <div className="flex size-14 items-center justify-center rounded-2xl bg-teal-50 text-lg font-semibold text-teal-900">
              {customer.name
                .split(' ')
                .map((part) => part[0])
                .join('')
                .slice(0, 2)}
            </div>
            <h2 className="mt-4 text-base font-semibold text-ink-950">{customer.name}</h2>
            <p className="mt-1 text-sm text-ink-500">{customer.company}</p>
            <dl className="mt-5 space-y-4 border-t border-warm-100 pt-4">
              <div className="flex gap-3">
                <Mail aria-hidden="true" size={16} className="mt-0.5 shrink-0 text-ink-400" />
                <div className="min-w-0">
                  <dt className="text-[11px] font-medium uppercase tracking-wide text-ink-400">Email</dt>
                  <dd className="mt-1 break-all text-sm text-ink-700">{customer.email}</dd>
                </div>
              </div>
              <div className="flex gap-3">
                <Phone aria-hidden="true" size={16} className="mt-0.5 shrink-0 text-ink-400" />
                <div>
                  <dt className="text-[11px] font-medium uppercase tracking-wide text-ink-400">Phone</dt>
                  <dd className="mt-1 text-sm text-ink-700">{customer.phone}</dd>
                </div>
              </div>
              <div className="flex gap-3">
                <Building2 aria-hidden="true" size={16} className="mt-0.5 shrink-0 text-ink-400" />
                <div>
                  <dt className="text-[11px] font-medium uppercase tracking-wide text-ink-400">Business</dt>
                  <dd className="mt-1 text-sm text-ink-700">{customer.company}</dd>
                </div>
              </div>
              <div className="flex gap-3">
                <MapPin aria-hidden="true" size={16} className="mt-0.5 shrink-0 text-ink-400" />
                <div>
                  <dt className="text-[11px] font-medium uppercase tracking-wide text-ink-400">Location</dt>
                  <dd className="mt-1 text-sm text-ink-700">{customer.location}, Nigeria</dd>
                </div>
              </div>
            </dl>
          </section>
          <section className="grid grid-cols-2 gap-3">
            <div className="rounded-2xl border border-warm-200 bg-white p-4">
              <p className="text-xs text-ink-500">Open tickets</p>
              <p className="mt-2 text-2xl font-semibold tracking-tight text-ink-950">{openCount}</p>
            </div>
            <div className="rounded-2xl border border-warm-200 bg-white p-4">
              <p className="text-xs text-ink-500">Resolved / closed</p>
              <p className="mt-2 text-2xl font-semibold tracking-tight text-ink-950">{resolvedCount}</p>
            </div>
          </section>
          <p className="rounded-xl border border-warm-200 bg-warm-100/70 p-3 text-xs leading-5 text-ink-600">
            Contact information is fictional and provided for demonstration only.
          </p>
        </aside>

        <section className="overflow-hidden rounded-2xl border border-warm-200 bg-white shadow-sm shadow-ink-950/[0.025]">
          <div className="flex flex-col gap-2 border-b border-warm-200 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-base font-semibold text-ink-950">Support history</h2>
              <p className="mt-1 text-xs text-ink-500">
                {tickets.length} total {tickets.length === 1 ? 'conversation' : 'conversations'}
              </p>
            </div>
            <Link
              to={`/tickets?customer=${encodeURIComponent(customer.id)}`}
              className="text-xs font-semibold text-teal-800 outline-none hover:text-teal-900 focus-visible:ring-2 focus-visible:ring-teal-700/30"
            >
              View in ticket inbox
            </Link>
          </div>
          {tickets.length ? (
            <TicketTable
              tickets={tickets}
              customers={data.customers}
              agents={data.agents}
              categories={data.categories}
              compact
              sortable={false}
            />
          ) : (
            <p className="px-5 py-12 text-center text-sm text-ink-500">
              No support tickets are linked to this customer yet.
            </p>
          )}
        </section>
      </div>
    </div>
  );
}
