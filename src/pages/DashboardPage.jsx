import { useMemo } from 'react';
import {
  Activity,
  ArrowRight,
  Clock3,
  Inbox,
  Plus,
  ShieldAlert,
  Ticket,
  UserRound,
  UsersRound,
} from 'lucide-react';
import {
  CartesianGrid,
  Cell,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Link } from 'react-router-dom';
import PageHeader from '../components/common/PageHeader.jsx';
import StatCard from '../components/common/StatCard.jsx';
import TicketTable from '../components/tickets/TicketTable.jsx';
import { PriorityBadge, StatusBadge } from '../components/tickets/TicketBadges.jsx';
import { useHelpdeskData } from '../context/HelpdeskDataProvider.jsx';

const priorityColors = {
  Urgent: '#be4450',
  High: '#c98222',
  Normal: '#3387a0',
  Low: '#8b9891',
};

const dateLabel = (date) =>
  new Intl.DateTimeFormat('en-NG', { weekday: 'short' }).format(date);

function isClosed(ticket) {
  return ['Resolved', 'Closed'].includes(ticket.status);
}

function formatRelative(value) {
  const minutes = Math.max(0, Math.round((Date.now() - Date.parse(value)) / 60000));
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.round(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  return `${Math.round(hours / 24)}d ago`;
}

export default function DashboardPage() {
  const { data: loadedData } = useHelpdeskData();
  const data = loadedData ?? {
    tickets: [],
    customers: [],
    agents: [],
    categories: [],
  };
  const dataUnavailable = !loadedData;

  const metrics = useMemo(() => {
    const open = data.tickets.filter((ticket) => !isClosed(ticket));
    const sevenDaysAgo = Date.now() - 7 * 24 * 60 * 60 * 1000;
    const resolvedThisWeek = data.tickets.filter(
      (ticket) =>
        isClosed(ticket) && Date.parse(ticket.updatedAt) >= sevenDaysAgo,
    ).length;
    return {
      open: open.length,
      new: data.tickets.filter((ticket) => ticket.status === 'New').length,
      inProgress: data.tickets.filter((ticket) => ticket.status === 'In Progress').length,
      waiting: data.tickets.filter((ticket) => ticket.status === 'Waiting on Customer').length,
      urgent: open.filter((ticket) => ticket.priority === 'Urgent').length,
      resolvedThisWeek,
    };
  }, [data.tickets]);

  const { volume, priorityDistribution, attentionTickets, workload, activity } =
    useMemo(() => {
      const end = new Date();
      end.setHours(23, 59, 59, 999);
      const start = new Date(end);
      start.setDate(start.getDate() - 6);
      start.setHours(0, 0, 0, 0);
      const volumeByDay = Array.from({ length: 7 }, (_, index) => {
        const day = new Date(start);
        day.setDate(start.getDate() + index);
        return { date: day, label: dateLabel(day), tickets: 0 };
      });

      for (const ticket of data.tickets) {
        const created = new Date(ticket.createdAt);
        const day = volumeByDay.find(
          (item) => item.date.toDateString() === created.toDateString(),
        );
        if (day) day.tickets += 1;
      }

      const openTickets = data.tickets.filter((ticket) => !isClosed(ticket));
      const priorityDistribution = ['Urgent', 'High', 'Normal', 'Low'].map(
        (priority) => ({
          name: priority,
          value: openTickets.filter((ticket) => ticket.priority === priority).length,
          color: priorityColors[priority],
        }),
      );
      const attentionTickets = openTickets
        .filter(
          (ticket) =>
            ticket.priority === 'Urgent' ||
            ticket.status === 'New' ||
            !ticket.assigneeId,
        )
        .sort((left, right) => {
          const weight = { Urgent: 0, High: 1, Normal: 2, Low: 3 };
          return (
            weight[left.priority] - weight[right.priority] ||
            Date.parse(left.createdAt) - Date.parse(right.createdAt)
          );
        })
        .slice(0, 5);

      const workload = data.agents
        .map((agent) => ({
          ...agent,
          open: openTickets.filter((ticket) => ticket.assigneeId === agent.id).length,
          resolved: data.tickets.filter(
            (ticket) =>
              ticket.assigneeId === agent.id &&
              ['Resolved', 'Closed'].includes(ticket.status),
          ).length,
        }))
        .sort((left, right) => right.open - left.open);

      const activity = data.tickets
        .flatMap((ticket) =>
          ticket.messages.map((message) => ({
            ...message,
            ticketId: ticket.id,
            ticketNumber: ticket.ticketNumber,
            subject: ticket.subject,
          })),
        )
        .sort((left, right) => Date.parse(right.createdAt) - Date.parse(left.createdAt))
        .slice(0, 5);

      return { volume: volumeByDay, priorityDistribution, attentionTickets, workload, activity };
    }, [data]);

  if (dataUnavailable) {
    return (
      <p className="p-8 text-sm text-rose-800">
        Dashboard data is unavailable. Check the data notice above.
      </p>
    );
  }

  const customers = new Map(data.customers.map((item) => [item.id, item]));
  const agents = new Map(data.agents.map((item) => [item.id, item]));

  return (
    <div className="mx-auto w-full max-w-[1600px] px-4 pb-12 pt-7 sm:px-6 sm:pt-9 lg:px-8">
      <PageHeader
        eyebrow={`${new Intl.DateTimeFormat('en-NG', {
          weekday: 'long',
          month: 'long',
          day: 'numeric',
        }).format(new Date())} · Support overview`}
        title="Good afternoon, team"
        description="A clear view of the conversations that need your attention today."
        action={
          <div className="flex items-center gap-2">
            <Link
              to="/tickets"
              className="inline-flex h-10 items-center justify-center rounded-xl border border-warm-200 bg-white px-4 text-sm font-semibold text-ink-700 outline-none transition hover:bg-warm-100 focus-visible:ring-2 focus-visible:ring-teal-700/30"
            >
              View all tickets
            </Link>
            {data.preferences.demoRole !== 'Read-only Manager' && (
              <Link
                to="/tickets/new"
                className="inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-teal-800 px-4 text-sm font-semibold text-white outline-none transition hover:bg-teal-900 focus-visible:ring-2 focus-visible:ring-teal-700 focus-visible:ring-offset-2"
              >
                <Plus aria-hidden="true" size={16} />
                <span className="hidden sm:inline">Create ticket</span>
                <span className="sm:hidden">Create</span>
              </Link>
            )}
          </div>
        }
      />

      <section
        aria-label="Support metrics"
        className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-6"
      >
        <StatCard
          label="Open tickets"
          value={metrics.open}
          note="Needs a next step"
          icon={Inbox}
          href="/tickets"
        />
        <StatCard
          label="New"
          value={metrics.new}
          note="Awaiting first review"
          icon={Ticket}
          href="/tickets?status=New"
          tone="amber"
        />
        <StatCard
          label="In progress"
          value={metrics.inProgress}
          note="Being worked on"
          icon={Activity}
          href="/tickets?status=In%20Progress"
        />
        <StatCard
          label="Waiting on customer"
          value={metrics.waiting}
          note="Follow-up requested"
          icon={Clock3}
          href="/tickets?status=Waiting%20on%20Customer"
          tone="amber"
        />
        <StatCard
          label="Urgent"
          value={metrics.urgent}
          note="Open urgent tickets"
          icon={ShieldAlert}
          href="/tickets?priority=Urgent"
          tone="coral"
        />
        <StatCard
          label="Resolved · 7 days"
          value={metrics.resolvedThisWeek}
          note="Resolved or closed"
          icon={UsersRound}
          href="/tickets?status=Resolved"
        />
      </section>

      <section className="mt-5 grid gap-5 xl:grid-cols-[minmax(0,1.55fr)_minmax(290px,0.8fr)]">
        <article className="rounded-2xl border border-warm-200 bg-white p-5 shadow-sm shadow-ink-950/[0.025] sm:p-6">
          <div className="mb-5 flex items-start justify-between gap-3">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.12em] text-ink-500">
                Conversation flow
              </p>
              <h2 className="mt-1.5 text-lg font-semibold tracking-tight text-ink-950">
                Ticket volume
              </h2>
            </div>
            <span className="rounded-full bg-warm-100 px-2.5 py-1 text-xs font-medium text-ink-600">
              Last 7 days
            </span>
          </div>
          <div className="h-[245px] w-full" aria-label="Ticket volume over the last seven days">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={volume} margin={{ top: 8, right: 12, left: -20, bottom: 0 }}>
                <CartesianGrid vertical={false} stroke="#ece9e1" strokeDasharray="3 4" />
                <XAxis
                  dataKey="label"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: '#7c8982', fontSize: 11 }}
                  dy={10}
                />
                <YAxis
                  allowDecimals={false}
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: '#7c8982', fontSize: 11 }}
                />
                <Tooltip
                  contentStyle={{
                    borderRadius: 12,
                    border: '1px solid #e8e5dc',
                    boxShadow: '0 10px 24px rgba(23,36,31,.08)',
                    fontSize: 12,
                  }}
                  formatter={(value) => [value, 'Tickets']}
                />
                <Line
                  type="monotone"
                  dataKey="tickets"
                  stroke="#0c735f"
                  strokeWidth={2.5}
                  dot={{ r: 3, fill: '#0c735f', strokeWidth: 0 }}
                  activeDot={{ r: 5, fill: '#0c735f' }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </article>

        <article className="rounded-2xl border border-warm-200 bg-white p-5 shadow-sm shadow-ink-950/[0.025] sm:p-6">
          <div className="mb-3">
            <p className="text-xs font-semibold uppercase tracking-[0.12em] text-ink-500">
              Queue health
            </p>
            <h2 className="mt-1.5 text-lg font-semibold tracking-tight text-ink-950">
              Open by priority
            </h2>
          </div>
          <div className="relative h-[180px]">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={priorityDistribution}
                  dataKey="value"
                  nameKey="name"
                  innerRadius={52}
                  outerRadius={76}
                  paddingAngle={3}
                  stroke="none"
                >
                  {priorityDistribution.map((slice) => (
                    <Cell key={slice.name} fill={slice.color} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
            <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-2xl font-semibold text-ink-950">{metrics.open}</span>
              <span className="text-[10px] uppercase tracking-[0.1em] text-ink-500">
                Open
              </span>
            </div>
          </div>
          <div className="mt-2 grid grid-cols-2 gap-x-3 gap-y-2">
            {priorityDistribution.map((slice) => (
              <Link
                key={slice.name}
                to={`/tickets?priority=${encodeURIComponent(slice.name)}`}
                className="flex items-center justify-between gap-2 rounded-lg px-2 py-1.5 text-xs outline-none transition hover:bg-warm-50 focus-visible:ring-2 focus-visible:ring-teal-700/30"
              >
                <span className="flex items-center gap-2 text-ink-600">
                  <span
                    className="size-2 rounded-full"
                    style={{ backgroundColor: slice.color }}
                  />
                  {slice.name}
                </span>
                <span className="font-semibold text-ink-900">{slice.value}</span>
              </Link>
            ))}
          </div>
        </article>
      </section>

      <section className="mt-5 grid gap-5 xl:grid-cols-[minmax(0,1.2fr)_minmax(300px,0.8fr)]">
        <article className="overflow-hidden rounded-2xl border border-warm-200 bg-white shadow-sm shadow-ink-950/[0.025]">
          <div className="flex items-center justify-between gap-3 border-b border-warm-200 px-5 py-4 sm:px-6">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.12em] text-ink-500">
                Triage first
              </p>
              <h2 className="mt-1 text-lg font-semibold tracking-tight text-ink-950">
                Needs attention
              </h2>
            </div>
            <Link
              to="/tickets"
              className="inline-flex items-center gap-1 text-xs font-semibold text-teal-800 outline-none hover:text-teal-900 focus-visible:ring-2 focus-visible:ring-teal-700/30"
            >
              View queue <ArrowRight aria-hidden="true" size={14} />
            </Link>
          </div>
          {attentionTickets.length ? (
            <div className="divide-y divide-warm-100">
              {attentionTickets.map((ticket) => {
                const customer = customers.get(ticket.customerId);
                return (
                  <Link
                    key={ticket.id}
                    to={`/tickets/${ticket.id}`}
                    className="flex items-center gap-3 px-5 py-3.5 outline-none transition hover:bg-warm-50/70 focus-visible:bg-warm-50 sm:px-6"
                  >
                    <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-rose-50 text-rose-700">
                      <ShieldAlert aria-hidden="true" size={16} />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-xs font-semibold text-teal-800">
                        {ticket.ticketNumber} · {customer?.name}
                      </span>
                      <span className="mt-0.5 block truncate text-sm font-medium text-ink-900">
                        {ticket.subject}
                      </span>
                    </span>
                    <span className="hidden shrink-0 sm:block">
                      <PriorityBadge priority={ticket.priority} />
                    </span>
                    <span className="hidden text-xs text-ink-400 md:block">
                      {formatRelative(ticket.createdAt)}
                    </span>
                  </Link>
                );
              })}
            </div>
          ) : (
            <p className="px-6 py-10 text-center text-sm text-ink-500">
              Nothing needs attention right now.
            </p>
          )}
        </article>

        <article className="rounded-2xl border border-warm-200 bg-white p-5 shadow-sm shadow-ink-950/[0.025] sm:p-6">
          <div className="mb-5 flex items-center justify-between gap-3">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.12em] text-ink-500">
                Team snapshot
              </p>
              <h2 className="mt-1.5 text-lg font-semibold tracking-tight text-ink-950">
                Agent workload
              </h2>
            </div>
            <UsersRound aria-hidden="true" size={18} className="text-ink-400" />
          </div>
          <div className="space-y-4">
            {workload.map((agent) => (
              <div key={agent.id}>
                <div className="flex items-center gap-3">
                  <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-teal-50 text-xs font-semibold text-teal-900">
                    {agent.initials}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-medium text-ink-900">
                      {agent.name}
                    </span>
                    <span className="block text-xs text-ink-500">{agent.role}</span>
                  </span>
                  <span className="text-right text-xs text-ink-500">
                    <strong className="text-ink-900">{agent.open}</strong> open
                  </span>
                </div>
                <div
                  className="ml-12 mt-2 h-1.5 overflow-hidden rounded-full bg-warm-100"
                  aria-label={`${agent.open} open tickets assigned to ${agent.name}`}
                >
                  <div
                    className="h-full rounded-full bg-teal-700"
                    style={{
                      width: `${Math.min(100, (agent.open / Math.max(1, metrics.open)) * 100)}%`,
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </article>
      </section>

      <section className="mt-5 grid gap-5 xl:grid-cols-[minmax(0,1.3fr)_minmax(290px,0.7fr)]">
        <article className="overflow-hidden rounded-2xl border border-warm-200 bg-white shadow-sm shadow-ink-950/[0.025]">
          <div className="flex items-center justify-between gap-3 border-b border-warm-200 px-5 py-4 sm:px-6">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.12em] text-ink-500">
                Latest conversations
              </p>
              <h2 className="mt-1 text-lg font-semibold tracking-tight text-ink-950">
                Recent tickets
              </h2>
            </div>
            <Link
              to="/tickets"
              className="inline-flex items-center gap-1 text-xs font-semibold text-teal-800 outline-none hover:text-teal-900 focus-visible:ring-2 focus-visible:ring-teal-700/30"
            >
              View all <ArrowRight aria-hidden="true" size={14} />
            </Link>
          </div>
          <TicketTable
            tickets={[...data.tickets]
              .sort((a, b) => Date.parse(b.updatedAt) - Date.parse(a.updatedAt))
              .slice(0, 5)}
            customers={data.customers}
            agents={data.agents}
            categories={data.categories}
            compact
            sortable={false}
          />
        </article>

        <article className="rounded-2xl border border-warm-200 bg-white p-5 shadow-sm shadow-ink-950/[0.025] sm:p-6">
          <div className="mb-4 flex items-center justify-between gap-3">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.12em] text-ink-500">
                Conversation history
              </p>
              <h2 className="mt-1.5 text-lg font-semibold tracking-tight text-ink-950">
                Recent activity
              </h2>
            </div>
            <Activity aria-hidden="true" size={18} className="text-ink-400" />
          </div>
          <ol className="space-y-4">
            {activity.map((item) => {
              const author =
                item.authorType === 'customer'
                  ? customers.get(item.authorId)?.name
                  : item.authorType === 'agent'
                    ? agents.get(item.authorId)?.name
                    : 'HelpDesk Pro';
              return (
                <li key={item.id} className="flex gap-3">
                  <span className="mt-1 flex size-7 shrink-0 items-center justify-center rounded-full bg-warm-100 text-ink-600">
                    <UserRound aria-hidden="true" size={13} />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="text-xs leading-5 text-ink-700">
                      <span className="font-semibold text-ink-900">{author}</span>{' '}
                      {item.type === 'internalNote' ? 'added an internal note' : 'updated a conversation'}
                    </p>
                    <Link
                      to={`/tickets/${item.ticketId}`}
                      className="mt-0.5 block truncate text-xs font-medium text-teal-800 outline-none hover:text-teal-900 focus-visible:ring-2 focus-visible:ring-teal-700/30"
                    >
                      {item.ticketNumber} · {item.subject}
                    </Link>
                    <p className="mt-0.5 text-[11px] text-ink-400">
                      {formatRelative(item.createdAt)}
                    </p>
                  </div>
                </li>
              );
            })}
          </ol>
        </article>
      </section>

      <p className="mt-6 text-center text-xs text-ink-400">
        Demo workspace · Metrics are calculated from fictional local sample data.
      </p>
    </div>
  );
}
