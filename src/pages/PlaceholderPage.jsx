import { ArrowLeft, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { placeholderPages } from '../data/navigation.js';

export default function PlaceholderPage({ page }) {
  const pageContent = placeholderPages[page];

  if (!pageContent) return null;

  const { title, eyebrow, description, icon: Icon, note } = pageContent;

  return (
    <div className="mx-auto w-full max-w-[1600px] px-4 pb-12 pt-7 sm:px-6 sm:pt-9 lg:px-8">
      <div className="mb-7 flex items-center gap-2 text-xs text-ink-500">
        <Link
          to="/dashboard"
          className="inline-flex items-center gap-1.5 rounded-md outline-none transition hover:text-teal-800 focus-visible:ring-2 focus-visible:ring-teal-700/30"
        >
          <ArrowLeft aria-hidden="true" size={14} />
          Dashboard
        </Link>
        <span aria-hidden="true">/</span>
        <span className="font-medium text-ink-700">{title}</span>
      </div>

      <section className="mx-auto max-w-3xl rounded-[1.75rem] border border-warm-200 bg-white px-6 py-9 shadow-sm shadow-ink-950/[0.03] sm:px-10 sm:py-12">
        <div className="flex size-12 items-center justify-center rounded-2xl bg-teal-50 text-teal-800">
          <Icon aria-hidden="true" size={22} strokeWidth={1.8} />
        </div>
        <p className="mt-7 text-xs font-semibold uppercase tracking-[0.16em] text-teal-800">
          {eyebrow}
        </p>
        <h2 className="mt-2 text-3xl font-semibold tracking-[-0.03em] text-ink-950 sm:text-4xl">
          {title}
        </h2>
        <p className="mt-4 max-w-2xl text-base leading-7 text-ink-600">
          {description}
        </p>

        <div className="mt-8 rounded-2xl border border-dashed border-warm-300 bg-warm-50 p-5 sm:p-6">
          <span className="inline-flex items-center gap-2 rounded-full bg-white px-3 py-1.5 text-xs font-semibold text-ink-700 ring-1 ring-warm-200">
            <span className="size-1.5 rounded-full bg-teal-700" />
            UI foundation
          </span>
          <p className="mt-4 text-sm leading-6 text-ink-600">{note}</p>
        </div>

        <Link
          to="/dashboard"
          className="mt-7 inline-flex h-10 items-center gap-2 rounded-xl border border-warm-200 bg-white px-3.5 text-sm font-semibold text-ink-800 outline-none transition hover:bg-warm-100 focus-visible:ring-2 focus-visible:ring-teal-700/30"
        >
          Return to dashboard
          <ArrowRight aria-hidden="true" size={15} />
        </Link>
      </section>
    </div>
  );
}
