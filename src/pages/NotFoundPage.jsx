import { ArrowLeft, CircleHelp } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function NotFoundPage() {
  return (
    <div className="mx-auto flex min-h-[calc(100vh-5rem)] w-full max-w-[1600px] items-center justify-center px-4 py-12 sm:px-6 lg:px-8">
      <section className="max-w-md text-center">
        <span className="mx-auto flex size-12 items-center justify-center rounded-2xl bg-teal-50 text-teal-800">
          <CircleHelp aria-hidden="true" size={23} />
        </span>
        <p className="mt-6 text-xs font-semibold uppercase tracking-[0.16em] text-teal-800">
          Page not found
        </p>
        <h2 className="mt-2 text-2xl font-semibold tracking-tight text-ink-950">
          This page isn’t part of the workspace.
        </h2>
        <p className="mt-3 text-sm leading-6 text-ink-600">
          Check the address or return to the dashboard.
        </p>
        <Link
          to="/dashboard"
          className="mt-6 inline-flex h-10 items-center gap-2 rounded-xl bg-teal-800 px-4 text-sm font-semibold text-white outline-none transition hover:bg-teal-900 focus-visible:ring-2 focus-visible:ring-teal-700 focus-visible:ring-offset-2"
        >
          <ArrowLeft aria-hidden="true" size={15} />
          Go to dashboard
        </Link>
      </section>
    </div>
  );
}
