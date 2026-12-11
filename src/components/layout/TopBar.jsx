import { Menu, Plus } from 'lucide-react';
import { Link } from 'react-router-dom';
import DemoEnvironmentBadge from './DemoEnvironmentBadge.jsx';
import DemoPersonaSelector from './DemoPersonaSelector.jsx';

export default function TopBar({
  pageTitle,
  persona,
  onPersonaChange,
  onMenuOpen,
  canCreateTickets = true,
}) {
  return (
    <header className="sticky top-0 z-30 border-b border-warm-200/80 bg-warm-50/95 px-4 py-3 backdrop-blur sm:px-6 lg:px-8">
      <div className="mx-auto flex max-w-[1600px] flex-wrap items-center justify-between gap-x-6 gap-y-3">
        <div className="flex w-full min-w-0 items-center justify-between gap-3 sm:w-auto sm:flex-1">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              onClick={onMenuOpen}
              aria-label="Open navigation"
              aria-controls="mobile-navigation"
              aria-haspopup="dialog"
              className="flex size-10 shrink-0 items-center justify-center rounded-xl border border-warm-200 bg-white text-ink-700 shadow-sm outline-none transition hover:bg-warm-100 focus-visible:ring-2 focus-visible:ring-teal-700/30 md:hidden"
            >
              <Menu aria-hidden="true" size={19} />
            </button>
            <div className="min-w-0">
              <p className="hidden text-[10px] font-semibold uppercase tracking-[0.16em] text-ink-500 sm:block">
                HelpDesk Pro
              </p>
              <h1 className="truncate text-base font-semibold tracking-tight text-ink-950 sm:mt-0.5 sm:text-lg">
                {pageTitle}
              </h1>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2 sm:gap-3">
            <DemoEnvironmentBadge />
            {canCreateTickets && (
              <Link
                to="/tickets/new"
                aria-label="New ticket"
                className="inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-teal-800 px-3 text-sm font-semibold text-white shadow-sm shadow-teal-950/10 outline-none transition hover:bg-teal-900 focus-visible:ring-2 focus-visible:ring-teal-700 focus-visible:ring-offset-2 focus-visible:ring-offset-warm-50 sm:px-4"
              >
                <Plus aria-hidden="true" size={17} strokeWidth={2.2} />
                <span className="hidden sm:inline">New ticket</span>
              </Link>
            )}
          </div>
        </div>

        <div className="w-full border-t border-warm-200/80 pt-3 sm:w-auto sm:border-0 sm:pt-0">
          <DemoPersonaSelector
            persona={persona}
            onChange={onPersonaChange}
          />
        </div>
      </div>
    </header>
  );
}
