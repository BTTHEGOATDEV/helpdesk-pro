import { AlertTriangle, RotateCcw } from 'lucide-react';

export default function DataStatusBanner({
  status,
  message,
  onRestoreSamples,
}) {
  if (status === 'ready') return null;

  const isInvalid = status === 'invalid';

  return (
    <section
      role={isInvalid ? 'alert' : 'status'}
      className={`mx-auto mt-5 flex w-[calc(100%-2rem)] max-w-[1600px] flex-col gap-3 rounded-2xl border px-4 py-4 sm:mx-6 sm:w-auto sm:flex-row sm:items-center sm:justify-between lg:mx-8 ${
        isInvalid
          ? 'border-rose-200 bg-rose-50 text-rose-950'
          : 'border-amber-200 bg-amber-50 text-amber-950'
      }`}
    >
      <div className="flex min-w-0 items-start gap-3">
        <AlertTriangle
          aria-hidden="true"
          size={18}
          className="mt-0.5 shrink-0"
        />
        <div>
          <p className="text-sm font-semibold">
            {isInvalid ? 'Saved demo data needs attention' : 'Session-only data'}
          </p>
          <p className="mt-1 text-sm leading-5 opacity-90">{message}</p>
        </div>
      </div>
      {isInvalid && (
        <button
          type="button"
          onClick={onRestoreSamples}
          className="inline-flex h-9 shrink-0 items-center justify-center gap-2 self-start rounded-lg border border-rose-300 bg-white px-3 text-sm font-semibold text-rose-900 outline-none transition hover:bg-rose-100 focus-visible:ring-2 focus-visible:ring-rose-700/40 sm:self-center"
        >
          <RotateCcw aria-hidden="true" size={15} />
          Restore sample data
        </button>
      )}
    </section>
  );
}
