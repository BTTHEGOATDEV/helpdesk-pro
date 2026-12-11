import { SearchX } from 'lucide-react';

export default function EmptyState({
  title,
  description,
  action,
  icon: Icon = SearchX,
}) {
  return (
    <div className="flex flex-col items-center px-6 py-14 text-center">
      <span className="flex size-12 items-center justify-center rounded-2xl bg-warm-100 text-ink-600">
        <Icon aria-hidden="true" size={21} />
      </span>
      <h3 className="mt-4 text-base font-semibold text-ink-950">{title}</h3>
      <p className="mt-2 max-w-sm text-sm leading-6 text-ink-600">
        {description}
      </p>
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}
