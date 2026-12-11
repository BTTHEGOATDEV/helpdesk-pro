import { useState } from 'react';
import { Paperclip, Plus, X } from 'lucide-react';
import { TICKET_CHANNELS, TICKET_PRIORITIES, TICKET_STATUSES } from '../../data/sampleData.js';

const blankTicket = {
  subject: '',
  customerId: '',
  description: '',
  priority: 'Normal',
  status: 'New',
  categoryId: '',
  assigneeId: '',
  tags: '',
  channel: 'Email',
  attachments: [],
};

function formatBytes(size) {
  if (size < 1024) return `${size} B`;
  if (size < 1024 * 1024) return `${(size / 1024).toFixed(0)} KB`;
  return `${(size / (1024 * 1024)).toFixed(1)} MB`;
}

function Field({ label, id, error, children, className = '' }) {
  return (
    <div className={className}>
      <label
        htmlFor={id}
        className="mb-1.5 block text-sm font-medium text-ink-800"
      >
        {label}
      </label>
      {children}
      {error && (
        <p className="mt-1.5 text-xs font-medium text-rose-700">{error}</p>
      )}
    </div>
  );
}

const inputClass =
  'w-full rounded-xl border border-warm-200 bg-white px-3.5 py-2.5 text-sm text-ink-900 outline-none transition placeholder:text-ink-400 focus:border-teal-700 focus:ring-2 focus:ring-teal-700/15';

