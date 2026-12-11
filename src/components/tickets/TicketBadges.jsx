const statusStyles = {
  New: 'border-sky-200 bg-sky-50 text-sky-800',
  'In Progress': 'border-teal-200 bg-teal-50 text-teal-800',
  'Waiting on Customer': 'border-amber-200 bg-amber-50 text-amber-900',
  Resolved: 'border-emerald-200 bg-emerald-50 text-emerald-800',
  Closed: 'border-stone-200 bg-stone-100 text-stone-700',
};

const priorityStyles = {
  Low: 'text-ink-500',
  Normal: 'text-sky-800',
  High: 'text-amber-800',
  Urgent: 'text-rose-800',
};

export function StatusBadge({ status }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border px-2.5 py-1 text-xs font-medium ${
        statusStyles[status] ?? statusStyles.New
      }`}
    >
      <span className="size-1.5 rounded-full bg-current" />
      {status}
    </span>
  );
}

export function PriorityBadge({ priority }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 whitespace-nowrap text-xs font-semibold ${
        priorityStyles[priority] ?? priorityStyles.Normal
      }`}
    >
      <span
        aria-hidden="true"
        className={`size-1.5 rounded-full ${
          priority === 'Urgent'
            ? 'bg-rose-600'
            : priority === 'High'
              ? 'bg-amber-500'
              : priority === 'Normal'
                ? 'bg-sky-600'
                : 'bg-stone-400'
        }`}
      />
      {priority}
    </span>
  );
}
