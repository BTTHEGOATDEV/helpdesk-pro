import { useState } from 'react';
import {
  ArrowLeft,
  CalendarDays,
  MessageSquareText,
  Paperclip,
  Send,
  ShieldCheck,
  Trash2,
} from 'lucide-react';
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom';
import { useHelpdeskData } from '../context/HelpdeskDataProvider.jsx';
import { useToast } from '../context/ToastProvider.jsx';
import PageHeader from '../components/common/PageHeader.jsx';
import { PriorityBadge, StatusBadge } from '../components/tickets/TicketBadges.jsx';
import { TICKET_PRIORITIES, TICKET_STATUSES } from '../data/sampleData.js';

const fieldClass =
  'w-full rounded-lg border border-warm-200 bg-white px-3 py-2 text-sm text-ink-800 outline-none focus:border-teal-700 focus:ring-2 focus:ring-teal-700/15';

function formatDate(value) {
  return new Intl.DateTimeFormat('en-NG', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  }).format(new Date(value));
}

function formatBytes(size) {
  if (size < 1024) return `${size} B`;
  if (size < 1024 * 1024) return `${(size / 1024).toFixed(0)} KB`;
  return `${(size / (1024 * 1024)).toFixed(1)} MB`;
}

export default function TicketDetailPage() {
  const { ticketId } = useParams();
  const navigate = useNavigate();
  const notify = useToast();
  const {
    data,
    updateTicket,
    addMessage,
    deleteTicket,
  } = useHelpdeskData();
  const [reply, setReply] = useState('');
  const [isInternalNote, setIsInternalNote] = useState(false);

  if (!data) {
    return (
      <p className="p-8 text-sm text-rose-800">
        Ticket data is unavailable. Check the data notice above.
      </p>
    );
  }

  const ticket = data.tickets.find((item) => item.id === ticketId);
  if (!ticket) return <Navigate to="/tickets" replace />;

  const customer = data.customers.find((item) => item.id === ticket.customerId);
  const agent = data.agents.find((item) => item.id === ticket.assigneeId);
  const category = data.categories.find((item) => item.id === ticket.categoryId);
  const authorById = new Map([
    ...data.customers.map((item) => [item.id, item.name]),
    ...data.agents.map((item) => [item.id, item.name]),
  ]);
  const persona = data.preferences.demoRole;
  const isSupervisor = persona === 'Supervisor';
  const canReply = persona !== 'Read-only Manager';

  const updateField = (field, value) => {
    const result = updateTicket(ticket.id, { [field]: value });
    if (!result.ok) {
      notify(result.error, 'error');
    } else if (result.message) {
      notify('Change saved for this session only.', 'warning');
    } else {
      notify('Ticket updated.', 'success');
    }
  };

  const handleDelete = () => {
    if (
      !window.confirm(
        `Delete ${ticket.ticketNumber}? This cannot be undone in this demo.`,
      )
    ) {
      return;
    }
    const result = deleteTicket(ticket.id);
    if (!result.ok) {
      notify(result.error, 'error');
      return;
    }
    notify(
      result.message
        ? 'Ticket deleted for this session only.'
        : `${ticket.ticketNumber} deleted.`,
      result.message ? 'warning' : 'success',
    );
    navigate('/tickets');
  };

  const handleReply = (event) => {
    event.preventDefault();
    const currentAgentId =
      data.preferences.currentAgentId ?? data.agents[0]?.id;
    const result = addMessage(ticket.id, {
      authorType: 'agent',
      authorId: currentAgentId,
      type: isInternalNote ? 'internalNote' : 'publicReply',
      body: reply,
    });
    if (!result.ok) {
      notify(result.error, 'error');
      return;
    }
    setReply('');
    notify(
      result.message
        ? 'Update added for this session only.'
        : isInternalNote
          ? 'Internal note added.'
          : 'Reply added to the demo timeline.',
      result.message ? 'warning' : 'success',
    );
  };

  return (
    <div className="mx-auto w-full max-w-[1500px] px-4 pb-12 pt-7 sm:px-6 sm:pt-9 lg:px-8">
      <Link
        to="/tickets"
        className="mb-6 inline-flex items-center gap-2 rounded-md text-sm font-medium text-ink-600 outline-none transition hover:text-teal-800 focus-visible:ring-2 focus-visible:ring-teal-700/30"
      >
        <ArrowLeft aria-hidden="true" size={16} />
        Back to tickets
      </Link>

      <PageHeader
        eyebrow={ticket.ticketNumber}
        title={ticket.subject}
        description={`Opened ${formatDate(ticket.createdAt)} · Last updated ${formatDate(ticket.updatedAt)}`}
        action={
          <div className="flex flex-wrap items-center gap-2">
            {isSupervisor && (
              <>
                <Link
                  to={`/tickets/${ticket.id}/edit`}
                  className="inline-flex h-10 items-center justify-center rounded-xl border border-warm-200 bg-white px-4 text-sm font-semibold text-ink-700 outline-none transition hover:bg-warm-100 focus-visible:ring-2 focus-visible:ring-teal-700/30"
                >
                  Edit ticket
                </Link>
                <button
                  type="button"
                  onClick={handleDelete}
                  aria-label={`Delete ${ticket.ticketNumber}`}
                  className="flex size-10 items-center justify-center rounded-xl border border-rose-200 bg-white text-rose-700 outline-none transition hover:bg-rose-50 focus-visible:ring-2 focus-visible:ring-rose-600/30"
                >
                  <Trash2 aria-hidden="true" size={17} />
                </button>
              </>
            )}
          </div>
        }
      />

      <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1.4fr)_minmax(300px,0.6fr)]">
        <div className="space-y-5">
          <section className="rounded-2xl border border-warm-200 bg-white p-5 shadow-sm shadow-ink-950/[0.025] sm:p-6">
            <div className="flex flex-wrap items-center gap-2">
              <StatusBadge status={ticket.status} />
              <PriorityBadge priority={ticket.priority} />
              <span className="ml-auto rounded-full bg-warm-100 px-2.5 py-1 text-xs text-ink-600">
                {ticket.channel}
              </span>
            </div>
            <div className="mt-6 border-t border-warm-100 pt-5">
              <h2 className="text-sm font-semibold text-ink-950">
                Customer description
              </h2>
              <p className="mt-3 whitespace-pre-wrap text-sm leading-7 text-ink-700">
                {ticket.description}
              </p>
            </div>
            {ticket.attachments?.length > 0 && (
              <div className="mt-6 border-t border-warm-100 pt-5">
                <h3 className="text-sm font-semibold text-ink-950">
                  Attachments <span className="text-ink-400">({ticket.attachments.length})</span>
                </h3>
                <ul className="mt-3 flex flex-wrap gap-2">
                  {ticket.attachments.map((attachment) => (
                    <li
                      key={attachment.id}
                      className="inline-flex max-w-full items-center gap-2 rounded-xl border border-warm-200 bg-warm-50 px-3 py-2 text-xs text-ink-700"
                      title={`${attachment.name} · metadata only`}
                    >
                      <Paperclip aria-hidden="true" size={14} className="shrink-0" />
                      <span className="max-w-56 truncate font-medium">{attachment.name}</span>
                      <span className="shrink-0 text-ink-400">
                        {formatBytes(attachment.size)}
                      </span>
                    </li>
                  ))}
                </ul>
                <p className="mt-2 text-xs text-ink-400">
                  Demo attachment metadata only; no file content is stored.
                </p>
              </div>
            )}
          </section>

          <section className="overflow-hidden rounded-2xl border border-warm-200 bg-white shadow-sm shadow-ink-950/[0.025]">
            <div className="border-b border-warm-200 px-5 py-4 sm:px-6">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <h2 className="text-base font-semibold text-ink-950">
                    Conversation
                  </h2>
                  <p className="mt-1 text-xs text-ink-500">
                    {ticket.messages.length} timeline updates · simulated locally
                  </p>
                </div>
                <MessageSquareText
                  aria-hidden="true"
                  size={18}
                  className="text-ink-400"
                />
              </div>
            </div>
            <ol className="space-y-0 px-5 sm:px-6">
              {ticket.messages.map((message, index) => {
                const author =
                  message.authorType === 'system'
                    ? 'HelpDesk Pro'
                    : authorById.get(message.authorId) ?? 'Workspace member';
                const isNote = message.type === 'internalNote';
                return (
                  <li
                    key={message.id}
                    className={`relative flex gap-3 py-5 ${
                      index < ticket.messages.length - 1
                        ? 'border-b border-warm-100'
                        : ''
                    }`}
                  >
                    <span
                      className={`relative z-10 flex size-9 shrink-0 items-center justify-center rounded-full text-xs font-semibold ${
                        isNote
                          ? 'bg-amber-100 text-amber-900'
                          : message.authorType === 'customer'
                            ? 'bg-warm-100 text-ink-700'
                            : 'bg-teal-50 text-teal-900'
                      }`}
                    >
                      {message.authorType === 'system'
                        ? <ShieldCheck aria-hidden="true" size={16} />
                        : author.split(' ').map((part) => part[0]).join('').slice(0, 2)}
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                        <p className="text-sm font-semibold text-ink-900">{author}</p>
                        <span
                          className={`rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide ${
                            isNote
                              ? 'bg-amber-100 text-amber-900'
                              : message.authorType === 'system'
                                ? 'bg-warm-100 text-ink-600'
                                : 'bg-teal-50 text-teal-800'
                          }`}
                        >
                          {isNote
                            ? 'Internal note'
                            : message.authorType === 'system'
                              ? 'Activity'
                              : message.authorType === 'customer'
                                ? 'Customer'
                                : 'Reply'}
                        </span>
                        <time
                          dateTime={message.createdAt}
                          className="text-xs text-ink-400 sm:ml-auto"
                        >
                          {formatDate(message.createdAt)}
                        </time>
                      </div>
                      <p
                        className={`mt-2 whitespace-pre-wrap text-sm leading-6 ${
                          isNote ? 'text-amber-950' : 'text-ink-700'
                        }`}
                      >
                        {message.body}
                      </p>
                    </div>
                  </li>
                );
              })}
            </ol>

            {canReply ? (
              <form onSubmit={handleReply} className="border-t border-warm-200 bg-warm-50/60 p-4 sm:p-5">
                <label
                  htmlFor="ticket-reply"
                  className="mb-2 block text-sm font-semibold text-ink-900"
                >
                  {isInternalNote ? 'Add an internal note' : 'Write a reply'}
                </label>
                <textarea
                  id="ticket-reply"
                  value={reply}
                  onChange={(event) => setReply(event.target.value)}
                  rows={4}
                  maxLength={3000}
                  placeholder={
                    isInternalNote
                      ? 'Add context for the support team…'
                      : 'Write a helpful response…'
                  }
                  className="w-full resize-y rounded-xl border border-warm-200 bg-white px-3.5 py-3 text-sm text-ink-900 outline-none placeholder:text-ink-400 focus:border-teal-700 focus:ring-2 focus:ring-teal-700/15"
                />
                <div className="mt-3 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <label className="inline-flex items-center gap-2 text-sm text-ink-700">
                    <input
                      type="checkbox"
                      checked={isInternalNote}
                      onChange={(event) => setIsInternalNote(event.target.checked)}
                      className="size-4 rounded border-warm-300 accent-teal-800 focus-visible:ring-2 focus-visible:ring-teal-700/30"
                    />
                    Internal note
                  </label>
                  <button
                    type="submit"
                    disabled={!reply.trim()}
                    className="inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-teal-800 px-4 text-sm font-semibold text-white outline-none transition hover:bg-teal-900 focus-visible:ring-2 focus-visible:ring-teal-700 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    <Send aria-hidden="true" size={15} />
                    Add to demo timeline
                  </button>
                </div>
                <p className="mt-2 text-xs text-ink-400">
                  Replies are simulated and are not sent to customers.
                </p>
              </form>
            ) : (
              <p className="border-t border-warm-200 bg-warm-50/60 px-5 py-4 text-sm text-ink-500">
                Read-only manager view · conversation changes are disabled.
              </p>
            )}
          </section>
        </div>

        <aside className="space-y-5">
          <section className="rounded-2xl border border-warm-200 bg-white p-5 shadow-sm shadow-ink-950/[0.025]">
            <h2 className="text-sm font-semibold text-ink-950">Ticket properties</h2>
            <div className="mt-4 space-y-4">
              <label className="block">
                <span className="mb-1.5 block text-xs font-medium text-ink-500">
                  Status
                </span>
                {canReply ? (
                  <select
                    aria-label="Update ticket status"
                    value={ticket.status}
                    onChange={(event) => updateField('status', event.target.value)}
                    className={fieldClass}
                  >
                    {TICKET_STATUSES.map((status) => (
                      <option key={status} value={status}>{status}</option>
                    ))}
                  </select>
                ) : (
                  <StatusBadge status={ticket.status} />
                )}
              </label>
              <label className="block">
                <span className="mb-1.5 block text-xs font-medium text-ink-500">
                  Priority
                </span>
                {canReply ? (
                  <select
                    aria-label="Update ticket priority"
                    value={ticket.priority}
                    onChange={(event) => updateField('priority', event.target.value)}
                    className={fieldClass}
                  >
                    {TICKET_PRIORITIES.map((priority) => (
                      <option key={priority} value={priority}>{priority}</option>
                    ))}
                  </select>
                ) : (
                  <PriorityBadge priority={ticket.priority} />
                )}
              </label>
              <label className="block">
                <span className="mb-1.5 block text-xs font-medium text-ink-500">
                  Assigned agent
                </span>
                {isSupervisor ? (
                  <select
                    aria-label="Assign ticket to agent"
                    value={ticket.assigneeId ?? ''}
                    onChange={(event) =>
                      updateField('assigneeId', event.target.value || null)
                    }
                    className={fieldClass}
                  >
                    <option value="">Unassigned</option>
                    {data.agents.map((supportAgent) => (
                      <option key={supportAgent.id} value={supportAgent.id}>
                        {supportAgent.name}
                      </option>
                    ))}
                  </select>
                ) : (
                  <p className="text-sm text-ink-800">
                    {agent?.name ?? 'Unassigned'}
                  </p>
                )}
              </label>
              <div>
                <span className="mb-1.5 block text-xs font-medium text-ink-500">
                  Category
                </span>
                <p className="text-sm text-ink-800">{category?.name ?? '—'}</p>
              </div>
              <div>
                <span className="mb-2 block text-xs font-medium text-ink-500">
                  Tags
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {ticket.tags.length ? (
                    ticket.tags.map((tag) => (
                      <span
                        key={tag}
                        className="rounded-full bg-warm-100 px-2.5 py-1 text-xs text-ink-700"
                      >
                        {tag}
                      </span>
                    ))
                  ) : (
                    <span className="text-sm text-ink-400">No tags</span>
                  )}
                </div>
              </div>
            </div>
          </section>

          {customer && (
            <section className="rounded-2xl border border-warm-200 bg-white p-5 shadow-sm shadow-ink-950/[0.025]">
              <div className="flex items-center justify-between gap-3">
                <h2 className="text-sm font-semibold text-ink-950">Customer</h2>
                <Link
                  to={`/customers/${customer.id}`}
                  className="text-xs font-semibold text-teal-800 outline-none hover:text-teal-900 focus-visible:ring-2 focus-visible:ring-teal-700/30"
                >
                  View profile
                </Link>
              </div>
              <Link
                to={`/customers/${customer.id}`}
                className="mt-4 block rounded-xl bg-warm-50 p-4 outline-none transition hover:bg-teal-50/60 focus-visible:ring-2 focus-visible:ring-teal-700/30"
              >
                <p className="text-sm font-semibold text-ink-950">{customer.name}</p>
                <p className="mt-1 text-xs text-ink-600">{customer.company}</p>
                <p className="mt-3 break-all text-xs text-ink-600">{customer.email}</p>
                <p className="mt-1 text-xs text-ink-600">{customer.phone}</p>
                <p className="mt-3 inline-flex items-center gap-1.5 text-xs text-ink-500">
                  <CalendarDays aria-hidden="true" size={13} />
                  {customer.location}
                </p>
              </Link>
            </section>
          )}

          <section className="rounded-2xl border border-teal-100 bg-teal-50/60 p-4">
            <p className="text-xs font-semibold text-teal-950">
              Frontend demo
            </p>
            <p className="mt-1 text-xs leading-5 text-teal-900/80">
              Changes are stored in this browser only. Replies and attachments
              are simulated; no messages or files are sent.
            </p>
          </section>
        </aside>
      </div>
    </div>
  );
}
