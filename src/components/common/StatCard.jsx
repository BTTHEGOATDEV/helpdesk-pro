import { ArrowUpRight } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function StatCard({
  label,
  value,
  note,
  icon: Icon,
  href,
  tone = 'teal',
}) {
  const toneClass =
    tone === 'amber'
      ? 'bg-amber-50 text-amber-800'
      : tone === 'coral'
        ? 'bg-rose-50 text-rose-800'
        : 'bg-teal-50 text-teal-800';

  const content = (
    <>
      <div className="flex items-start justify-between gap-3">
        <span className="text-sm font-medium text-ink-600">{label}</span>
        <span className={`flex size-9 items-center justify-center rounded-xl ${toneClass}`}>
          <Icon aria-hidden="true" size={18} strokeWidth={1.8} />
        </span>
      </div>
      <p className="mt-5 text-3xl font-semibold tracking-tight text-ink-950">
        {value}
      </p>
      <div className="mt-2 flex items-center justify-between gap-2">
        <p className="text-xs text-ink-500">{note}</p>
        {href && (
          <ArrowUpRight
            aria-hidden="true"
            size={15}
            className="text-ink-400 transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-teal-800"
          />
        )}
      </div>
    </>
  );

  const className =
    'block rounded-2xl border border-warm-200 bg-white p-5 shadow-sm shadow-ink-950/[0.025] transition';

  return href ? (
    <Link
      to={href}
      className={`${className} group outline-none hover:-translate-y-0.5 hover:border-teal-700/25 hover:shadow-md focus-visible:ring-2 focus-visible:ring-teal-700/40`}
    >
      {content}
    </Link>
  ) : (
    <article className={className}>{content}</article>
  );
}