export default function TicketForm({
  ticket,
  customers,
  agents,
  categories,
  onSubmit,
  onCancel,
  submitLabel,
  readOnly = false,
}) {
  const [values, setValues] = useState(() => ({
    ...blankTicket,
    ...ticket,
    tags: ticket?.tags?.join(', ') ?? '',
    assigneeId: ticket?.assigneeId ?? '',
    attachments: ticket?.attachments ?? [],
  }));
  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState('');

  const update = (key, value) =>
    setValues((current) => ({ ...current, [key]: value }));

  const handleFiles = (event) => {
    const selected = Array.from(event.target.files ?? []).map((file) => ({
      name: file.name,
      size: file.size,
      type: file.type || 'application/octet-stream',
    }));
    update('attachments', [...values.attachments, ...selected]);
    event.target.value = '';
  };

  const removeAttachment = (index) => {
    update(
      'attachments',
      values.attachments.filter((_, attachmentIndex) => attachmentIndex !== index),
    );
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    const nextErrors = {};
    if (!values.subject.trim()) nextErrors.subject = 'Enter a clear subject.';
    if (!values.customerId) nextErrors.customerId = 'Select a customer.';
    if (!values.description.trim()) {
      nextErrors.description = 'Describe the customer’s issue.';
    }
    if (!values.categoryId) nextErrors.categoryId = 'Select a category.';

    setErrors(nextErrors);
    setSubmitError('');
    if (Object.keys(nextErrors).length > 0) return;

    try {
      const result = await onSubmit({
        ...values,
        tags: values.tags
          .split(',')
          .map((tag) => tag.trim())
          .filter(Boolean),
        attachments: values.attachments,
        assigneeId: values.assigneeId || null,
      });
      if (!result?.ok) setSubmitError(result?.error ?? 'The ticket was not saved.');
    } catch (error) {
      setSubmitError(error.message);
    }
  };

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-6">
      {submitError && (
        <div
          role="alert"
          className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-900"
        >
          {submitError}
        </div>
      )}

      <section className="rounded-2xl border border-warm-200 bg-white p-5 shadow-sm shadow-ink-950/[0.025] sm:p-6">
        <div className="mb-5">
          <h3 className="text-base font-semibold text-ink-950">
            Customer request
          </h3>
          <p className="mt-1 text-sm text-ink-500">
            Capture enough context for the support team to respond.
          </p>
        </div>
        <div className="grid gap-5 md:grid-cols-2">
          <Field label="Subject" id="ticket-subject" error={errors.subject} className="md:col-span-2">
            <input
              id="ticket-subject"
              value={values.subject}
              onChange={(event) => update('subject', event.target.value)}
              className={inputClass}
              placeholder="A short summary of the issue"
              maxLength={140}
              required
            />
          </Field>
          <Field
            label="Customer"
            id="ticket-customer"
            error={errors.customerId}
          >
            <select
              id="ticket-customer"
              value={values.customerId}
              onChange={(event) => update('customerId', event.target.value)}
              className={inputClass}
              required
            >
              <option value="">Select a customer</option>
              {customers.map((customer) => (
                <option key={customer.id} value={customer.id}>
                  {customer.name} · {customer.company}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Communication channel" id="ticket-channel">
            <select
              id="ticket-channel"
              value={values.channel}
              onChange={(event) => update('channel', event.target.value)}
              className={inputClass}
            >
              {TICKET_CHANNELS.map((channel) => (
                <option key={channel} value={channel}>
                  {channel}
                </option>
              ))}
            </select>
          </Field>
          <Field
            label="Description"
            id="ticket-description"
            error={errors.description}
            className="md:col-span-2"
          >
            <textarea
              id="ticket-description"
              value={values.description}
              onChange={(event) => update('description', event.target.value)}
              className={`${inputClass} min-h-32 resize-y`}
              placeholder="Describe what happened and any context the team should know."
              maxLength={4000}
              required
            />
          </Field>
        </div>
      </section>

      <section className="rounded-2xl border border-warm-200 bg-white p-5 shadow-sm shadow-ink-950/[0.025] sm:p-6">
        <div className="mb-5">
          <h3 className="text-base font-semibold text-ink-950">
            Triage and ownership
          </h3>
          <p className="mt-1 text-sm text-ink-500">
            Set the priority and route the request to the right team.
          </p>
        </div>
        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="Priority" id="ticket-priority">
            <select
              id="ticket-priority"
              value={values.priority}
              onChange={(event) => update('priority', event.target.value)}
              className={inputClass}
            >
              {TICKET_PRIORITIES.map((priority) => (
                <option key={priority} value={priority}>
                  {priority}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Status" id="ticket-status">
            <select
              id="ticket-status"
              value={values.status}
              onChange={(event) => update('status', event.target.value)}
              className={inputClass}
            >
              {TICKET_STATUSES.map((status) => (
                <option key={status} value={status}>
                  {status}
                </option>
              ))}
            </select>
          </Field>
          <Field
            label="Category"
            id="ticket-category"
            error={errors.categoryId}
          >
            <select
              id="ticket-category"
              value={values.categoryId}
              onChange={(event) => update('categoryId', event.target.value)}
              className={inputClass}
              required
            >
              <option value="">Select a category</option>
              {categories.map((category) => (
                <option key={category.id} value={category.id}>
                  {category.name}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Assigned agent" id="ticket-assignee">
            <select
              id="ticket-assignee"
              value={values.assigneeId}
              onChange={(event) => update('assigneeId', event.target.value)}
              className={inputClass}
            >
              <option value="">Unassigned</option>
              {agents.map((agent) => (
                <option key={agent.id} value={agent.id}>
                  {agent.name} · {agent.role}
                </option>
              ))}
            </select>
          </Field>
          <Field
            label="Tags"
            id="ticket-tags"
            className="sm:col-span-2"
          >
            <input
              id="ticket-tags"
              value={values.tags}
              onChange={(event) => update('tags', event.target.value)}
              className={inputClass}
              placeholder="Separate tags with commas"
            />
            <p className="mt-1.5 text-xs text-ink-500">
              Example: delivery, account access
            </p>
          </Field>
        </div>
      </section>

      <section className="rounded-2xl border border-warm-200 bg-white p-5 shadow-sm shadow-ink-950/[0.025] sm:p-6">
        <div className="mb-4">
          <h3 className="text-base font-semibold text-ink-950">
            Attachments
          </h3>
          <p className="mt-1 text-sm text-ink-500">
            Demo only: filenames and file details are saved; file contents are
            never uploaded or stored.
          </p>
        </div>
        <label className="flex min-h-24 cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed border-warm-300 bg-warm-50 px-4 py-5 text-center outline-none transition hover:border-teal-700/40 hover:bg-teal-50/40 focus-within:ring-2 focus-within:ring-teal-700/30">
          <Paperclip aria-hidden="true" size={18} className="text-teal-800" />
          <span className="mt-2 text-sm font-semibold text-ink-800">
            Choose files from this device
          </span>
          <span className="mt-1 text-xs text-ink-500">
            Only filenames and metadata are retained for this demonstration.
          </span>
          <input
            type="file"
            multiple
            onChange={handleFiles}
            className="sr-only"
            aria-label="Select demo attachment files"
          />
        </label>
        {values.attachments.length > 0 && (
          <ul className="mt-3 space-y-2">
            {values.attachments.map((attachment, index) => (
              <li
                key={`${attachment.id ?? attachment.name}-${index}`}
                className="flex items-center gap-3 rounded-xl border border-warm-200 px-3 py-2.5"
              >
                <Paperclip
                  aria-hidden="true"
                  size={16}
                  className="shrink-0 text-ink-500"
                />
                <span className="min-w-0 flex-1 truncate text-sm font-medium text-ink-800">
                  {attachment.name}
                </span>
                <span className="shrink-0 text-xs text-ink-500">
                  {formatBytes(attachment.size)}
                </span>
                <button
                  type="button"
                  onClick={() => removeAttachment(index)}
                  aria-label={`Remove ${attachment.name}`}
                  className="flex size-8 shrink-0 items-center justify-center rounded-lg text-ink-500 outline-none transition hover:bg-rose-50 hover:text-rose-700 focus-visible:ring-2 focus-visible:ring-teal-700/30"
                >
                  <X aria-hidden="true" size={15} />
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>

      <div className="flex flex-col-reverse gap-3 border-t border-warm-200 pt-5 sm:flex-row sm:justify-end">
        <button
          type="button"
          onClick={onCancel}
          className="inline-flex h-11 items-center justify-center rounded-xl border border-warm-200 bg-white px-5 text-sm font-semibold text-ink-700 outline-none transition hover:bg-warm-100 focus-visible:ring-2 focus-visible:ring-teal-700/30"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={readOnly}
          className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-teal-800 px-5 text-sm font-semibold text-white outline-none transition hover:bg-teal-900 focus-visible:ring-2 focus-visible:ring-teal-700 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <Plus aria-hidden="true" size={16} />
          {submitLabel}
        </button>
      </div>
    </form>
  );
}
