import { useMemo, useState } from 'react';
import {
  Activity,
  Download,
  FileSpreadsheet,
  ShieldAlert,
  TicketCheck,
  Timer,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import PageHeader from '../components/common/PageHeader.jsx';
import StatCard from '../components/common/StatCard.jsx';
import { useHelpdeskData } from '../context/HelpdeskDataProvider.jsx';
import { useToast } from '../context/ToastProvider.jsx';
import { createTicketsCsv, getReportData } from '../utils/reporting.js';

const rangeOptions = [
  { value: '7d', label: 'Last 7 days' },
  { value: '30d', label: 'Last 30 days' },
  { value: '90d', label: 'Last 90 days' },
  { value: 'all', label: 'All available data' },
];

const priorityColors = {
  Urgent: '#9b3432',
  High: '#c26c35',
  Normal: '#3e8178',
  Low: '#7b8882',
};

function formatDate(date) {
  return new Intl.DateTimeFormat('en-NG', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(date);
}

function formatHours(hours) {
  if (hours === null) return '—';
  return hours < 1 ? `${Math.round(hours * 60)} min` : `${hours.toFixed(1)} hrs`;
}

function downloadCsv(content, range) {
  const blob = new Blob([`\uFEFF${content}`], {
    type: 'text/csv;charset=utf-8',
  });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = `helpdesk-report-${range}-${new Date().toISOString().slice(0, 10)}.csv`;
  try {
    document.body.append(anchor);
    anchor.click();
  } finally {
    anchor.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
}

export default function ReportsPage() {
  const { data, updatePreferences } = useHelpdeskData();
  const notify = useToast();
  const [range, setRange] = useState(data?.preferences.reportRange ?? '30d');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [customRange, setCustomRange] = useState(false);

  const report = useMemo(
    () =>
      data
        ? getReportData(
            data,
            customRange
              ? { range: 'custom', startDate, endDate }
              : { range },
          )
        : null,
    [data, range, customRange, startDate, endDate],
  );

  if (!data || !report) {
    return (
      <p className="p-8 text-sm text-rose-800">
        Report data is unavailable. Check the data notice above.
      </p>
    );
  }

  const handleRangeChange = (nextRange) => {
    setRange(nextRange);
    setCustomRange(false);
    const result = updatePreferences({ reportRange: nextRange });
    if (!result.ok) {
      notify(result.error ?? 'Report range could not be saved.', 'error');
    } else if (result.message) {
      notify('Range selected for this session only.', 'warning');
    }
  };

  const exportCsv = () => {
    try {
      downloadCsv(createTicketsCsv(report.tickets, data), customRange ? 'custom' : range);
      notify(`${report.tickets.length} report rows exported as CSV.`);
    } catch (error) {
      notify(`CSV export failed: ${error.message}`, 'error');
    }
  };

  const statusData = Object.entries(report.statusCounts).map(([name, count]) => ({
    name,
    count,
  }));
  const priorityData = Object.entries(report.priorityCounts).map(
    ([name, count]) => ({ name, count }),
  );

  return (
    <div className="mx-auto w-full max-w-[1500px] px-4 pb-12 pt-7 sm:px-6 sm:pt-9 lg:px-8">
      <PageHeader
        eyebrow="Operational insight"
        title="Reports"
        description="A clear view of support volume, resolution progress and workload in your demo workspace."
        action={
          <button
            type="button"
            onClick={exportCsv}
            className="inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-teal-800 px-4 text-sm font-semibold text-white outline-none transition hover:bg-teal-900 focus-visible:ring-2 focus-visible:ring-teal-700 focus-visible:ring-offset-2"
          >
            <Download aria-hidden="true" size={16} />
            Export CSV
          </button>
        }
      />

      <section className="mb-5 rounded-2xl border border-warm-200 bg-white p-4 shadow-sm shadow-ink-950/[0.025] sm:flex sm:items-end sm:justify-between sm:gap-6 sm:p-5">
        <div>
          <p className="text-sm font-semibold text-ink-900">Reporting period</p>
          <p className="mt-1 text-xs text-ink-500">
            Created between {formatDate(report.start)} and {formatDate(report.end)}
          </p>
        </div>
        <div className="mt-3 flex flex-wrap items-end gap-2 sm:mt-0">
          <label className="min-w-40">
            <span className="mb-1 block text-[11px] font-medium text-ink-500">Preset</span>
            <select
              aria-label="Report date range"
              value={customRange ? 'custom' : range}
              onChange={(event) => {
                if (event.target.value === 'custom') {
                  setCustomRange(true);
                  return;
                }
                handleRangeChange(event.target.value);
              }}
              className="h-10 w-full rounded-xl border border-warm-200 bg-white px-3 text-sm text-ink-700 outline-none focus:border-teal-700 focus:ring-2 focus:ring-teal-700/15"
            >
              {rangeOptions.map((option) => (
                <option key={option.value} value={option.value}>{option.label}</option>
              ))}
              <option value="custom">Custom dates</option>
            </select>
          </label>
          {customRange && (
            <>
              <label>
                <span className="mb-1 block text-[11px] font-medium text-ink-500">From</span>
                <input
                  type="date"
                  aria-label="Report start date"
                  value={startDate}
                  max={endDate || undefined}
                  onChange={(event) => setStartDate(event.target.value)}
                  className="h-10 rounded-xl border border-warm-200 bg-white px-3 text-sm text-ink-700 outline-none focus:border-teal-700 focus:ring-2 focus:ring-teal-700/15"
                />
              </label>
              <label>
                <span className="mb-1 block text-[11px] font-medium text-ink-500">To</span>
                <input
                  type="date"
                  aria-label="Report end date"
                  value={endDate}
                  min={startDate || undefined}
                  onChange={(event) => setEndDate(event.target.value)}
                  className="h-10 rounded-xl border border-warm-200 bg-white px-3 text-sm text-ink-700 outline-none focus:border-teal-700 focus:ring-2 focus:ring-teal-700/15"
                />
              </label>
            </>
          )}
        </div>
      </section>

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Tickets received"
          value={report.summary.total}
          note="In selected period"
          icon={Activity}
          tone="teal"
        />
        <StatCard
          label="Resolution rate"
          value={`${report.summary.resolutionRate}%`}
          note={`${report.summary.resolved} resolved or closed`}
          icon={TicketCheck}
          tone="green"
        />
        <StatCard
          label="Avg. time to resolve"
          value={formatHours(report.summary.averageResolutionHours)}
          note="Based on last ticket update"
          icon={Timer}
          tone="amber"
        />
        <StatCard
          label="Open over 24 hours"
          value={report.summary.needsAttention}
          note="Created more than 24 hours ago"
          icon={ShieldAlert}
          tone="coral"
        />
      </div>

      <div className="mt-5 grid gap-5 xl:grid-cols-2">
        <section className="rounded-2xl border border-warm-200 bg-white p-5 shadow-sm shadow-ink-950/[0.025] sm:p-6 xl:col-span-2">
          <div>
            <h2 className="text-base font-semibold text-ink-950">Daily ticket volume</h2>
            <p className="mt-1 text-xs text-ink-500">Tickets created per day in the reporting period</p>
          </div>
          <div className="mt-5 h-64 min-w-0">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={report.dailyVolume} margin={{ top: 8, right: 12, left: -18, bottom: 4 }}>
                <CartesianGrid vertical={false} stroke="#ece9e1" strokeDasharray="3 3" />
                <XAxis
                  dataKey="date"
                  tick={{ fontSize: 10, fill: '#77766f' }}
                  axisLine={false}
                  tickLine={false}
                  tickFormatter={(value) =>
                    new Intl.DateTimeFormat('en-NG', { day: 'numeric', month: 'short' }).format(
                      new Date(`${value}T00:00:00`),
                    )
                  }
                  minTickGap={20}
                />
                <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: '#77766f' }} axisLine={false} tickLine={false} />
                <Tooltip
                  labelFormatter={(value) =>
                    new Intl.DateTimeFormat('en-NG', {
                      day: 'numeric',
                      month: 'long',
                      year: 'numeric',
                    }).format(new Date(`${value}T00:00:00`))
                  }
                />
                <Line type="monotone" dataKey="count" name="Tickets" stroke="#256b62" strokeWidth={2.5} dot={{ r: 3, fill: '#256b62' }} activeDot={{ r: 5 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </section>

        <section className="rounded-2xl border border-warm-200 bg-white p-5 shadow-sm shadow-ink-950/[0.025] sm:p-6">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h2 className="text-base font-semibold text-ink-950">Ticket status</h2>
              <p className="mt-1 text-xs text-ink-500">Current status of tickets opened in range</p>
            </div>
            <FileSpreadsheet aria-hidden="true" size={18} className="text-ink-400" />
          </div>
          <div className="mt-5 h-64 min-w-0">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={statusData} margin={{ top: 8, right: 8, left: -18, bottom: 4 }}>
                <CartesianGrid vertical={false} stroke="#ece9e1" strokeDasharray="3 3" />
                <XAxis dataKey="name" tick={{ fontSize: 10, fill: '#77766f' }} axisLine={false} tickLine={false} interval={0} angle={-15} textAnchor="end" height={48} />
                <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: '#77766f' }} axisLine={false} tickLine={false} />
                <Tooltip cursor={{ fill: '#f4f2ec' }} />
                <Bar dataKey="count" name="Tickets" fill="#256b62" radius={[6, 6, 0, 0]} maxBarSize={44} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>

        <section className="rounded-2xl border border-warm-200 bg-white p-5 shadow-sm shadow-ink-950/[0.025] sm:p-6">
          <div>
            <h2 className="text-base font-semibold text-ink-950">Priority mix</h2>
            <p className="mt-1 text-xs text-ink-500">Urgency distribution for the selected period</p>
          </div>
          <div className="mt-5 space-y-4">
            {priorityData.map((item) => {
              const percent = report.summary.total
                ? (item.count / report.summary.total) * 100
                : 0;
              return (
                <div key={item.name}>
                  <div className="mb-1.5 flex items-center justify-between gap-3 text-sm">
                    <span className="font-medium text-ink-700">{item.name}</span>
                    <span className="text-xs tabular-nums text-ink-500">
                      {item.count} · {Math.round(percent)}%
                    </span>
                  </div>
                  <div
                    className="h-2 overflow-hidden rounded-full bg-warm-100"
                    role="progressbar"
                    aria-label={`${item.name} priority share`}
                    aria-valuenow={Math.round(percent)}
                    aria-valuemin="0"
                    aria-valuemax="100"
                  >
                    <div
                      className="h-full rounded-full transition-all"
                      style={{
                        width: `${percent}%`,
                        backgroundColor: priorityColors[item.name],
                      }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
          <div className="mt-6 border-t border-warm-100 pt-4">
            <h3 className="text-xs font-semibold uppercase tracking-wide text-ink-500">By category</h3>
            {report.categoryCounts.length ? (
              <ul className="mt-3 space-y-2">
                {report.categoryCounts.slice(0, 5).map((item) => (
                  <li key={item.name} className="flex items-center justify-between text-sm">
                    <span className="text-ink-700">{item.name}</span>
                    <span className="font-medium tabular-nums text-ink-600">{item.count}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-3 text-sm text-ink-500">No ticket activity in this period.</p>
            )}
          </div>
        </section>
      </div>

      <p className="mt-5 rounded-xl border border-warm-200 bg-warm-100/70 px-4 py-3 text-xs leading-5 text-ink-600">
        {report.summary.assignedOpen} open ticket{report.summary.assignedOpen === 1 ? '' : 's'} in this range are assigned to an agent.
        Reports are calculated from local demo records; resolution time uses the last-updated date as an approximation.
      </p>
    </div>
  );
}
